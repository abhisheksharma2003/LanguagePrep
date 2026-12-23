
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Onboarding = () => {
  const [dailyXpGoal, setDailyXpGoal] = useState(50);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const { token, login } = useAuth();
  const navigate = useNavigate();

  const goals = [
    {
      value: 20,
      title: "Casual",
      description: "A little practice every day",
      icon: "🌱"
    },
    {
      value: 50,
      title: "Regular",
      description: "Build a consistent learning habit",
      icon: "🔥"
    },
    {
      value: 100,
      title: "Serious",
      description: "Challenge yourself every day",
      icon: "🚀"
    }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await API.patch("/users/preferences", {
        targetLanguage: "German",
        dailyXpGoal: Number(dailyXpGoal)
      });

      login(token, response.data.user);

      navigate("/dashboard");

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Failed to save preferences."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "75vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px"
      }}
    >
      <div
        className="card"
        style={{
          width: "100%",
          maxWidth: "650px",
          padding: "35px"
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <div style={{ fontSize: "55px" }}>🌍</div>

          <h1>Welcome to LanguagePrep!</h1>

          <p>
            Let's personalize your learning journey.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Language Selection */}
          <h2>1. Choose Your Language</h2>

          <div
            style={{
              padding: "20px",
              background: "#312e8150",
              border: "2px solid #8b5cf6",
              borderRadius: "12px",
              margin: "15px 0 30px"
            }}
          >
            <h2 style={{ marginBottom: "5px" }}>
              🇩🇪 German
            </h2>

            <p style={{ marginBottom: 0 }}>
              English → German
            </p>

            <span style={{ color: "#22c55e", fontSize: "13px" }}>
              ✓ Selected
            </span>
          </div>

          {/* Daily XP Goal */}
          <h2>2. Set Your Daily XP Goal</h2>

          <p>
            How much do you want to practice every day?
          </p>

          <div style={{ display: "grid", gap: "12px", marginTop: "20px" }}>
            {goals.map((goal) => (
              <label
                key={goal.value}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "15px",
                  padding: "18px",
                  borderRadius: "12px",
                  border: dailyXpGoal === goal.value
                    ? "2px solid #8b5cf6"
                    : "1px solid #334155",
                  background: dailyXpGoal === goal.value
                    ? "#312e8150"
                    : "#0f172a"
                }}
              >
                <input
                  type="radio"
                  name="dailyXpGoal"
                  value={goal.value}
                  checked={dailyXpGoal === goal.value}
                  onChange={(e) =>
                    setDailyXpGoal(Number(e.target.value))
                  }
                />

                <span style={{ fontSize: "28px" }}>
                  {goal.icon}
                </span>

                <span>
                  <strong>
                    {goal.value} XP - {goal.title}
                  </strong>

                  <p style={{ margin: "5px 0 0", fontSize: "13px" }}>
                    {goal.description}
                  </p>
                </span>
              </label>
            ))}
          </div>

          {/* Error Message */}
          {message && (
            <p style={{ color: "#f87171", marginTop: "15px" }}>
              {message}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "15px",
              marginTop: "25px",
              fontSize: "16px"
            }}
          >
            {loading ? "Saving Preferences..." : "Start Learning →"}
          </button>

        </form>
      </div>
    </div>
  );
};

export default Onboarding;
