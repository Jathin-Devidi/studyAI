import { useState, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import { useFetch } from "../hooks/useFetch";
import * as taskService from "../services/taskService";
import EditTaskForm from "../components/EditTaskForm";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateTask, deleteTask } = useTasks();
  const [isEditing, setIsEditing] = useState(false);

  const fetchSingleTask = useCallback(() => taskService.getTaskById(id), [id]);
  const { data: task, setData: setTask, loading, error, refetch } = useFetch(fetchSingleTask, [fetchSingleTask]);

  const handleSave = async (updated) => {
    const saved = await updateTask(updated);
    setTask(saved);
    setIsEditing(false);
  };

  const handleDelete = async () => {
    await deleteTask(id);
    navigate("/dashboard");
  };

  return (
    <section className="form-card">
      <div className="task-list-header">
        <Link to="/dashboard" className="nav-link" style={{ paddingLeft: 0 }}>
          &larr; Back to Dashboard
        </Link>
        <span className="task-count">ID: {id}</span>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading task details..." />
      ) : error || !task ? (
        <ErrorMessage message={error || "Task not found."} onRetry={refetch} />
      ) : isEditing ? (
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
