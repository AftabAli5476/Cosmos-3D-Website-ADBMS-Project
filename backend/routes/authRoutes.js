const express = require("express");

const {
  register,
  login
} = require("../controllers/authController");

const {
  authenticate,
  authorize
} = require("../middleware/authMiddleware");

const router = express.Router();

// Public routes

router.post("/register", register);
router.post("/login", login);

// Protected user profile

router.get("/profile", authenticate, (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// Admin-only route

router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.json({
      success: true,
      message: "Welcome to COSMOS 3D Admin Panel"
    });
  }
);

module.exports = router;