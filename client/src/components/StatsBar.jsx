export default function StatsBar({ stats }) {
  const { total = 0, pending = 0, inProgress = 0, completed = 0 } = stats;

  return (
    <section className="stats-bar" aria-label="Task Statistics">
      <div className="stat-card">
        <span className="stat-label">Total Tasks</span>
        <strong className="stat-value">{total}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">Pending</span>
        <strong className="stat-value stat-pending">{pending}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">In-Progress</span>
        <strong className="stat-value stat-progress">{inProgress}</strong>
      </div>
      <div className="stat-card">
        <span className="stat-label">Completed</span>
        <strong className="stat-value stat-done">{completed}</strong>
      </div>
    </section>
  );
}
