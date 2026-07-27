const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Register Student
exports.registerStudent = async (req, res) => {
  try {
    const { name, email, password, phone, address, rollNumber, marks, className } = req.body;

    if (!rollNumber) {
      return res.status(400).json({ message: "Roll Number is required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const existingRoll = await User.findOne({ rollNumber });
    if (existingRoll) {
      return res.status(400).json({ message: "Roll Number already exists" });
    }

    const student = new User({
      name,
      email,
      password,
      phone,
      address,
      rollNumber,
      marks: marks ? Number(marks) : undefined,
      className,
      role: "student",
    });

    await student.save();
    res.status(201).json({ message: "Student created successfully" });
  } catch (err) {
    console.log("REGISTER STUDENT ERROR:", err.name, err.message);
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(", ") });
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate value: " + JSON.stringify(err.keyValue) });
    }
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Create Teacher
exports.createTeacher = async (req, res) => {
  try {
    console.log("CREATE TEACHER API HIT");
    console.log("Received data:", req.body);

    const { name, email, password, phone, subject, teacherId } = req.body;

    if (!teacherId) {
      return res.status(400).json({ message: "Teacher ID is required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const existingTeacherId = await User.findOne({ teacherId });
    if (existingTeacherId) {
      return res.status(400).json({ message: "Teacher ID already exists" });
    }

    const teacher = new User({
      name,
      email,
      password,
      phone,
      subject,
      teacherId,
      role: "teacher"
    });

    const savedTeacher = await teacher.save();

    console.log("Teacher saved successfully:", savedTeacher);

    res.status(201).json({
      message: "Teacher created successfully",
      teacherId,
      teacher: savedTeacher
    });

  } catch (err) {
    console.log("Create teacher error:", err.name, err.message);
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(", ") });
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate value: " + JSON.stringify(err.keyValue) });
    }
    res.status(500).json({
      message: "Server Error",
      error: err.message
    });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful",
      token,
      role: user.role,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        subject: user.subject,
        rollNumber: user.rollNumber,
        teacherId: user.teacherId,
        marks: user.marks,
        className: user.className,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Get all teachers
exports.getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: "teacher" }).sort({ teacherId: 1 });
    res.json(teachers);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Get all students
exports.getStudents = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";
    const students = await User.find({ role: "student" }).sort({ rollNumber: 1 }).select(isAdmin ? "" : "-password");
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const allowedFields = [
      "name", "email", "phone", "address", "subject",
      "rollNumber", "teacherId", "marks", "className",
    ];

    allowedFields.forEach(field => {
      if (req.body[field] !== undefined && req.body[field] !== "") {
        if (field === "marks") {
          user[field] = Number(req.body[field]);
        } else {
          user[field] = req.body[field];
        }
      }
    });

    if (req.body.password && req.body.password.trim() !== "") {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    const { password: _, ...userWithoutPassword } = updatedUser.toObject();

    res.json({ message: "Updated successfully", user: userWithoutPassword });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: Object.values(err.errors).map(e => e.message).join(", ") });
    }
    if (err.code === 11000) {
      return res.status(400).json({ message: "Duplicate value: " + JSON.stringify(err.keyValue) });
    }
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};