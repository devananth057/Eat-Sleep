
const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addToCart,
    getCart,
    updateCartQuantity,
    removeFromCart,
    clearCart
} = require("../controllers/cartController");

// ADD FOOD
router.post("/add", protect, addToCart);

// GET CART
router.get("/", protect, getCart);

// UPDATE QUANTITY
router.put("/update/:foodId", protect, updateCartQuantity);

// REMOVE FOOD
router.delete("/remove/:foodId", protect, removeFromCart);

// CLEAR CART
router.delete("/clear", protect, clearCart);

module.exports = router;
