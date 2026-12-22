
const express = require("express");

const router = express.Router();

const {
    getRestaurants,
    getAllRestaurants,
    getRestaurantById,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant
} = require("../controllers/restaurantController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// GET ALL ACTIVE RESTAURANTS (CUSTOMER)
router.get("/", getRestaurants);

// GET ALL RESTAURANTS (ADMIN)
router.get("/admin", protect, adminOnly, getAllRestaurants);

// GET SINGLE RESTAURANT
router.get("/:id", getRestaurantById);

// ADD RESTAURANT (ADMIN)
router.post("/", protect, adminOnly, addRestaurant);

// UPDATE RESTAURANT (ADMIN)
router.put("/:id", protect, adminOnly, updateRestaurant);

// DELETE RESTAURANT (ADMIN)
router.delete("/:id", protect, adminOnly, deleteRestaurant);

module.exports = router;
