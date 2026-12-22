
const Restaurant = require("../models/Restaurant");
const Food = require("../models/Food");

// GET ALL ACTIVE RESTAURANTS
exports.getRestaurants = async (req, res) => {
    try {

        const restaurants = await Restaurant.find({
            isActive: true
        }).sort({ createdAt: -1 });

        res.status(200).json(restaurants);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// GET ALL RESTAURANTS FOR ADMIN
exports.getAllRestaurants = async (req, res) => {
    try {

        const restaurants = await Restaurant.find()
            .sort({ createdAt: -1 });

        res.status(200).json(restaurants);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// GET SINGLE RESTAURANT
exports.getRestaurantById = async (req, res) => {
    try {

        const restaurant = await Restaurant.findById(
            req.params.id
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        if (!restaurant.isActive && req.user?.role !== "admin") {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        res.status(200).json(restaurant);

    } catch (error) {

        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid restaurant ID"
            });
        }

        res.status(500).json({
            message: error.message
        });

    }
};


// ADD RESTAURANT
exports.addRestaurant = async (req, res) => {
    try {

        const {
            name,
            description,
            location,
            image, isActive, cuisine
        } = req.body;

        if (!name || !description || !location || !image) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const restaurant = await Restaurant.create({
            name,
            description,
            location,
            image, isActive, cuisine
        });

        res.status(201).json({
            message: "Restaurant added successfully",
            restaurant
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// UPDATE RESTAURANT
exports.updateRestaurant = async (req, res) => {
    try {

        const {
            name,
            description,
            location,
            image,
            isActive, cuisine
        } = req.body;

        const restaurant = await Restaurant.findById(
            req.params.id
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        if (name !== undefined) restaurant.name = name;
        if (description !== undefined) restaurant.description = description;
        if (location !== undefined) restaurant.location = location;
        if (image !== undefined) restaurant.image = image;
        if (cuisine !== undefined) restaurant.cuisine = cuisine;
        if (isActive !== undefined) {
            restaurant.isActive = isActive;
        }

        await restaurant.save();

        res.status(200).json({
            message: "Restaurant updated successfully",
            restaurant
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// DELETE RESTAURANT
exports.deleteRestaurant = async (req, res) => {
    try {

        const restaurant = await Restaurant.findById(
            req.params.id
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        // Delete its food items too
        await Food.deleteMany({
            restaurant: restaurant._id
        });

        await restaurant.deleteOne();

        res.status(200).json({
            message: "Restaurant and its food items deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};
