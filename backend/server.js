
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const createAdmin = require("./utils/createAdmin");
const seedDemo = require("./utils/seedDemo");
const Restaurant = require("./models/Restaurant");

const authRoutes = require("./routes/authRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const foodRoutes = require("./routes/foodRoutes");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const paymentRoutes = require("./routes/paymentRoutes");

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL || "https://frontend-37g8.vercel.app",
    credentials: true
}));

app.use(express.json());

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);

// ROOT
app.get("/", (req, res) => {
    res.send("Welcome to Eat & Sleep API");
});

// TEST
app.get("/api/test", (req, res) => {
    res.json({
        message: "Eat & Sleep Backend Working!",
        status: "Success"
    });
});

// START SERVER
const startServer = async () => {

    try {

        await connectDB();

        await createAdmin();
        if (process.env.SEED_DEMO_DATA === "true" || (process.env.SEED_DEMO_DATA !== "false" && !(await Restaurant.exists({})))) {
            await seedDemo();
        }

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);

    }

};

startServer();
