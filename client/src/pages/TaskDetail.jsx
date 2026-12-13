import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import EditTaskForm from "../components/EditTaskForm";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getTaskById, updateTask, deleteTask } = useTasks();
  const [isEditing, setIsEditing] = useState(false);

  const task = getTaskById(id);

  if (!task) {
    return (
      <section className="form-card">
        <h2>Task Not Found</h2>
        <p style={{ marginBottom: "1rem", color: "#78716c" }}>
          No task exists with ID <code>{id}</code>.
        </p>
        <Link to="/dashboard" className="btn-submit" style={{ textDecoration: "none", display: "inline-block" }}>
          Back to Dashboard
        </Link>
      </section>
    );
  }

  const handleSave = (updated) => {
    updateTask(updated);
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteTask(task.id);
    navigate("/dashboard");
  };

  return (
    <section className="form-card">
      <div className="task-list-header">
        <Link to="/dashboard" className="nav-link" style={{ paddingLeft: 0 }}>
          &larr; Back to Dashboard
        </Link>
        <span className="task-count">ID: {task.id}</span>
      </div>

      {isEditing ? (
        <EditTaskForm
          task={task}
          onSaveTask={handleSave}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <div className="detail-body">
          <h2 style={{ fontSize: "1.45rem", marginBottom: "0.75rem" }}>{task.title}</h2>
          <div className="task-meta" style={{ marginBottom: "1.5rem" }}>
            <span className="task-subject">{task.subject}</span>
            <span className={`priority-badge priority-${task.priority}`}>
              {task.priority} priority
            </span>
            <span className={`status-pill status-${task.status}`}>
              {task.status}
            </span>
          </div>

          <div className="task-actions">
            <button
              type="button"
              className="btn-submit"
              style={{ marginTop: 0 }}
              onClick={() => setIsEditing(true)}
            >
              Edit Task
            </button>
            <button type="button" className="btn-action btn-delete" onClick={handleDelete}>
              Delete Task
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
