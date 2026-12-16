const express = require("express");
const router = express.Router();
const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask
} = require("../controllers/taskController");
const {
  validateCreateTask,
  validateUpdateTask
} = require("../middleware/validateTask");
const { protect } = require("../middleware/auth");

// Require valid JWT authentication for all task routes
router.use(protect);

router.get("/", getAllTasks);
router.get("/:id", getTaskById);
router.post("/", validateCreateTask, createTask);
router.put("/:id", validateUpdateTask, updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
