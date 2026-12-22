const crypto = require("crypto");
const getRazorpay = require("../utils/razorpay");
const Cart = require("../models/Cart");
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");
const User = require("../models/User");
const Order = require("../models/Order");
const PaymentAttempt = require("../models/PaymentAttempt");

const getCartSnapshot = async (userId) => {
    const cart = await Cart.findOne({ user: userId });
    if (!cart || !cart.items.length) throw new Error("Your cart is empty");

    const restaurant = await Restaurant.findById(cart.restaurant);
    if (!restaurant || !restaurant.isActive) throw new Error("Restaurant is currently unavailable");

    const items = [];
    let total = 0;
    for (const cartItem of cart.items) {
        const food = await Food.findById(cartItem.food);
        if (!food || !food.isAvailable) throw new Error("One or more food items are unavailable. Please update your cart.");
        if (!food.restaurant.equals(cart.restaurant)) throw new Error("Invalid restaurant in cart");
        const price = Number(food.price);
        const lineTotal = price * cartItem.quantity;
        total += lineTotal;
        items.push({
            food: food._id,
            name: food.name,
            price,
            quantity: cartItem.quantity,
            image: food.image
        });
    }
    total = Number(total.toFixed(2));
    if (!Number.isFinite(total) || total <= 0) throw new Error("Invalid cart total");
    return { cart, restaurant, items, total };
};

// Create a Razorpay order using the server-calculated cart amount.
exports.createPaymentOrder = async (req, res) => {
    try {
        const snapshot = await getCartSnapshot(req.user.id);
        const amount = Math.round(snapshot.total * 100);
        const razorpayOrder = await getRazorpay().orders.create({
            amount,
            currency: "INR",
            receipt: `es_${crypto.randomBytes(16).toString("hex")}`,
            notes: { userId: req.user.id.toString() }
        });

        await PaymentAttempt.create({
            user: req.user.id,
            razorpayOrderId: razorpayOrder.id,
            amount,
            currency: "INR"
        });

        res.status(201).json({
            key: process.env.RAZORPAY_KEY_ID,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            razorpayOrderId: razorpayOrder.id,
            businessName: "Eat & Sleep"
        });
    } catch (error) {
        res.status(400).json({ message: error.message || "Unable to initiate payment" });
    }
};

// Verify signature and confirm payment with Razorpay before creating the food order.
exports.verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ message: "Payment verification details are missing" });
        }

        const attempt = await PaymentAttempt.findOne({
            razorpayOrderId: razorpay_order_id,
            user: req.user.id
        });
        if (!attempt) return res.status(404).json({ message: "Payment session not found" });

        // Idempotent response if the same payment was already processed.
        if (attempt.status === "paid" && attempt.order) {
            const existingOrder = await Order.findById(attempt.order);
            return res.status(200).json({ message: "Payment already verified and order placed", order: existingOrder });
        }

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const signaturesMatch = expectedSignature.length === razorpay_signature.length &&
            crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(razorpay_signature));
        if (!signaturesMatch) {
            attempt.status = "failed";
            await attempt.save();
            return res.status(400).json({ message: "Invalid payment signature" });
        }

        const payment = await getRazorpay().payments.fetch(razorpay_payment_id);
        if (payment.order_id !== razorpay_order_id || payment.status !== "captured" ||
            Number(payment.amount) !== attempt.amount || payment.currency !== attempt.currency) {
            return res.status(400).json({ message: "Payment is not captured or payment details do not match. Please contact support if money was deducted." });
        }

        const snapshot = await getCartSnapshot(req.user.id);
        if (Math.round(snapshot.total * 100) !== attempt.amount) {
            return res.status(409).json({ message: "Cart total changed after payment started. Please contact support before retrying." });
        }

        const order = await Order.create({
            user: req.user.id,
            restaurant: snapshot.cart.restaurant,
            items: snapshot.items,
            subtotal: snapshot.total,
            total: snapshot.total,
            status: "New",
            payment: {
                method: "Razorpay",
                status: "Paid",
                razorpayOrderId: razorpay_order_id,
                razorpayPaymentId: razorpay_payment_id
            }
        });

        attempt.status = "paid";
        attempt.order = order._id;
        await attempt.save();
        await Cart.deleteOne({ _id: snapshot.cart._id });

        res.status(200).json({ message: "Payment verified and order placed successfully", order });
    } catch (error) {
        res.status(400).json({ message: error.message || "Unable to verify payment" });
    }
};
