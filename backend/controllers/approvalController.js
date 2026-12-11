const User = require("../models/User");

// Get pending users
exports.getPendingUsers = async (req, res) => {
  try {
    const roleFilter =
      req.user.role === "admin"
        ? { $in: ["student", "teacher"] }
        : "student";

    const users = await User.find({
      role: roleFilter,
      approvalStatus: "pending"
    }).select("-password");

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Approve user
exports.approveUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (!["student", "teacher"].includes(user.role)) {
      return res.status(400).json({
        message: "Invalid user role"
      });
    }

    // Teachers can approve students only
    if (req.user.role === "teacher" && user.role !== "student") {
      return res.status(403).json({
        message: "Teachers can approve students only"
      });
    }

    if (user.approvalStatus !== "pending") {
      return res.status(400).json({
        message: "This request has already been processed"
      });
    }

    user.approvalStatus = "approved";
    user.approvedBy = req.user.id;
    user.approvedAt = new Date();

    await user.save();

    res.json({
      message: "User approved successfully"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Reject user
exports.rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    if (!["student", "teacher"].includes(user.role)) {
      return res.status(400).json({
        message: "Invalid user role"
      });
    }

    // Teachers can reject students only
    if (req.user.role === "teacher" && user.role !== "student") {
      return res.status(403).json({
        message: "Teachers can reject students only"
      });
    }

    if (user.approvalStatus !== "pending") {
      return res.status(400).json({
        message: "This request has already been processed"
      });
    }

    user.approvalStatus = "rejected";
    user.approvedBy = req.user.id;
    user.approvedAt = new Date();

    await user.save();

    res.json({
      message: "User rejected successfully"
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};