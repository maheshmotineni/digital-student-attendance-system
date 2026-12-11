const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

const createAdmin = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!mongoURI || !email || !password) {
      throw new Error(
        "Please configure MONGO_URI, ADMIN_EMAIL and ADMIN_PASSWORD in .env"
      );
    }

    if (password.length < 8) {
      throw new Error("Admin password must contain at least 8 characters.");
    }

    await mongoose.connect(mongoURI);

    console.log("MongoDB connected.");

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      if (existingUser.role === "admin") {
        console.log("Admin account already exists.");
      } else {
        console.log("This email is already registered with another role.");
      }
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name: "System Admin",
      email,
      password: hashedPassword,
      role: "admin",
      approvalStatus: "approved",
      approvedAt: new Date()
    });

    console.log("Admin account created successfully!");
    console.log("Admin Email:", email);
    console.log("Admin Status: Approved");

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();