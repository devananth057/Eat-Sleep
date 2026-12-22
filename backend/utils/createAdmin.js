
const User = require("../models/User");
const bcrypt = require("bcryptjs");

const createAdmin = async () => {

    try {

        const email = process.env.ADMIN_EMAIL;

        if (!email || !process.env.ADMIN_PASSWORD) {
            throw new Error("Admin credentials missing in .env");
        }

        const existingAdmin = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingAdmin) {

            console.log("Admin account already exists");
            return;

        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            12
        );

        await User.create({

            name: process.env.ADMIN_NAME || "EatSleep Admin",
            email: email.toLowerCase(),
            phone: "0000000000",
            password: hashedPassword,
            role: "admin"

        });

        console.log("Default Admin Created Successfully");

    } catch (error) {

        console.error("Admin Creation Error:", error.message);

    }

};

module.exports = createAdmin;
