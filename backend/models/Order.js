
const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({

    food: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Food"
    },

    name: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    quantity: {
        type: Number,
        required: true,
        min: 1
    },

    image: {
        type: String,
        required: true
    }

}, { _id: false });


const orderSchema = new mongoose.Schema({

    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    restaurant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Restaurant",
        required: true
    },

    items: {
        type: [orderItemSchema],
        required: true
    },

    subtotal: {
        type: Number,
        required: true,
        min: 0
    },

    total: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: [
            "New",
            "Pending",
            "Confirmed",
            "Preparing",
            "Ready",
            "Completed",
            "Cancelled"
        ],
        default: "New"
    },

    cancellation: {
        cancelledAt: Date,
        cancelledBy: { type: String, enum: ["customer", "admin"] }
    },
    refund: {
        status: { type: String, enum: ["NotRequired", "Requested", "Pending", "Processed", "NeedsReview"] },
        id: String,
        amount: Number,
        updatedAt: Date
    },
    payment: {
        method: { type: String, enum: ["Razorpay", "Cash"], default: "Razorpay" },
        status: { type: String, enum: ["Pending", "Paid", "Failed"], default: "Pending" },
        razorpayOrderId: { type: String },
        razorpayPaymentId: { type: String }
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Order", orderSchema);
