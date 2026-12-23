
import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../services/api";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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
      setSuccess(false);

      const response = await API.post("/auth/register", formData);

      setMessage(response.data.message || "Signup successful!");
      setSuccess(true);

      setFormData({
        name: "",
        email: "",
        password: ""
      });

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
          maxWidth: "460px",
          padding: "35px"
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "25px" }}>
          <div style={{ fontSize: "55px" }}>🌍</div>

          <h1 style={{ fontSize: "28px" }}>
            Join LanguagePrep!
          </h1>

          <p>
            Create an account and start learning German today.
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit}>

          <label htmlFor="name">Full Name</label>

          <input
            id="name"
            type="text"
            name="name"
            placeholder="Enter your name"
            value={formData.name}
            onChange={handleChange}
            autoComplete="name"
            required
          />

          <label htmlFor="email">Email Address</label>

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

          <label htmlFor="password">Password</label>

          <input
            id="password"
            type="password"
            name="password"
            placeholder="Create a password (minimum 8 characters)"
            value={formData.password}
            onChange={handleChange}
            autoComplete="new-password"
            minLength={8}
            required
          />

          {message && (
            <div
              style={{
                background: success ? "#14532d" : "#7f1d1d",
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
            {loading ? "Creating Account..." : "Create Account →"}
          </button>

        </form>

        {/* Login Link */}
        <p style={{ textAlign: "center", marginTop: "15px" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ fontWeight: "bold" }}>
            Login
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Signup;
