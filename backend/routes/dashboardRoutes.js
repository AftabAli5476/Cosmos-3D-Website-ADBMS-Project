const express = require("express");

const {
  getAdminDashboard
} = require("../controllers/dashboardController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  getAdminDashboard
);

module.exports = router;