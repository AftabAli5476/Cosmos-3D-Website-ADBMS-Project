const express = require("express");

const {
  getQuestions,
  submitQuiz,
  getMyResults
} = require("../controllers/quizController");

const {
  authenticate
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", getQuestions);

router.post("/submit", authenticate, submitQuiz);

router.get("/my-results", authenticate, getMyResults);

module.exports = router;
