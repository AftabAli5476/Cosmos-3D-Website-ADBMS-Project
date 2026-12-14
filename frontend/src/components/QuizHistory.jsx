import { useState, useEffect } from "react";
import { Trophy, ClipboardList, Target } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function QuizHistory() {

  const { user } = useAuth();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {

    let active = true;

    async function loadResults() {

      setLoading(true);
      setError("");
      setResults([]);

      try {

        if (!user) return;

        const response = await api.get("/quiz/my-results");

        if (active) {
          setResults(response.data.data);
        }

      } catch (error) {

        if (active) {
          setError("Unable to load quiz history.");
        }

      } finally {

        if (active) setLoading(false);

      }
    }

    loadResults();

    return () => {
      active = false;
    };

  }, [user]);

  if (!user) return null;

  const bestScore = results.length
    ? Math.max(...results.map(result => result.percentage))
    : 0;

  const averageScore = results.length
    ? Math.round(
        results.reduce(
          (sum, result) => sum + result.percentage,
          0
        ) / results.length
      )
    : 0;

  return (

    <div className="dashboard-panel quiz-history">

      <h2>
        <Trophy size={24} />
        Quiz Performance
      </h2>

      {loading ? (

        <p>Loading quiz history...</p>

      ) : error ? (

        <p role="alert">{error}</p>

      ) : (

        <>

          <div className="quiz-history-stats">

            <div className="quiz-history-card">
              <ClipboardList size={25} />
              <h2>{results.length}</h2>
              <p>Recent Attempts</p>
            </div>

            <div className="quiz-history-card">
              <Trophy size={25} />
              <h2>{bestScore}%</h2>
              <p>Recent Best Score</p>
            </div>

            <div className="quiz-history-card">
              <Target size={25} />
              <h2>{averageScore}%</h2>
              <p>Recent Average Score</p>
            </div>

          </div>

          <h3>Recent Quiz Results</h3>

          {results.length === 0 ? (

            <p>No quiz attempts yet.</p>

          ) : (

            results.slice(0, 10).map(result => (

              <div
                className="analytics-mission"
                key={result._id}
              >

                <div>

                  <h3>
                    {result.score} / {result.total} Correct
                  </h3>

                  <p>
                    {new Date(
                      result.createdAt
                    ).toLocaleDateString()}
                  </p>

                </div>

                <span>{result.percentage}%</span>

              </div>

            ))

          )}

        </>

      )}

    </div>

  );
}
