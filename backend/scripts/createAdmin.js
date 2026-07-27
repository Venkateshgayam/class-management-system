const path = require("path");
const mongoose = require("mongoose");
const User = require("../models/User");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const createAdmin = async () => {
  // Fail loudly if required env vars are missing — no hardcoded fallbacks
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/classAdminApp");

    // Avoid creating a duplicate admin if one already exists
    const existing = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (existing) {
      console.log("Admin already exists:", existing.email);
      await mongoose.connection.close();
      return;
    }

    const admin = new User({
      name: "Admin",
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD, 
      role: "admin",
    });

    await admin.save();
    console.log("Admin created successfully:", admin.email);
  } catch (err) {
    console.error("Error creating admin:", err);
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin();