
import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const linkStyle = ({ isActive }) => ({
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 14px",
    margin: "10px 0",
    textDecoration: "none",
    borderRadius: "10px",
    color: isActive ? "#ffffff" : "#94a3b8",
    backgroundColor: isActive ? "#7c3aed" : "transparent",
    fontWeight: isActive ? "600" : "400",
    transition: "all 0.2s ease"
  });

  return (
    <aside
      style={{
        width: "240px",
        minHeight: "calc(100vh - 75px)",
        padding: "24px 16px",
        background: "#111c30",
        borderRight: "1px solid #334155",
        flexShrink: 0
      }}
    >
      <h3
        style={{
          color: "#94a3b8",
          fontSize: "13px",
          textTransform: "uppercase",
          letterSpacing: "1.5px",
          marginBottom: "25px",
          paddingLeft: "12px"
        }}
      >
        Learning Menu
      </h3>

      <nav style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
        <NavLink to="/dashboard" style={linkStyle}>
          <span>🏠</span>
          Dashboard
        </NavLink>

        <NavLink to="/learning-path" style={linkStyle}>
          <span>📚</span>
          Learning Path
        </NavLink>

        <NavLink to="/review" style={linkStyle}>
          <span>🔄</span>
          Review Questions
        </NavLink>
      </nav>

      <div
        style={{
          marginTop: "35px",
          padding: "15px",
          background: "#1e293b",
          borderRadius: "12px",
          border: "1px solid #334155"
        }}
      >
        <p style={{ color: "#c4b5fd", fontWeight: "600", marginBottom: "6px" }}>
          💡 Keep Learning!
        </p>

        <p style={{ fontSize: "12px", margin: 0 }}>
          Practice daily and build your German vocabulary.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
