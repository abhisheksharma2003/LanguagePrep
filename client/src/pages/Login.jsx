
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await API.post("/auth/login", formData);

      const { token, user } = response.data;

      login(token, user);

      navigate("/dashboard");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Something went wrong."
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
          maxWidth: "440px",
          padding: "35px"
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "25px" }}>
          <div style={{ fontSize: "55px" }}>🌍</div>

          <h1 style={{ fontSize: "28px" }}>
            Welcome Back!
          </h1>

          <p>
            Login to continue your German learning journey.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <label htmlFor="email">
            Email Address
          </label>

          <input
            id="email"
            type="email"
            name="email"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            autoComplete="email"
            required
          />

          <label htmlFor="password">
            Password
          </label>

          <input
            id="password"
            type="password"
            name="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            required
          />

          {message && (
            <div
              style={{
                background: "#7f1d1d",
                color: "white",
                padding: "12px",
                borderRadius: "8px",
                marginTop: "12px"
              }}
            >
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              margin: "22px 0 10px",
              padding: "14px"
            }}
          >
            {loading ? "Logging in..." : "Login →"}
          </button>
        </form>

        {/* Signup Link */}
        <p style={{ textAlign: "center", marginTop: "15px" }}>
          Don't have an account?{" "}
          <Link to="/signup" style={{ fontWeight: "bold" }}>
            Sign Up
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
