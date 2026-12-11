const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// REGISTER STUDENT OR TEACHER
exports.register = async (req, res) => {
  try {
    const { name, email, password, role, classId } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Please provide all required fields"
      });
    }

    // Public registration cannot create Admin accounts
    const selectedRole = role.toLowerCase();

    if (!["student", "teacher"].includes(selectedRole)) {
      return res.status(403).json({
        message: "Only Student and Teacher registration is allowed"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must contain at least 6 characters"
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      name,
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: selectedRole,
      class: classId || null,
      approvalStatus: "pending"
    });

    res.status(201).json({
      message: `Your ${selectedRole} registration request has been submitted. Please wait for approval.`
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};


// LOGIN
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    }).populate("class");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "Invalid credentials"
      });
    }

    // Existing accounts without approvalStatus remain accessible.
    // New accounts must be approved first.
    const status = user.approvalStatus || "approved";

    if (status === "pending") {
      return res.status(403).json({
        message: "Your account is waiting for approval."
      });
    }

    if (status === "rejected") {
      return res.status(403).json({
        message: "Your registration request has been rejected. Contact the administrator."
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({
      token,
      user: safeUser
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};