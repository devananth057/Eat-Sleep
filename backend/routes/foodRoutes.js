
const express = require("express");

const router = express.Router();

const {
    getFoodsByRestaurant,
    getAvailableFoods,
    getAdminFoodsByRestaurant,
    addFood,
    updateFood,
    deleteFood
} = require("../controllers/foodController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

router.get("/", getAvailableFoods);

// Customer menu
router.get(
    "/restaurant/:restaurantId",
    getFoodsByRestaurant
);

// Admin menu including unavailable food
router.get(
    "/admin/restaurant/:restaurantId",
    protect,
    adminOnly,
    getAdminFoodsByRestaurant
);

// Admin CRUD
router.post("/", protect, adminOnly, addFood);

router.put("/:id", protect, adminOnly, updateFood);

router.delete("/:id", protect, adminOnly, deleteFood);

module.exports = router;
