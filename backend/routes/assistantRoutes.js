const express = require("express");

const {
  askAssistant
} = require("../controllers/assistantController");

const {
  authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/chat", authenticate, askAssistant);

module.exports = router;