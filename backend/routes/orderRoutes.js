
const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const {
    getMyOrders,
    getOrderById,
    getAllOrders,
    updateOrderStatus, cancelMyOrder, refreshRefund
} = require("../controllers/orderController");

// CUSTOMER: ORDER HISTORY
router.get("/my-orders", protect, getMyOrders);

// ADMIN: ALL ORDERS
router.get("/admin/all", protect, adminOnly, getAllOrders);

// ADMIN: UPDATE STATUS
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

router.put("/:id/cancel", protect, cancelMyOrder);
router.get("/:id/refund", protect, refreshRefund);

// CUSTOMER / ADMIN: SINGLE ORDER
router.get("/:id", protect, getOrderById);

module.exports = router;
