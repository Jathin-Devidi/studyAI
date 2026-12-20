const mongoose = require("mongoose");
const Task = require("../models/Task");

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// GET /api/tasks?status=pending&priority=high&sort=-date&page=1&limit=10
const getAllTasks = async (req, res, next) => {
  try {
    const { status, priority, sort, order, page = 1, limit = 10 } = req.query;

    const filter = { userId: req.user.id };

    if (status) {
      filter.status = String(status).toLowerCase();
    }

    if (priority) {
      filter.priority = String(priority).toLowerCase();
    }

    // Sorting (default: newest first)
    let sortOption = { createdAt: -1 };
    if (
      sort === "date" ||
      sort === "-date" ||
      sort === "createdAt" ||
      sort === "-createdAt"
    ) {
      const descending =
        sort.startsWith("-") || String(order).toLowerCase() === "desc";
      sortOption = { createdAt: descending ? -1 : 1 };
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    const [tasks, total] = await Promise.all([
      Task.find(filter).sort(sortOption).skip(skip).limit(limitNum),
      Task.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(total / limitNum) || 1;

    res.status(200).json({
      success: true,
      count: tasks.length,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages,
        hasNextPage: pageNum < totalPages,
        hasPrevPage: pageNum > 1
      },
      data: tasks
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/tasks/:id
const getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError(400, "Invalid task ID format."));
    }

    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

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

// POST /api/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, subject, priority, status, dueDate } = req.body;

    const newTask = await Task.create({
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
    if (err.name === "ValidationError") {
      err.statusCode = 400;
    }
    next(err);
  }
};

// PUT /api/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError(400, "Invalid task ID format."));
    }

    const { title, subject, priority, status, dueDate } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title.trim();
    if (subject !== undefined) updates.subject = subject.trim();
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    const updated = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return next(
        createHttpError(404, `Task with ID "${req.params.id}" not found.`)
      );
    }

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: updated
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      err.statusCode = 400;
    }
    next(err);
  }
};

// DELETE /api/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError(400, "Invalid task ID format."));
    }

    const deleted = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!deleted) {
      return next(
        createHttpError(404, `Task with ID "${req.params.id}" not found.`)
      );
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
