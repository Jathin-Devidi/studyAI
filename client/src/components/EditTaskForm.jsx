import { useState } from "react";

const MAX_TITLE_LENGTH = 100;

export default function EditTaskForm({ task, onSaveTask, onCancel }) {
  const [title, setTitle] = useState(task.title);
  const [subject, setSubject] = useState(task.subject);
  const [priority, setPriority] = useState(task.priority || "medium");
  const [status, setStatus] = useState(task.status || "pending");
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    if (!trimmedTitle) {
      nextErrors.title = "Task title is required.";
    } else if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      nextErrors.title = `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`;
    }

    if (!trimmedSubject) {
      nextErrors.subject = "Subject is required.";
    }

    return nextErrors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSaveTask({
      ...task,
      title: title.trim(),
      subject: subject.trim(),
      priority,
      status
    });
  };

  return (
    <form onSubmit={handleSubmit} className="edit-task-form" noValidate>
      <div className="edit-form-grid">
        <div className="form-group">
          <label htmlFor={`edit-title-${task.id}`}>Title</label>
          <input
            id={`edit-title-${task.id}`}
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
            }}
            className={errors.title ? "input-error" : ""}
          />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor={`edit-subject-${task.id}`}>Subject</label>
          <input
            id={`edit-subject-${task.id}`}
            type="text"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              if (errors.subject) setErrors((prev) => ({ ...prev, subject: "" }));
            }}
            className={errors.subject ? "input-error" : ""}
          />
          {errors.subject && <span className="field-error">{errors.subject}</span>}
        </div>

        <div className="form-group">
          <label htmlFor={`edit-priority-${task.id}`}>Priority</label>
          <select
            id={`edit-priority-${task.id}`}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor={`edit-status-${task.id}`}>Status</label>
          <select
            id={`edit-status-${task.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="in-progress">In-Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="edit-actions">
        <button type="submit" className="btn-save">Save Changes</button>
        <button type="button" className="btn-cancel" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
