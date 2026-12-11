const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },

  email: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["admin", "teacher", "student"],
    required: true
  },

  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class"
  },

  approvalStatus: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: function () {
      return this.role === "admin" ? "approved" : "pending";
    }
  },

  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },

  approvedAt: {
    type: Date,
    default: null
  }

}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);