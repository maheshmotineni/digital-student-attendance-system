const Class = require("../models/Class");
const Subject = require("../models/Subject");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// Create Class
exports.createClass = async (req, res) => {
  try {
    const newClass = await Class.create(req.body);
    res.json(newClass);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create Subject
exports.createSubject = async (req, res) => {
  try {
    const subject = await Subject.create(req.body);
    res.json(subject);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create Teacher
exports.createTeacher = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const teacher = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "teacher",
      approvalStatus: "approved",
      approvedBy: req.user.id,
      approvedAt: new Date()
    });

    res.status(201).json({
      message: "Teacher created and approved successfully",
      teacher: {
        _id: teacher._id,
        name: teacher.name,
        email: teacher.email,
        role: teacher.role,
        approvalStatus: teacher.approvalStatus
      }
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

// Assign Subject to Teacher
exports.assignSubjectToTeacher = async (req, res) => {
  try {
    const { teacherId, subjectId } = req.body;

    const teacher = await User.findOne({
      _id: teacherId,
      role: "teacher"
    });

    if (!teacher) {
      return res.status(404).json({
        message: "Teacher not found"
      });
    }

    await User.findByIdAndUpdate(teacherId, {
      $addToSet: { subjects: subjectId }
    });

    res.json({ message: "Subject assigned successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("class");

    res.json(users);

  } catch (err) {
    console.log("Get All Users Error:", err);

    res.status(500).json({
      error: err.message
    });
  }
};

// Admin Stats
exports.getAdminStats = async (req, res) => {
  try {
    const students = await User.countDocuments({ role: "student" });
    const teachers = await User.countDocuments({ role: "teacher" });

    res.json({
      students,
      teachers,
      message: "Admin stats working"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};