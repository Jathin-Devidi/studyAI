import TaskCard from "./TaskCard";

export default function TaskList({ tasks }) {
  if (!tasks || tasks.length === 0) {
    return (
      <div className="empty-state">
        <p>No study tasks yet. Add your first task using the form above!</p>
      </div>
    );
  }

  return (
    <section className="task-list-section" aria-label="Task List">
      <div className="task-list-header">
        <h2>Your Study Tasks</h2>
        <span className="task-count">
          {tasks.length} {tasks.length === 1 ? "task" : "tasks"}
        </span>
      </div>

      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </div>
    </section>
  );
}
