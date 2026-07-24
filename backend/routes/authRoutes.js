const express = require("express");
const router = express.Router();
const {
  registerStudent,
  createTeacher,
  login,
  getTeachers,
  getStudents,
  updateUser,
  deleteUser,
} = require("../controllers/authController");

const { verifyToken, verifyAdmin, verifyTeacher } = require("../middleware/authMiddleware");

// Public routes
router.post("/register", registerStudent);
router.post("/login", login);

// Admin only
router.post("/create-teacher", verifyToken, verifyAdmin, createTeacher);

// Admin and Teacher
router.get("/teachers", verifyToken, verifyAdmin, getTeachers);
router.get("/students", verifyToken, verifyTeacher, getStudents);
router.put("/update/:id", verifyToken, verifyTeacher, updateUser);
router.delete("/delete/:id", verifyToken, verifyAdmin, deleteUser);

module.exports = router;