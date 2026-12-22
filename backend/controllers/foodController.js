
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

// GET AVAILABLE FOODS OF A RESTAURANT
exports.getFoodsByRestaurant = async (req, res) => {
    try {

        const restaurant = await Restaurant.findById(
            req.params.restaurantId
        );

        if (!restaurant || !restaurant.isActive) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        const foods = await Food.find({
            restaurant: req.params.restaurantId,
            isAvailable: true
        }).sort({ createdAt: -1 });

        res.status(200).json(foods);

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


// GET ALL FOODS FOR ADMIN
exports.getAdminFoodsByRestaurant = async (req, res) => {
    try {

        const foods = await Food.find({
            restaurant: req.params.restaurantId
        }).sort({ createdAt: -1 });

        res.status(200).json(foods);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// ADD FOOD
exports.addFood = async (req, res) => {
    try {

        const {
            restaurant,
            name,
            description,
            price,
            image,
            category, isAvailable, vegetarian
        } = req.body;

        if (
            !restaurant ||
            !name ||
            !description ||
            price === undefined ||
            !image ||
            !category
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Enter a valid food price"
            });
        }

        const restaurantExists = await Restaurant.findById(
            restaurant
        );

        if (!restaurantExists) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        const food = await Food.create({
            restaurant,
            name,
            description,
            price: Number(price),
            image,
            category, isAvailable, vegetarian
        });

        res.status(201).json({
            message: "Food added successfully",
            food
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// UPDATE FOOD
exports.updateFood = async (req, res) => {
    try {

        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        const {
            name,
            description,
            price,
            image,
            category,
            isAvailable, vegetarian
        } = req.body;

        if (name !== undefined) food.name = name;
        if (description !== undefined) {
            food.description = description;
        }

        if (price !== undefined) {

            if (
                !Number.isFinite(Number(price)) ||
                Number(price) < 0
            ) {
                return res.status(400).json({
                    message: "Enter a valid food price"
                });
            }

            food.price = Number(price);
        }

        if (image !== undefined) food.image = image;
        if (category !== undefined) food.category = category;

        if (vegetarian !== undefined) food.vegetarian = vegetarian;
        if (isAvailable !== undefined) {
            food.isAvailable = isAvailable;
        }

        await food.save();

        res.status(200).json({
            message: "Food updated successfully",
            food
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// DELETE FOOD
exports.deleteFood = async (req, res) => {
    try {

        const food = await Food.findById(req.params.id);

        if (!food) {
            return res.status(404).json({
                message: "Food not found"
            });
        }

        await food.deleteOne();

        res.status(200).json({
            message: "Food deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }
};


// Customer catalog: only available food from active restaurants.
exports.getAvailableFoods = async (req, res) => {
    try {
        const restaurants = await Restaurant.find({ isActive: true }).select("_id");
        const foods = await Food.find({ isAvailable: true, restaurant: { $in: restaurants.map(r => r._id) } })
            .populate("restaurant", "name location").sort({ createdAt: -1 });
        res.json(foods);
    } catch (error) { res.status(500).json({ message: "Unable to load food catalog" }); }
};
