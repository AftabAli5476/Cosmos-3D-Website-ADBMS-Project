const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

// Fetch questions without revealing answers

async function getQuestions(req, res) {
  try {
    const questions = await getDB()
      .collection("quizzes")
      .find({}, {
        projection: { answer: 0 }
      })
      .toArray();

    res.json({
      success: true,
      data: questions
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to load questions"
    });
  }
}

// Calculate and save quiz score

async function submitQuiz(req, res) {
  try {
    const { answers } = req.body;

    if (!Array.isArray(answers) || !answers.length) {
      return res.status(400).json({
        message: "Invalid answers"
      });
    }

    const db = getDB();

    const questions = await db
      .collection("quizzes")
      .find()
      .toArray();

    if (answers.length !== questions.length) {
      return res.status(400).json({
        message: "Please answer all questions"
      });
    }

    const seen = new Set();
    let score = 0;

    for (const item of answers) {

      if (
        !item ||
        typeof item.questionId !== "string" ||
        !ObjectId.isValid(item.questionId) ||
        !Number.isInteger(item.selectedAnswer)
      ) {
        return res.status(400).json({
          message: "Invalid answer format"
        });
      }

      const question = questions.find(
        q => q._id.equals(new ObjectId(item.questionId))
      );

      if (
        !question ||
        seen.has(question._id.toString()) ||
        item.selectedAnswer < 0 ||
        item.selectedAnswer >= question.options.length
      ) {
        return res.status(400).json({
          message: "Invalid or duplicate question"
        });
      }

      seen.add(question._id.toString());

      if (item.selectedAnswer === question.answer) {
        score++;
      }
    }

    const total = questions.length;
    const percentage = Math.round((score / total) * 100);

    await db.collection("quizResults").insertOne({
      userId: req.user._id,
      score,
      total,
      percentage,
      createdAt: new Date()
    });

    res.json({
      success: true,
      score,
      total,
      percentage
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to submit quiz"
    });
  }
}

// Fetch personal quiz history

async function getMyResults(req, res) {
  try {
    const results = await getDB()
      .collection("quizResults")
      .find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    res.json({
      success: true,
      data: results
    });

  } catch (error) {
    res.status(500).json({
      message: "Unable to load quiz results"
    });
  }
}

module.exports = {
  getQuestions,
  submitQuiz,
  getMyResults
};