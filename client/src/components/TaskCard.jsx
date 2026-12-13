import { useState } from "react";
import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import EditTaskForm from "./EditTaskForm";

export default function TaskCard({ task }) {
  const { updateTask, deleteTask } = useTasks();
  const [isEditing, setIsEditing] = useState(false);
  const { id, title, subject, priority = "medium", status = "pending" } = task;

  const handleSaveEdit = (updatedTask) => {
    updateTask(updatedTask);
    setIsEditing(false);
  };

  const handleCycleStatus = () => {
    const nextStatus =
      status === "pending"
        ? "in-progress"
        : status === "in-progress"
        ? "completed"
        : "pending";
    updateTask({ ...task, status: nextStatus });
  };

  if (isEditing) {
    return (
      <article className="task-card editing">
        <EditTaskForm
          task={task}
          onSaveTask={handleSaveEdit}
          onCancel={() => setIsEditing(false)}
        />
      </article>
    );
  }

  return (
    <article className={`task-card ${status === "completed" ? "completed" : ""}`}>
      <div className="task-card-main">
        <h3 className="task-title">
          <Link to={`/tasks/${id}`} className="task-title-link">
            {title}
          </Link>
        </h3>
        <div className="task-meta">
          <span className="task-subject">{subject}</span>
          <span className={`priority-badge priority-${priority}`}>
            {priority}
          </span>
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className={`status-pill status-${status}`}
          onClick={handleCycleStatus}
          title="Click to cycle status"
        >
          {status}
        </button>
        <Link to={`/tasks/${id}`} className="btn-action btn-view">
          View
        </Link>
        <button
          type="button"
          className="btn-action btn-edit"
          onClick={() => setIsEditing(true)}
        >
          Edit
        </button>
        <button
          type="button"
          className="btn-action btn-delete"
          onClick={() => deleteTask(id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
