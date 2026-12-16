const { student, tasks } = require("../data/sampleData");
const { createDatabase } = require("../data/database");

// Seed sample tasks under default user "user-001"
const normalizedSeed = {
  students: [student],
  tasks: (tasks || []).map((task, idx) => ({
    ...task,
    id:
      typeof task.id === "string"
        ? task.id
        : `task-${String(idx + 1).padStart(3, "0")}`,
    userId: task.userId || "user-001",
    createdAt:
      task.createdAt ||
      new Date(Date.now() - (tasks.length - idx) * 60000).toISOString()
  }))
};

const db = createDatabase(normalizedSeed);

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// GET /api/tasks (Filtered by authenticated user's userId)
const getAllTasks = (req, res, next) => {
  try {
    const { status, priority, sort, order } = req.query;

    let results = db
      .getAllTasks({
        ...(status ? { status: String(status).toLowerCase() } : {}),
        ...(priority ? { priority: String(priority).toLowerCase() } : {})
      })
      .filter((task) => task.userId === req.user.id);

    if (
      sort === "date" ||
      sort === "-date" ||
      sort === "createdAt" ||
      sort === "-createdAt"
    ) {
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

// GET /api/tasks/:id (Only returns task belonging to req.user.id)
const getTaskById = (req, res, next) => {
  try {
    const task = db.getTask(req.params.id);
    if (!task || task.userId !== req.user.id) {
      return next(
        createHttpError(404, `Task with ID "${req.params.id}" not found.`)
      );
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/tasks (Attaches userId: req.user.id)
const createTask = (req, res, next) => {
  try {
    const { title, subject, priority, status, dueDate } = req.body;

    const newTask = db.addTask({
      title: title.trim(),
      subject: subject ? subject.trim() : "General",
      priority: priority || "medium",
      status: status || "pending",
      dueDate: dueDate || null,
      userId: req.user.id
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

// PUT /api/tasks/:id (Only allows updating tasks owned by req.user.id)
const updateTask = (req, res, next) => {
  try {
    const existing = db.getTask(req.params.id);
    if (!existing || existing.userId !== req.user.id) {
      return next(
        createHttpError(404, `Task with ID "${req.params.id}" not found.`)
      );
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

// DELETE /api/tasks/:id (Only allows deleting tasks owned by req.user.id)
const deleteTask = (req, res, next) => {
  try {
    const existing = db.getTask(req.params.id);
    if (!existing || existing.userId !== req.user.id) {
      return next(
        createHttpError(404, `Task with ID "${req.params.id}" not found.`)
      );
    }

    const deleted = db.deleteTask(req.params.id);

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


