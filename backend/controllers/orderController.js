const mongoose = require("mongoose");
const Order = require("../models/Order");
const getRazorpay = require("../utils/razorpay");
const { ACTIVE_STATUSES, NEXT_STATUS, refundState } = require("../utils/orderLifecycle");

const populateOrder = query => query.populate("restaurant", "name location image").populate("user", "name email phone");
const validId = id => mongoose.Types.ObjectId.isValid(id);
const isOwner = (order, req) => String(order.user?._id || order.user) === String(req.user.id);
const canView = (order, req) => isOwner(order, req) || req.user.role === "admin";

exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user.id }).populate("restaurant", "name location image").sort({ createdAt: -1 });
        res.json({ count: orders.length, orders });
    } catch (error) { res.status(500).json({ message: "Unable to load orders" }); }
};
exports.getOrderById = async (req, res) => {
    try {
        if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid order ID" });
        const order = await populateOrder(Order.findById(req.params.id));
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (!canView(order, req)) return res.status(403).json({ message: "You are not authorized to view this order" });
        res.json(order);
    } catch (error) { res.status(500).json({ message: "Unable to load order" }); }
};
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await populateOrder(Order.find().sort({ createdAt: -1 }));
        res.json({ count: orders.length, orders });
    } catch (error) { res.status(500).json({ message: "Unable to load orders" }); }
};

// Atomic transition locks cancellation before contacting the payment provider.
// Never automatically retry an uncertain refund: it might already exist.
async function cancelOrder(order, req, res, actor) {
    if (order.status === "Cancelled") {
        return res.json({ message: "This order is already cancelled.", order: await populateOrder(Order.findById(order._id)) });
    }
    if (!ACTIVE_STATUSES.includes(order.status)) return res.status(409).json({ message: "This order can no longer be cancelled." });
    const paid = order.payment?.status === "Paid" && order.payment?.method === "Razorpay";
    const cancelled = await Order.findOneAndUpdate(
        { _id: order._id, status: { $in: ACTIVE_STATUSES } },
        { $set: {
            status: "Cancelled",
            cancellation: { cancelledAt: new Date(), cancelledBy: actor },
            refund: { status: paid ? "Requested" : "NotRequired", amount: paid ? order.total : 0, updatedAt: new Date() }
        } }, { new: true, runValidators: true }
    );
    if (!cancelled) return res.status(409).json({ message: "Order status changed. Please refresh and try again." });
    if (paid) {
        let refundUpdate;
        try {
            if (!order.payment.razorpayPaymentId) throw new Error("Missing payment ID");
            const refund = await getRazorpay().payments.refund(order.payment.razorpayPaymentId, {
                amount: Math.round(order.total * 100),
                speed: "normal",
                receipt: `cancel_${order._id}`,
                notes: { orderId: String(order._id) }
            });
            refundUpdate = { status: refundState(refund.status), id: refund.id, amount: refund.amount / 100, updatedAt: new Date() };
        } catch (error) {
            refundUpdate = { status: "NeedsReview", amount: order.total, updatedAt: new Date() };
            console.error("Refund needs reconciliation for order", String(order._id));
        }
        await Order.updateOne({ _id: order._id, "refund.status": "Requested" }, { $set: { refund: refundUpdate } });
    }
    const updatedOrder = await populateOrder(Order.findById(order._id));
    return res.json({ message: "Order cancelled.", order: updatedOrder });
}

exports.cancelMyOrder = async (req, res) => {
    try {
        if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid order ID" });
        const order = await Order.findOne({ _id: req.params.id, user: req.user.id });
        if (!order) return res.status(404).json({ message: "Order not found" });
        return await cancelOrder(order, req, res, "customer");
    } catch (error) { res.status(500).json({ message: "Unable to complete cancellation. Refresh your orders before retrying." }); }
};
exports.updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        if (!validId(id)) return res.status(400).json({ message: "Invalid order ID" });
        const order = await Order.findById(id);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (status === "Cancelled") return await cancelOrder(order, req, res, "admin");
        if (!(NEXT_STATUS[order.status] || []).includes(status)) return res.status(409).json({ message: "Invalid status transition. Refresh the order list." });
        const updatedOrder = await populateOrder(Order.findOneAndUpdate(
            { _id: id, status: order.status }, { $set: { status } }, { new: true, runValidators: true }
        ));
        if (!updatedOrder) return res.status(409).json({ message: "Order status changed. Please refresh." });
        res.json({ message: "Order status updated successfully", order: updatedOrder });
    } catch (error) { res.status(500).json({ message: "Unable to update order status" }); }
};

// Reconcile a pending refund using Razorpay's existing refund ID or payment refund list.
// No new refund is created by this endpoint.
exports.refreshRefund = async (req, res) => {
    try {
        if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid order ID" });
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ message: "Order not found" });
        if (!canView(order, req)) return res.status(403).json({ message: "Not authorized" });
        if (order.status !== "Cancelled" || !order.payment?.razorpayPaymentId || !order.refund?.status || order.refund.status === "NotRequired") {
            return res.status(409).json({ message: "No refund to check" });
        }
        const gateway = getRazorpay();
        let refund;
        if (order.refund.id) {
            refund = await gateway.payments.fetchRefund(order.payment.razorpayPaymentId, order.refund.id);
        } else {
            const result = await gateway.payments.fetchMultipleRefund(order.payment.razorpayPaymentId, { count: 100 });
            refund = (result.items || []).find(r =>
                r.amount === Math.round(order.total * 100) && r.receipt === `cancel_${order._id}`);
        }
        if (!refund) return res.status(409).json({ message: "Refund not confirmed. Contact the restaurant administrator for reconciliation." });
        await Order.updateOne({ _id: order._id }, { $set: { refund: { status: refundState(refund.status), id: refund.id, amount: refund.amount / 100, updatedAt: new Date() } } });
        res.json({ message: "Refund status refreshed", order: await populateOrder(Order.findById(order._id)) });
    } catch (error) { res.status(502).json({ message: "Unable to check refund status. Please try again later." }); }
};
