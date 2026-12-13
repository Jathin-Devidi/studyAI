export default function TaskCard({ task }) {
  const { title, subject, priority = "medium", status = "pending" } = task;

  return (
    <article className={`task-card ${status === "completed" ? "completed" : ""}`}>
      <div className="task-card-main">
        <h3 className="task-title">{title}</h3>
        <div className="task-meta">
          <span className="task-subject">{subject}</span>
          <span className={`priority-badge priority-${priority}`}>
            {priority}
          </span>
        </div>
      </div>

      <span className={`status-pill status-${status}`}>
        {status}
      </span>
    </article>
  );
}
