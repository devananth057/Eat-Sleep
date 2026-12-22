
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Food = require("../models/Food");
const Restaurant = require("../models/Restaurant");

const getCartResponse = async (cart) => {

    if (!cart) {
        return {
            items: [],
            subtotal: 0,
            total: 0
        };
    }

    const populatedCart = await Cart.findById(cart._id)
        .populate("restaurant", "name location image")
        .populate("items.food", "name price image isAvailable restaurant");

    if (!populatedCart) {
        return {
            items: [],
            subtotal: 0,
            total: 0
        };
    }

    let subtotal = 0;

    const items = populatedCart.items.map(item => {

        const food = item.food;

        if (!food) return null;

        const itemTotal = food.price * item.quantity;

        subtotal += itemTotal;

        return {
            food: food._id,
            name: food.name,
            price: food.price,
            image: food.image,
            isAvailable: food.isAvailable,
            quantity: item.quantity,
            itemTotal
        };

    }).filter(Boolean);

    subtotal = Number(subtotal.toFixed(2));

    return {
        _id: populatedCart._id,
        restaurant: populatedCart.restaurant,
        items,
        subtotal,
        total: subtotal
    };
};


// ADD FOOD TO CART
exports.addToCart = async (req, res) => {

    try {

        const { foodId, quantity = 1 } = req.body;

        if (!foodId || !mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                message: "Valid food ID is required"
            });
        }

        if (!Number.isSafeInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be a positive integer"
            });
        }

        const food = await Food.findById(foodId);

        if (!food || !food.isAvailable) {
            return res.status(404).json({
                message: "Food is not available"
            });
        }

        const restaurant = await Restaurant.findById(food.restaurant);

        if (!restaurant || !restaurant.isActive) {
            return res.status(404).json({
                message: "Restaurant is not available"
            });
        }

        let cart = await Cart.findOne({
            user: req.user.id
        });

        if (cart && !cart.restaurant.equals(food.restaurant)) {
            return res.status(409).json({
                message: "Your cart contains food from another restaurant. Clear your cart before adding food from this restaurant."
            });
        }

        if (!cart) {

            cart = new Cart({
                user: req.user.id,
                restaurant: food.restaurant,
                items: []
            });

        }

        const existingItem = cart.items.find(
            item => item.food.equals(food._id)
        );

        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.items.push({
                food: food._id,
                quantity
            });
        }

        await cart.save();

        res.status(200).json({
            message: "Food added to cart successfully",
            cart: await getCartResponse(cart)
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// GET CUSTOMER CART
exports.getCart = async (req, res) => {

    try {

        const cart = await Cart.findOne({
            user: req.user.id
        });

        res.status(200).json(
            await getCartResponse(cart)
        );

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// UPDATE FOOD QUANTITY
exports.updateCartQuantity = async (req, res) => {

    try {

        const { foodId } = req.params;
        const { quantity } = req.body;

        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

        if (!Number.isSafeInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Quantity must be at least 1"
            });
        }

        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            item => item.food.equals(foodId)
        );

        if (!item) {
            return res.status(404).json({
                message: "Food not found in cart"
            });
        }

        const food = await Food.findById(foodId);

        if (!food || !food.isAvailable) {
            return res.status(400).json({
                message: "Food is currently unavailable"
            });
        }

        item.quantity = quantity;

        await cart.save();

        res.status(200).json({
            message: "Cart quantity updated",
            cart: await getCartResponse(cart)
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// REMOVE FOOD FROM CART
exports.removeFromCart = async (req, res) => {

    try {

        const { foodId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                message: "Invalid food ID"
            });
        }

        const cart = await Cart.findOne({
            user: req.user.id
        });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const itemExists = cart.items.some(
            item => item.food.equals(foodId)
        );

        if (!itemExists) {
            return res.status(404).json({
                message: "Food not found in cart"
            });
        }

        cart.items = cart.items.filter(
            item => !item.food.equals(foodId)
        );

        if (cart.items.length === 0) {
            await Cart.deleteOne({ _id: cart._id });

            return res.status(200).json({
                message: "Food removed. Cart is now empty",
                cart: {
                    items: [],
                    subtotal: 0,
                    total: 0
                }
            });
        }

        await cart.save();

        res.status(200).json({
            message: "Food removed from cart",
            cart: await getCartResponse(cart)
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};


// CLEAR CART
exports.clearCart = async (req, res) => {

    try {

        await Cart.deleteOne({
            user: req.user.id
        });

        res.status(200).json({
            message: "Cart cleared successfully",
            cart: {
                items: [],
                subtotal: 0,
                total: 0
            }
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

};
