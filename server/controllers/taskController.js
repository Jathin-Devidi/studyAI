const mongoose = require("mongoose");
const Task = require("../models/Task");

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// GET /api/tasks?status=&priority=&subject=&search=&startDate=&endDate=&dateField=dueDate&sort=-date&page=1&limit=10
const getAllTasks = async (req, res, next) => {
  try {
    const {
      status,
      priority,
      subject,
      search,
      q,
      startDate,
      endDate,
      dateField = "createdAt",
      sort,
      order,
      page = 1,
      limit = 10
    } = req.query;

    const filter = { userId: req.user.id };

    if (status) {
      filter.status = String(status).toLowerCase();
    }

    if (priority) {
      filter.priority = String(priority).toLowerCase();
    }

    // Filter by Subject ObjectId
    if (subject && mongoose.Types.ObjectId.isValid(subject)) {
      filter.subject = subject;
    }

    // Text search on title
    const searchQuery = search || q;
    if (searchQuery && String(searchQuery).trim()) {
      filter.title = { $regex: String(searchQuery).trim(), $options: "i" };
    }

    // Date range filtering (supports createdAt or dueDate)
    const targetDateField = dateField === "dueDate" ? "dueDate" : "createdAt";
    if (startDate || endDate) {
      filter[targetDateField] = {};
      if (startDate && !Number.isNaN(Date.parse(startDate))) {
        filter[targetDateField].$gte = new Date(startDate);
      }
      if (endDate && !Number.isNaN(Date.parse(endDate))) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter[targetDateField].$lte = end;
      }
      if (Object.keys(filter[targetDateField]).length === 0) {
        delete filter[targetDateField];
      }
    }

    // Sorting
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
      Task.find(filter)
        .populate("subject", "name description color")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum),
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
    }).populate("subject", "name description color");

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

    const taskData = {
      title: title.trim(),
      priority: priority || "medium",
      status: status || "pending",
      dueDate: dueDate || null,
      userId: req.user.id
    };

    if (subject && mongoose.Types.ObjectId.isValid(subject)) {
      taskData.subject = subject;
    }

    const newTask = await Task.create(taskData);
    await newTask.populate("subject", "name description color");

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
    if (subject !== undefined) {
      updates.subject =
        subject && mongoose.Types.ObjectId.isValid(subject) ? subject : null;
    }
    if (priority !== undefined) updates.priority = priority;
    if (status !== undefined) updates.status = status;
    if (dueDate !== undefined) updates.dueDate = dueDate;

    const updated = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updates,
      { new: true, runValidators: true }
    ).populate("subject", "name description color");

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
