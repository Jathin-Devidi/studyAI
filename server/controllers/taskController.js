const { student, tasks } = require("../data/sampleData");
const { createDatabase } = require("../data/database");

// Initialize in-memory database with normalized IDs ("task-001", "task-002", ...)
const normalizedSeed = {
  students: [student],
  tasks: (tasks || []).map((task, idx) => ({
    ...task,
    id:
      typeof task.id === "string"
        ? task.id
        : `task-${String(idx + 1).padStart(3, "0")}`,
    createdAt: task.createdAt || new Date(Date.now() - (tasks.length - idx) * 60000).toISOString()
  }))
};

const db = createDatabase(normalizedSeed);

// Helper to create HTTP errors cleanly
const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// GET /api/tasks?status=pending&priority=high&sort=date (or sort=-date / order=asc|desc)
const getAllTasks = (req, res, next) => {
  try {
    const { status, priority, sort, order } = req.query;

    let results = db.getAllTasks({
      ...(status ? { status: String(status).toLowerCase() } : {}),
      ...(priority ? { priority: String(priority).toLowerCase() } : {})
    });

    // Sort by date (?sort=date, ?sort=-date, ?sort=createdAt, or ?order=asc|desc)
    if (sort === "date" || sort === "-date" || sort === "createdAt" || sort === "-createdAt") {
      const descending =
        sort.startsWith("-") || String(order).toLowerCase() === "desc";

      results = [...results].sort((a, b) => {
        const timeA = new Date(a.createdAt || 0).getTime();
        const timeB = new Date(b.createdAt || 0).getTime();
        return descending ? timeB - timeA : timeA - timeB;
      });
    }

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
const getTaskById = (req, res, next) => {
  try {
    const task = db.getTask(req.params.id);
    if (!task) {
      return next(createHttpError(404, `Task with ID "${req.params.id}" not found.`));
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks
const createTask = (req, res, next) => {
  try {
    const { title, subject, priority, status, dueDate } = req.body;

    const newTask = db.addTask({
      title: title.trim(),
      subject: subject ? subject.trim() : "General",
      priority: priority || "medium",
      status: status || "pending",
      dueDate: dueDate || null
    });

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: newTask
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/tasks/:id
const updateTask = (req, res, next) => {
  try {
    const existing = db.getTask(req.params.id);
    if (!existing) {
      return next(createHttpError(404, `Task with ID "${req.params.id}" not found.`));
    }

    const { title, subject, priority, status, dueDate } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (subject !== undefined) updates.subject = subject.trim();
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    const updated = db.updateTask(req.params.id, updates);

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/tasks/:id
const deleteTask = (req, res, next) => {
  try {
    const deleted = db.deleteTask(req.params.id);
    if (!deleted) {
      return next(createHttpError(404, `Task with ID "${req.params.id}" not found.`));
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
      data: deleted
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
};
