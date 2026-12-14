import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Trophy, RotateCcw } from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Quiz() {

  const { user, loading: authLoading } = useAuth();

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {

    async function loadQuestions() {
      try {

        const response = await api.get("/quiz");
        setQuestions(response.data.data);

      } catch (error) {

        setError("Unable to load quiz questions.");

      } finally {
        setLoading(false);
      }
    }

    loadQuestions();

  }, []);

  async function submitQuiz() {

    setSubmitting(true);
    setError("");

    try {

      const response = await api.post("/quiz/submit", {
        answers: questions.map((question) => ({
          questionId: question._id,
          selectedAnswer: answers[question._id]
        }))
      });

      setResult(response.data);

    } catch (error) {

      setError(
        error.response?.data?.message ||
        "Unable to submit quiz."
      );

    } finally {
      setSubmitting(false);
    }
  }

  function restartQuiz() {
    setCurrent(0);
    setAnswers({});
    setResult(null);
    setError("");
  }

  if (loading || authLoading) {
    return (
      <section className="quiz-page">
        <h2>Loading quiz...</h2>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="quiz-page">
        <h1>Space Quiz</h1>
        <p>Login to attempt the quiz and save your score.</p>

        <Link className="login-btn" to="/login">
          Login
        </Link>
      </section>
    );
  }

  if (questions.length === 0) {
    return (
      <section className="quiz-page">
        <p>{error || "No questions available."}</p>
      </section>
    );
  }

  if (result) {
    return (
      <section className="quiz-page">

        <div className="quiz-card quiz-result">

          <Trophy size={65} color="#facc15" />

          <h1>Quiz Completed!</h1>

          <div className="result-score">
            {result.percentage}%
          </div>

          <h2>
            {result.score} / {result.total}
          </h2>

          <p>Your result has been saved successfully.</p>

          <button
            className="quiz-next"
            onClick={restartQuiz}
          >
            <RotateCcw size={18} />
            Try Again
          </button>

          <Link className="login-btn" to="/dashboard">
            Dashboard
          </Link>

        </div>

      </section>
    );
  }

  const question = questions[current];

  const selected = answers[question._id];

  const progress =
    (Object.keys(answers).length / questions.length) * 100;

  return (

    <section className="quiz-page">

      <p className="tagline">TEST YOUR KNOWLEDGE</p>

      <h1>Space Quiz</h1>

      <div className="quiz-card">

        <div className="quiz-top">

          <span>
            Question {current + 1} of {questions.length}
          </span>

          <span>{Math.round(progress)}% Completed</span>

        </div>

        <div className="quiz-progress">
          <div
            style={{
              width: `${progress}%`,
              height: "100%",
              background: "#8b5cf6",
              borderRadius: "20px"
            }}
          />
        </div>

        <h2>{question.question}</h2>

        {question.options.map((option, index) => (

          <button
            key={index}
            className={`quiz-option ${
              selected === index ? "selected" : ""
            }`}
            disabled={submitting}
            onClick={() =>
              setAnswers((previous) => ({
                ...previous,
                [question._id]: index
              }))
            }
          >
            {String.fromCharCode(65 + index)}. {option}
          </button>

        ))}

        {error && <p role="alert">{error}</p>}

        <button
          className="quiz-next"
          disabled={selected === undefined || submitting}
          onClick={() => {

            if (current === questions.length - 1) {
              submitQuiz();
            } else {
              setCurrent(current + 1);
            }

          }}
        >

          {submitting
            ? "Submitting..."
            : current === questions.length - 1
              ? "Submit Quiz"
              : "Next Question"}

        </button>

      </div>

    </section>
  );
}