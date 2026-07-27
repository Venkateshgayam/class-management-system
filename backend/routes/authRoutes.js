const express = require("express");
const router = express.Router();

console.log("AUTH ROUTES LOADED");

const {
  registerStudent,
  createTeacher,
  login,
  getTeachers,
  getStudents,
  updateUser,
  deleteUser,
} = require("../controllers/authController.js");

const {
  getAttendance,
  addAttendance,
  submitAttendance,
  checkSubmitted,
  getAttendanceByDate,
} = require("../controllers/attendanceController");

const {
  getFeedback,
  addFeedback,
  getAllFeedback,
} = require("../controllers/feedbackController");

const {
  verifyToken,
  verifyAdmin,
  verifyTeacher,
  verifyStudent
} = require("../middleware/authMiddleware");


// Public routes
router.post("/register", registerStudent);
router.post("/login", login);


// Admin only

router.post(
  "/create-teacher",
  (req, res, next) => {
    console.log("CREATE TEACHER ROUTE HIT");
    console.log("Request body:", req.body);
    next();
  },
  verifyToken,
  verifyAdmin,
  createTeacher
);

router.delete("/delete/:id", verifyToken, verifyAdmin, deleteUser);


// Admin and Teacher
router.get("/teachers", verifyToken, verifyAdmin, getTeachers);

router.get("/students", verifyToken, verifyTeacher, getStudents);

router.put("/update/:id", verifyToken, verifyTeacher, updateUser);


// Attendance
router.get("/attendance/date/:date", verifyToken, verifyAdmin, getAttendanceByDate);
router.get("/attendance/check-submitted/:date", verifyToken, verifyTeacher, checkSubmitted);
router.get("/attendance/:studentId", verifyToken, getAttendance);
router.post("/attendance", verifyToken, verifyTeacher, addAttendance);
router.post("/attendance/submit", verifyToken, verifyTeacher, submitAttendance);


// Feedback
router.get("/feedback/:studentId", verifyToken, getFeedback);
router.get("/feedback", verifyToken, verifyAdmin, getAllFeedback);
router.post("/feedback", verifyToken, addFeedback);


module.exports = router;