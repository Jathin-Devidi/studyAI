import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="app-header">
      <Link to="/" className="header-brand" style={{ textDecoration: "none" }}>
        <span className="brand-badge">AI</span>
        <div>
          <h1>StudyAI</h1>
          <p className="subtitle">AI-Powered Student Productivity Platform</p>
        </div>
      </Link>

      <nav className="header-nav" aria-label="Primary Navigation">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Home
        </NavLink>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
          Dashboard
        </NavLink>

        {isAuthenticated ? (
          <>
            <span className="user-pill">Hi, {user.name}</span>
            <button type="button" onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Login
            </NavLink>
            <NavLink to="/register" className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              Register
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
