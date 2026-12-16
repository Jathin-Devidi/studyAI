const { tasks } = require("../data/sampleData");

// In-memory task store with full userId support
let taskStore = (tasks || []).map((task, idx) => ({
  id:
    typeof task.id === "string"
      ? task.id
      : `task-${String(idx + 1).padStart(3, "0")}`,
  title: task.title,
  subject: task.subject || "General",
  priority: task.priority || "medium",
  status: task.status || "pending",
  dueDate: task.dueDate || null,
  userId: task.userId || "user-001",
  createdAt:
    task.createdAt ||
    new Date(Date.now() - (tasks.length - idx) * 60000).toISOString()
}));

let nextTaskNumber = taskStore.length + 1;

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// GET /api/tasks (Filtered by authenticated user's userId)
const getAllTasks = (req, res, next) => {
  try {
    const { status, priority, sort, order } = req.query;

    let results = taskStore.filter((task) => task.userId === req.user.id);

    if (status) {
      const normalizedStatus = String(status).toLowerCase();
      results = results.filter((t) => t.status === normalizedStatus);
    }

    if (priority) {
      const normalizedPriority = String(priority).toLowerCase();
      results = results.filter((t) => t.priority === normalizedPriority);
    }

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
    const task = taskStore.find(
      (t) => t.id === req.params.id && t.userId === req.user.id
    );
    if (!task) {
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

    const newTask = {
      id: `task-${String(nextTaskNumber++).padStart(3, "0")}`,
      title: title.trim(),
      subject: subject ? subject.trim() : "General",
      priority: priority || "medium",
      status: status || "pending",
      dueDate: dueDate || null,
      userId: req.user.id,
      createdAt: new Date().toISOString()
    };

    taskStore.push(newTask);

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
    const index = taskStore.findIndex(
      (t) => t.id === req.params.id && t.userId === req.user.id
    );
    if (index === -1) {
      return next(
        createHttpError(404, `Task with ID "${req.params.id}" not found.`)
      );
    }

    const { title, subject, priority, status, dueDate } = req.body;
    const existing = taskStore[index];

    const updated = {
      ...existing,
      ...(title !== undefined ? { title: title.trim() } : {}),
      ...(subject !== undefined ? { subject: subject.trim() } : {}),
      ...(priority !== undefined ? { priority } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(dueDate !== undefined ? { dueDate } : {})
    };

    taskStore[index] = updated;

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
    const index = taskStore.findIndex(
      (t) => t.id === req.params.id && t.userId === req.user.id
    );
    if (index === -1) {
      return next(
        createHttpError(404, `Task with ID "${req.params.id}" not found.`)
      );
    }

    const [deleted] = taskStore.splice(index, 1);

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
