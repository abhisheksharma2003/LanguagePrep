
import { useLocation, useNavigate } from "react-router-dom";

const Results = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    lessonTitle = "Completed Lesson",
    totalQuestions = 3,
    correctAnswers = 3,
    xpEarned = 23
  } = location.state || {};

  const accuracy = totalQuestions > 0
    ? Math.round((correctAnswers / totalQuestions) * 100)
    : 0;

  return (
    <div style={{ maxWidth: "850px", margin: "0 auto" }}>

      {/* Celebration Header */}
      <div
        style={{
          textAlign: "center",
          padding: "40px 20px",
          background: "linear-gradient(135deg, #4c1d95, #2563eb)",
          borderRadius: "20px",
          marginBottom: "25px"
        }}
      >
        <div style={{ fontSize: "65px", marginBottom: "15px" }}>
          🏆
        </div>

        <h1 style={{ color: "white" }}>
          Lesson Completed!
        </h1>

        <h2 style={{ color: "#ddd6fe" }}>
          {lessonTitle}
        </h2>

        <p style={{ color: "#e9d5ff" }}>
          Amazing work! You are getting better at German every day.
        </p>
      </div>

      {/* XP Achievement */}
      <div
        className="card"
        style={{
          textAlign: "center",
          padding: "30px",
          border: "1px solid #8b5cf6"
        }}
      >
        <div style={{ fontSize: "40px" }}>⭐</div>

        <p>Your Total XP Earned</p>

        <h1 style={{ color: "#fbbf24", fontSize: "42px" }}>
          +{xpEarned} XP
        </h1>

        <p>Keep collecting XP and reach your daily goal!</p>
      </div>

      {/* Statistics */}
      <h2 style={{ margin: "30px 0 20px" }}>
        Your Performance
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "15px"
        }}
      >
        <div className="card" style={{ textAlign: "center", margin: 0 }}>
          <div style={{ fontSize: "30px" }}>📚</div>
          <p>Total Questions</p>
          <h2>{totalQuestions}</h2>
        </div>

        <div className="card" style={{ textAlign: "center", margin: 0 }}>
          <div style={{ fontSize: "30px" }}>✅</div>
          <p>Correct Answers</p>
          <h2 style={{ color: "#22c55e" }}>{correctAnswers}</h2>
        </div>

        <div className="card" style={{ textAlign: "center", margin: 0 }}>
          <div style={{ fontSize: "30px" }}>🎯</div>
          <p>Accuracy</p>
          <h2 style={{ color: "#a78bfa" }}>{accuracy}%</h2>
        </div>
      </div>

      {/* Performance Message */}
      <div className="card" style={{ marginTop: "25px" }}>
        <h3>
          {accuracy === 100
            ? "🌟 Perfect Score!"
            : accuracy >= 70
            ? "👏 Great Performance!"
            : "💪 Keep Practicing!"}
        </h3>

        <p>
          {accuracy === 100
            ? "You answered every question correctly. Excellent!"
            : "Practice regularly and improve your German skills."}
        </p>
      </div>

      {/* Navigation Buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          flexWrap: "wrap",
          gap: "12px",
          marginTop: "25px"
        }}
      >
        <button onClick={() => navigate("/learning-path")}>
          Continue Learning →
        </button>

        <button
          onClick={() => navigate("/dashboard")}
          style={{
            background: "#334155",
            color: "white"
          }}
        >
          Go to Dashboard
        </button>
      </div>

    </div>
  );
};

export default Results;
