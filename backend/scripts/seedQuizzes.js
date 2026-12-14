require("dotenv").config();

const { connectDB, getClient } = require("../config/db");

async function seedQuizzes() {
  try {
    const db = await connectDB();

    const questions = [
      {
        question: "Which is the largest planet?",
        options: ["Earth", "Mars", "Jupiter", "Venus"],
        answer: 2
      },
      {
        question: "Which planet is called the Red Planet?",
        options: ["Mars", "Earth", "Saturn", "Mercury"],
        answer: 0
      },
      {
        question: "Which planet is closest to the Sun?",
        options: ["Earth", "Mercury", "Mars", "Venus"],
        answer: 1
      },
      {
        question: "Which planet is famous for its rings?",
        options: ["Mars", "Earth", "Neptune", "Saturn"],
        answer: 3
      },
      {
        question: "How many planets are in the solar system?",
        options: ["7", "8", "9", "10"],
        answer: 1
      },
      {
        question: "Which is the hottest planet?",
        options: ["Mercury", "Mars", "Venus", "Jupiter"],
        answer: 2
      },
      {
        question: "What is Earth's natural satellite?",
        options: ["Sun", "Moon", "Mars", "Venus"],
        answer: 1
      },
      {
        question: "Which planet rotates nearly on its side?",
        options: ["Earth", "Jupiter", "Mars", "Uranus"],
        answer: 3
      },
      {
        question: "Which planet is farthest from the Sun?",
        options: ["Neptune", "Saturn", "Mars", "Jupiter"],
        answer: 0
      },
      {
        question: "What is the Sun?",
        options: ["Planet", "Galaxy", "Star", "Comet"],
        answer: 2
      }
    ];

    for (const question of questions) {
      await db.collection("quizzes").updateOne(
        { question: question.question },
        { $setOnInsert: question },
        { upsert: true }
      );
    }

    console.log("Quiz questions seeded successfully!");

  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;

  } finally {
    if (getClient()) {
      await getClient().close();
    }
  }
}

seedQuizzes();