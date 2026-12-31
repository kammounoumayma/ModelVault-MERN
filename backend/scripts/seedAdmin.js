require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const seedAdmin = async () => {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password ||
            password.length < 8) {
            throw new Error("Configuration admin invalide");
        }

        await connectDB();

        const adminExists = await User.findOne({ email });

        if (adminExists) {
            if (adminExists.role !== "admin") {
                throw new Error("Email déjà utilisé par un autre utilisateur");
            }

            console.log("Admin already exists");
            return;
        }

        const admin = await User.create({
            name,
            email,
            password,
            role: "admin"
        });

        console.log("Admin created successfully");
        console.log("Email:", admin.email);
        console.log("Role:", admin.role);

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

seedAdmin();