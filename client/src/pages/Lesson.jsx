
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../services/api";

const Lesson = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [answer, setAnswer] = useState("");
  const [matchAnswers, setMatchAnswers] = useState({});

  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

  // Fetch lesson details
  useEffect(() => {
    const fetchLesson = async () => {
      try {
        const response = await API.get(`/lessons/${id}`);

        setLesson(response.data.lesson);
        setExercises(response.data.exercises);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Failed to load lesson."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLesson();
  }, [id]);

  const currentExercise = exercises[currentIndex];

  // Submit answer
  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      setFeedback(null);

      let submittedAnswer = answer;

      if (currentExercise.type === "match_pairs") {
        submittedAnswer = Object.entries(matchAnswers).map(
          ([left, right]) => ({ left, right })
        );

        if (
          submittedAnswer.length !== currentExercise.leftItems.length ||
          submittedAnswer.some((pair) => !pair.right)
        ) {
          setFeedback({
            isCorrect: false,
            message: "Please match all the pairs first."
          });
          return;
        }
      } else if (!answer.trim()) {
        setFeedback({
          isCorrect: false,
          message: "Please enter or select an answer."
        });
        return;
      }

      const response = await API.post(
        `/exercises/${currentExercise._id}/submit`,
        { answer: submittedAnswer }
      );

      setFeedback(response.data);

      if (response.data.isCorrect) {
        const updatedCorrectAnswers = correctAnswers + 1;
        const updatedXp =
          xpEarned + (response.data.xpAwarded ?? 0);

        setCorrectAnswers(updatedCorrectAnswers);
        setXpEarned(updatedXp);

        if (currentIndex < exercises.length - 1) {
          setTimeout(() => {
            setCurrentIndex((prev) => prev + 1);
            setAnswer("");
            setMatchAnswers({});
            setFeedback(null);
          }, 1200);
        } else {
          // Complete the lesson
          const completionResponse = await API.post(
            `/lessons/${id}/complete`
          );

          const lessonXp =
            completionResponse.data.xpAwarded ??
            lesson.xpReward;

          const totalXpEarned = updatedXp + lessonXp;

          navigate("/results", {
            state: {
              lessonTitle: lesson.title,
              totalQuestions: exercises.length,
              correctAnswers: updatedCorrectAnswers,
              xpEarned: totalXpEarned
            }
          });
        }
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Failed to submit answer."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <h2>Loading Lesson...</h2>;
  }

  if (message) {
    return <p>{message}</p>;
  }

  if (!currentExercise) {
    return <p>No exercises available.</p>;
  }

  const progressPercentage =
    ((currentIndex + 1) / exercises.length) * 100;

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto" }}>

      {/* Lesson Header */}
      <div style={{ marginBottom: "25px" }}>
        <p style={{ color: "#a78bfa", fontWeight: "bold" }}>
          🇩🇪 GERMAN LESSON
        </p>

        <h1>{lesson.title}</h1>

        <p>{lesson.description}</p>
      </div>

      {/* Exercise Progress */}
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "10px"
          }}
        >
          <strong>
            Question {currentIndex + 1} of {exercises.length}
          </strong>

          <strong style={{ color: "#fbbf24" }}>
            ⭐ {xpEarned} XP earned
          </strong>
        </div>

        <div
          style={{
            height: "12px",
            background: "#334155",
            borderRadius: "20px",
            overflow: "hidden",
            marginTop: "15px"
          }}
        >
          <div
            style={{
              width: `${progressPercentage}%`,
              height: "100%",
              background: "linear-gradient(90deg, #8b5cf6, #3b82f6)",
              transition: "width 0.3s ease"
            }}
          />
        </div>
      </div>

      {/* Exercise Card */}
      <div className="card" style={{ padding: "30px" }}>

        <span
          style={{
            display: "inline-block",
            background: "#4c1d95",
            color: "#ddd6fe",
            padding: "7px 13px",
            borderRadius: "20px",
            fontSize: "13px",
            marginBottom: "20px"
          }}
        >
          {currentExercise.type === "multiple_choice"
            ? "Multiple Choice"
            : currentExercise.type === "match_pairs"
            ? "Match the Pairs"
            : "Fill in the Blanks"}
        </span>

        <h2 style={{ marginBottom: "25px" }}>
          {currentExercise.question}
        </h2>

        {/* Multiple Choice */}
        {currentExercise.type === "multiple_choice" && (
          <div style={{ display: "grid", gap: "12px" }}>
            {currentExercise.options.map((option, index) => (
              <label
                key={option}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "16px",
                  borderRadius: "10px",
                  border: answer === option
                    ? "2px solid #8b5cf6"
                    : "1px solid #334155",
                  background: answer === option
                    ? "#312e8150"
                    : "#0f172a"
                }}
              >
                <input
                  type="radio"
                  name="answer"
                  value={option}
                  checked={answer === option}
                  onChange={(e) => setAnswer(e.target.value)}
                  disabled={Boolean(feedback?.isCorrect) || submitting}
                />

                <span>{String.fromCharCode(65 + index)}. {option}</span>
              </label>
            ))}
          </div>
        )}

        {/* Match Pairs */}
        {currentExercise.type === "match_pairs" && (
          <div style={{ display: "grid", gap: "15px" }}>
            {currentExercise.leftItems.map((left) => (
              <div
                key={left}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  alignItems: "center",
                  gap: "12px"
                }}
              >
                <strong>{left}</strong>

                <select
                  value={matchAnswers[left] || ""}
                  disabled={Boolean(feedback?.isCorrect) || submitting}
                  onChange={(e) =>
                    setMatchAnswers({
                      ...matchAnswers,
                      [left]: e.target.value
                    })
                  }
                >
                  <option value="">Select meaning</option>

                  {currentExercise.rightItems.map((right) => (
                    <option key={right} value={right}>
                      {right}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {/* Fill in the Blanks */}
        {currentExercise.type === "fill_blank" && (
          <div>
            <h3 style={{ marginBottom: "15px" }}>
              {currentExercise.sentence}
            </h3>

            <input
              type="text"
              placeholder="Enter the missing word..."
              value={answer}
              disabled={Boolean(feedback?.isCorrect) || submitting}
              onChange={(e) => setAnswer(e.target.value)}
            />
          </div>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          disabled={submitting || Boolean(feedback?.isCorrect)}
          style={{
            width: "100%",
            padding: "14px",
            marginTop: "25px",
            fontSize: "16px"
          }}
        >
          {submitting ? "Checking Answer..." : "Check Answer →"}
        </button>

        {/* Feedback */}
        {feedback && (
          <div
            style={{
              marginTop: "20px",
              padding: "16px",
              borderRadius: "10px",
              background: feedback.isCorrect
                ? "#14532d"
                : "#7f1d1d",
              border: `1px solid ${
                feedback.isCorrect ? "#22c55e" : "#ef4444"
              }`
            }}
          >
            <h3 style={{ color: "white" }}>
              {feedback.isCorrect ? "🎉 Correct Answer!" : "❌ Try Again!"}
            </h3>

            <p style={{ color: "white", marginBottom: "5px" }}>
              {feedback.message}
            </p>

            {feedback.xpAwarded > 0 && (
              <strong style={{ color: "#fde68a" }}>
                +{feedback.xpAwarded} XP earned!
              </strong>
            )}

            {feedback.correctAnswer && (
              <p style={{ color: "white", marginTop: "8px" }}>
                Correct Answer: {feedback.correctAnswer}
              </p>
            )}
          </div>
        )}
      </div>

    </div>
  );
};

export default Lesson;
