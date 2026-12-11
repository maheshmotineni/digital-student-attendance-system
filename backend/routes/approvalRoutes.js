const express = require("express");
const router = express.Router();

const {
  getPendingUsers,
  approveUser,
  rejectUser
} = require("../controllers/approvalController");

const { protect } = require("../middleware/authMiddleware");
const { roleMiddleware } = require("../middleware/roleMiddleware");

// Admin and Teacher can view pending requests
router.get(
  "/pending",
  protect,
  roleMiddleware("admin", "teacher"),
  getPendingUsers
);

// Admin and Teacher can approve eligible users
router.put(
  "/approve/:userId",
  protect,
  roleMiddleware("admin", "teacher"),
  approveUser
);

// Admin and Teacher can reject eligible users
router.put(
  "/reject/:userId",
  protect,
  roleMiddleware("admin", "teacher"),
  rejectUser
);

module.exports = router;