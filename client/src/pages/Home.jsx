import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { isAuthenticated, user } = useAuth();

  return (
    <section className="hero-card">
      <span className="hero-pill">AI-Powered Study Workspace</span>
      <h2>Organize your learning, track tasks, and master your coursework.</h2>
      <p>
        StudyAI helps students break down subjects into actionable tasks, filter priorities in
        real time, and stay on top of deadlines with a clean, distraction-free dashboard.
      </p>

      <div className="hero-actions">
        {isAuthenticated ? (
          <Link to="/dashboard" className="btn-submit" style={{ textDecoration: "none" }}>
            Go to {user.name}&apos;s Dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className="btn-submit" style={{ textDecoration: "none" }}>
              Sign In to Dashboard
            </Link>
            <Link to="/register" className="btn-outline-orange" style={{ textDecoration: "none" }}>
              Create Account
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
