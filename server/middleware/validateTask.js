const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_STATUSES = ["pending", "in-progress", "completed"];

const validateCreateTask = (req, res, next) => {
  const { title, subject, priority, status, dueDate } = req.body || {};
  const errors = [];

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    errors.push("Title is required and must be a non-empty string.");
  } else if (title.trim().length > 100) {
    errors.push("Title must be 100 characters or fewer.");
  }

  if (subject !== undefined && (typeof subject !== "string" || subject.trim().length === 0)) {
    errors.push("Subject must be a non-empty string.");
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(", ")}.`);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(", ")}.`);
  }

  if (dueDate !== undefined && dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
    errors.push("dueDate must be a valid ISO date string.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors
    });
  }

  next();
};

const validateUpdateTask = (req, res, next) => {
  const { title, subject, priority, status, dueDate } = req.body || {};
  const errors = [];

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim().length === 0) {
      errors.push("Title must be a non-empty string.");
    } else if (title.trim().length > 100) {
      errors.push("Title must be 100 characters or fewer.");
    }
  }

  if (subject !== undefined && (typeof subject !== "string" || subject.trim().length === 0)) {
    errors.push("Subject must be a non-empty string.");
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    errors.push(`Priority must be one of: ${VALID_PRIORITIES.join(", ")}.`);
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(", ")}.`);
  }

  if (dueDate !== undefined && dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
    errors.push("dueDate must be a valid ISO date string.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors
    });
  }

  next();
};

module.exports = {
  validateCreateTask,
  validateUpdateTask
};
