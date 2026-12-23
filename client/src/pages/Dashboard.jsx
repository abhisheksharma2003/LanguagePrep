
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const { user } = useAuth();

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await API.get("/users/progress");

        setProgress(response.data.progress ?? response.data);
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
          "Failed to load progress."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, []);

  if (loading) {
    return <h2>Loading Dashboard...</h2>;
  }

  if (message) {
    return <p>{message}</p>;
  }

  const totalXp = progress?.totalXp ?? 0;
  const dailyXp = progress?.dailyXpEarned ?? 0;
  const dailyGoal = progress?.dailyXpGoal ?? 50;
  const goalPercentage = Math.min(
    progress?.goalPercentage ?? 0,
    100
  );

  const stats = [
    {
      icon: "⭐",
      title: "Total XP",
      value: totalXp,
      description: "Your total experience points",
      color: "#8b5cf6"
    },
    {
      icon: "🔥",
      title: "Current Streak",
      value: `${progress?.currentStreak ?? 0} Days`,
      description: "Keep your streak alive",
      color: "#f97316"
    },
    {
      icon: "❤️",
      title: "Hearts",
      value: `${progress?.hearts ?? 5} / 5`,
      description: "Your available hearts",
      color: "#ef4444"
    },
    {
      icon: "📚",
      title: "Completed Lessons",
      value: progress?.completedLessons ?? 0,
      description: "Lessons successfully completed",
      color: "#06b6d4"
    }
  ];

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto" }}>

      {/* Welcome Section */}
      <div
        style={{
          background: "linear-gradient(135deg, #4c1d95, #6d28d9, #2563eb)",
          padding: "35px",
          borderRadius: "18px",
          marginBottom: "30px"
        }}
      >
        <h1 style={{ color: "white" }}>
          Welcome back, {user?.name || "Learner"}! 👋
        </h1>

        <p style={{ color: "#e9d5ff" }}>
          Ready to improve your German skills today?
        </p>

        <Link to="/learning-path">
          <button
            style={{
              background: "white",
              color: "#5b21b6",
              marginTop: "15px"
            }}
          >
            Continue Learning →
          </button>
        </Link>
      </div>

      {/* Statistics Cards */}
      <h2 style={{ marginBottom: "20px" }}>
        Your Learning Progress
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "18px",
          marginBottom: "30px"
        }}
      >
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="card"
            style={{
              borderTop: `4px solid ${stat.color}`,
              margin: 0
            }}
          >
            <h2>{stat.icon}</h2>

            <p>{stat.title}</p>

            <h2 style={{ fontSize: "28px", margin: "10px 0" }}>
              {stat.value}
            </h2>

            <p style={{ fontSize: "13px" }}>
              {stat.description}
            </p>
          </div>
        ))}
      </div>

      {/* Daily XP Goal */}
      <div className="card">
        <h2>🎯 Daily XP Goal</h2>

        <p>
          Complete your daily target and keep improving!
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            margin: "20px 0 10px"
          }}
        >
          <strong>
            {dailyXp} / {dailyGoal} XP
          </strong>

          <strong>{goalPercentage}%</strong>
        </div>

        <div
          style={{
            height: "14px",
            background: "#334155",
            borderRadius: "20px",
            overflow: "hidden"
          }}
        >
          <div
            style={{
              width: `${goalPercentage}%`,
              height: "100%",
              background: "linear-gradient(90deg, #8b5cf6, #3b82f6)",
              borderRadius: "20px",
              transition: "width 0.5s ease"
            }}
          />
        </div>

        <p style={{ marginTop: "12px" }}>
          {progress?.goalCompleted
            ? "🎉 Daily goal completed! Excellent work!"
            : "Keep going! You are making progress."}
        </p>
      </div>

    </div>
  );
};

export default Dashboard;
