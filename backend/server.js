const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

const authRoutes = require("./routes/authRoutes");


// Allow React frontend to access backend
app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
}));


// Read JSON data from frontend
app.use(express.json());


// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/classAdmin")
.then(() => {
    console.log("MongoDB connected");
})
.catch((err) => {
    console.log("MongoDB connection error:", err);
});


// Test route
app.get("/", (req, res) => {
    res.send("Backend is working");
});


// Auth routes
app.use("/api/auth", authRoutes);


// Start server
app.listen(5000, () => {
    console.log("Server running on port 5000");
});