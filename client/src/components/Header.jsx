export default function Header() {
  return (
    <header className="app-header">
      <div className="header-brand">
        <span className="brand-badge">AI</span>
        <div>
          <h1>StudyAI</h1>
          <p className="subtitle">AI-Powered Student Productivity Platform</p>
        </div>
      </div>

      <nav className="header-nav" aria-label="Primary Navigation">
        <a href="#tasks" className="nav-link active">Tasks</a>
        <a href="#dashboard" className="nav-link">Dashboard</a>
        <a href="#ai-tutor" className="nav-link">AI Study Planner</a>
      </nav>
    </header>
  );
}
