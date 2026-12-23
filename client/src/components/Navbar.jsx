
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        minHeight: "75px",
        padding: "12px 30px",
        background: "#111c30",
        borderBottom: "1px solid #334155",
        position: "sticky",
        top: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "15px"
      }}
    >
      {/* Branding */}
      <Link
        to="/"
        style={{
          textDecoration: "none",
          display: "flex",
          alignItems: "center",
          gap: "10px"
        }}
      >
        <span style={{ fontSize: "30px" }}>🌍</span>

        <span
          style={{
            fontSize: "23px",
            fontWeight: "bold",
            color: "#a78bfa"
          }}
        >
          LanguagePrep
        </span>
      </Link>

      {/* Logged In Navigation */}
      {token && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            flexWrap: "wrap"
          }}
        >
          <Link to="/dashboard">Dashboard</Link>

          <Link to="/learning-path">Learning Path</Link>

          <Link to="/review">Review</Link>

          <span style={{ color: "#cbd5e1" }}>
            👋 {user?.name || "Learner"}
          </span>

          <button
            onClick={handleLogout}
            style={{
              background: "#7f1d1d",
              margin: 0
            }}
          >
            Logout
          </button>
        </div>
      )}

      {/* Logged Out Navigation */}
      {!token && (
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <Link to="/login">Login</Link>

          <Link to="/signup">
            <button style={{ margin: 0 }}>
              Get Started
            </button>
          </Link>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
