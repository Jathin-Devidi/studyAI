const mongoose = require("mongoose");
const Subject = require("../models/Subject");

const createHttpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

// GET /api/subjects
const getAllSubjects = async (req, res, next) => {
  try {
    const subjects = await Subject.find({ userId: req.user.id }).sort({ name: 1 });
    res.status(200).json({
      success: true,
      count: subjects.length,
      data: subjects
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/subjects/:id
const getSubjectById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError(400, "Invalid subject ID format."));
    }

    const subject = await Subject.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!subject) {
      return next(createHttpError(404, `Subject with ID "${req.params.id}" not found.`));
    }

    res.status(200).json({
      success: true,
      data: subject
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/subjects
const createSubject = async (req, res, next) => {
  try {
    const { name, description, color } = req.body || {};

    if (!name || typeof name !== "string" || !name.trim()) {
      return next(createHttpError(400, "Subject name is required."));
    }

    const subject = await Subject.create({
      name: name.trim(),
      description: description ? String(description).trim() : "",
      color: color ? String(color).trim() : "#f97316",
      userId: req.user.id
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subject
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(createHttpError(409, "You already have a subject with this name."));
    }
    if (err.name === "ValidationError") {
      err.statusCode = 400;
    }
    next(err);
  }
};

// PUT /api/subjects/:id
const updateSubject = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError(400, "Invalid subject ID format."));
    }

    const { name, description, color } = req.body || {};
    const updates = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (description !== undefined) updates.description = String(description).trim();
    if (color !== undefined) updates.color = String(color).trim();

    const updated = await Subject.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!updated) {
      return next(createHttpError(404, `Subject with ID "${req.params.id}" not found.`));
    }

    res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      data: updated
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(createHttpError(409, "Another subject with this name already exists."));
    }
    if (err.name === "ValidationError") {
      err.statusCode = 400;
    }
    next(err);
  }
};

// DELETE /api/subjects/:id
const deleteSubject = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(createHttpError(400, "Invalid subject ID format."));
    }

    const deleted = await Subject.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!deleted) {
      return next(createHttpError(404, `Subject with ID "${req.params.id}" not found.`));
    }

    res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
      data: deleted
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllSubjects,
  getSubjectById,
  createSubject,
  updateSubject,
  deleteSubject
};
