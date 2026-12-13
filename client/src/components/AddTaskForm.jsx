import { useState } from "react";
import { useTasks } from "../context/TaskContext";

const MAX_TITLE_LENGTH = 100;

export default function AddTaskForm() {
  const { addTask } = useTasks();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("JavaScript");
  const [priority, setPriority] = useState("medium");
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

    addTask({
      title: title.trim(),
      subject: subject.trim(),
      priority
    });

    setTitle("");
    setSubject("JavaScript");
    setPriority("medium");
    setErrors({});
  };

  return (
    <section className="form-card" aria-label="Add New Task">
      <h2>Add Study Task</h2>
      <form onSubmit={handleSubmit} className="add-task-form" noValidate>
        <div className="form-group">
          <label htmlFor="task-title">Task Title</label>
          <input
            id="task-title"
            type="text"
            placeholder="e.g., Connect components to TaskContext"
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
          <label htmlFor="task-subject">Subject</label>
          <input
            id="task-subject"
            type="text"
            placeholder="e.g., React, JavaScript, Node.js"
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
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <button type="submit" className="btn-submit">
          Add Task
        </button>
      </form>
    </section>
  );
}
