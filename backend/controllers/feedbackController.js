const Feedback = require("../models/Feedback");

exports.getFeedback = async (req, res) => {
  try {
    const { studentId } = req.params;
    if (req.user.role === "student" && req.user.id !== studentId) {
      return res.status(403).json({ message: "Access denied" });
    }
    const records = await Feedback.find({ student: studentId }).sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.getAllFeedback = async (req, res) => {
  try {
    const records = await Feedback.find()
      .populate("student", "name email rollNumber className")
      .sort({ createdAt: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

exports.addFeedback = async (req, res) => {
  try {
    const { message, subject, teacherName, section } = req.body;
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can submit feedback" });
    }
    const feedback = new Feedback({
      student: req.user.id,
      message,
      subject,
      teacherName,
      section,
    });
    await feedback.save();
    res.status(201).json({ message: "Feedback submitted", feedback });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};
