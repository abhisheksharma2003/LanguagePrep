
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

const LearningPath = () => {
  const [learningPath, setLearningPath] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchLearningPath = async () => {
      try {
        const response = await API.get("/learning-path");
        setLearningPath(response.data.learningPath);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Failed to load learning path."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchLearningPath();
  }, []);

  if (loading) return <h2>Loading Learning Path...</h2>;
  if (message) return <p>{message}</p>;

  const totalLessons = learningPath.reduce(
    (total, unit) => total + unit.lessons.length,
    0
  );

  const completedLessons = learningPath.reduce(
    (total, unit) =>
      total + unit.lessons.filter((lesson) => lesson.isCompleted).length,
    0
  );

  const percentage = totalLessons
    ? Math.round((completedLessons / totalLessons) * 100)
    : 0;

  return (
    <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #4c1d95, #2563eb)",
          padding: "30px",
          borderRadius: "18px",
          marginBottom: "25px"
        }}
      >
        <h1 style={{ color: "white" }}>
          🇩🇪 German Learning Path
        </h1>

        <p style={{ color: "#e9d5ff" }}>
          Every lesson takes you one step closer to mastering German.
        </p>

        <div style={{ marginTop: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              color: "white",
              marginBottom: "8px"
            }}
          >
            <strong>Your Progress</strong>
            <strong>{percentage}%</strong>
          </div>

          <div
            style={{
              height: "12px",
              background: "#ffffff40",
              borderRadius: "20px",
              overflow: "hidden"
            }}
          >
            <div
              style={{
                width: `${percentage}%`,
                height: "100%",
                background: "#22c55e",
                borderRadius: "20px"
              }}
            />
          </div>

          <p style={{ color: "white", marginTop: "10px" }}>
            {completedLessons} of {totalLessons} lessons completed
          </p>
        </div>
      </div>

      {/* Units */}
      {learningPath.map((unit, unitIndex) => (
        <div key={unit._id} className="card">

          <div style={{ marginBottom: "22px" }}>
            <p style={{ color: "#a78bfa", fontWeight: "bold" }}>
              UNIT {unitIndex + 1}
            </p>

            <h2>{unit.title}</h2>
            <p>{unit.description}</p>
          </div>

          {/* Lessons */}
          <div style={{ display: "grid", gap: "15px" }}>
            {unit.lessons.map((lesson, lessonIndex) => (
              <div
                key={lesson._id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "15px",
                  padding: "18px",
                  background: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "12px"
                }}
              >
                <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      minWidth: "48px",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "22px",
                      background: lesson.isCompleted
                        ? "#14532d"
                        : lesson.isUnlocked
                        ? "#4c1d95"
                        : "#334155"
                    }}
                  >
                    {lesson.isCompleted
                      ? "✓"
                      : lesson.isUnlocked
                      ? "📖"
                      : "🔒"}
                  </div>

                  <div>
                    <h3 style={{ marginBottom: "5px" }}>
                      {lessonIndex + 1}. {lesson.title}
                    </h3>

                    <p style={{ marginBottom: "5px" }}>
                      {lesson.description}
                    </p>

                    <span style={{ color: "#fbbf24", fontSize: "14px" }}>
                      ⭐ {lesson.xpReward} XP
                    </span>
                  </div>
                </div>

                <div>
                  {lesson.isCompleted ? (
                    <span style={{ color: "#22c55e", fontWeight: "bold" }}>
                      Completed
                    </span>
                  ) : lesson.isUnlocked ? (
                    <Link to={`/lesson/${lesson._id}`}>
                      <button>Start Lesson →</button>
                    </Link>
                  ) : (
                    <button disabled>Locked</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {learningPath.length === 0 && (
        <div className="card">
          <p>No learning units available yet.</p>
        </div>
      )}

    </div>
  );
};

export default LearningPath;
