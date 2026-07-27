const Attendance = require("../models/Attendance");
const { normalizeDate } = require("../models/Attendance");

exports.getAttendance = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (req.user.role === "student" && req.user.id !== studentId) {
      return res.status(403).json({ message: "Access denied" });
    }
    const records = await Attendance.find({ student: studentId }).sort({ date: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.addAttendance = async (req, res) => {
  try {
    const { student, date, status, subject } = req.body;
    const normalizedDate = normalizeDate(date);

    const existing = await Attendance.findOne({ student, date: normalizedDate });
    if (existing && existing.submitted) {
      return res.status(403).json({ message: "Attendance already submitted, cannot edit" });
    }

    const record = await Attendance.findOneAndUpdate(
      { student, date: normalizedDate },
      { student, date: normalizedDate, status, subject },
      { upsert: true, new: true, runValidators: true }
    );
    res.status(201).json({ message: "Attendance marked", record });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.submitAttendance = async (req, res) => {
  try {
    const { date } = req.body;
    const normalizedDate = normalizeDate(date);
    const teacherId = req.user.id;

    await Attendance.updateMany(
      { date: normalizedDate },
      { submitted: true, submittedBy: teacherId, submittedAt: new Date() }
    );

    res.json({ message: "Attendance submitted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.checkSubmitted = async (req, res) => {
  try {
    const { date } = req.params;
    const normalizedDate = normalizeDate(date);
    const record = await Attendance.findOne({ date: normalizedDate });
    res.json({ submitted: record ? record.submitted : false });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const normalizedDate = normalizeDate(date);
    const records = await Attendance.find({ date: normalizedDate })
      .populate("student", "name rollNumber className email")
      .populate("submittedBy", "name email");
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
