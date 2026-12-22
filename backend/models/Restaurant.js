
const mongoose = require("mongoose");

const restaurantSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    image: {
        type: String,
        required: true
    },

    cuisine: String,
    rating: { type: Number, min: 0, max: 5 },
    deliveryMinutes: { type: Number, min: 1 },
    demo: { type: Boolean, default: false },
    isActive: {
        type: Boolean,
        default: true
    }

}, {
    timestamps: true
});

module.exports = mongoose.model(
    "Restaurant",
    restaurantSchema
);
