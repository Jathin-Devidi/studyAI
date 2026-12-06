const { student, tasks } = require("../data/sampleData");
const { createDatabase } = require("../data/database");
const {
  formatTaskResponse,
  formatTaskListResponse,
  formatStudentResponse
} = require("../utils/transforms");

// Initialize database with normalized task IDs ("task-001", "task-002", ...)
const normalizedSampleData = {
  students: [student],
  tasks: (tasks || []).map((task, index) => ({
    ...task,
    id:
      typeof task.id === "string"
        ? task.id
        : `task-${String(index + 1).padStart(3, "0")}`
  }))
};

const db = createDatabase(normalizedSampleData);

const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_STATUSES = ["pending", "in-progress", "completed"];

// Generates a random delay between 200ms and 500ms
const getRandomDelay = (min = 200, max = 500) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// Wraps a synchronous operation in a Promise with a simulated async delay
const simulateAsyncOperation = (operation, delayMs = getRandomDelay()) =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const result = operation();
        resolve(result);
      } catch (error) {
        reject(error);
      }
    }, delayMs);
  });

// Races a promise against a timeout using Promise.race
const fetchWithTimeout = async (promise, ms = 1000) => {
  if (!promise || typeof promise.then !== "function") {
    throw new Error("A valid Promise must be provided to fetchWithTimeout.");
  }
  if (typeof ms !== "number" || ms <= 0) {
    throw new Error("Timeout duration must be a positive number in milliseconds.");
  }

  let timeoutId;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(`Operation timed out after ${ms}ms`));
    }, ms);
  });

  try {
    const result = await Promise.race([promise, timeoutPromise]);
    return result;
  } finally {
    clearTimeout(timeoutId);
  }
};

// Get a single task by ID or throw "Task not found"
const getTaskById = async (id) => {
  // Validate input before async work
  if (!id || (typeof id !== "string" && typeof id !== "number")) {
    throw new Error("Invalid task ID: ID must be a non-empty string or number.");
  }

  try {
    const task = await simulateAsyncOperation(() => db.getTask(String(id).trim()));

    if (!task) {
      throw new Error("Task not found");
    }

    return formatTaskResponse(task);
  } catch (error) {
    throw error;
  }
};

// Validate input, create a new task asynchronously, and return it
const createTask = async (taskData) => {
  // Validate all inputs before starting async work
  if (!taskData || typeof taskData !== "object" || Array.isArray(taskData)) {
    throw new Error("Invalid task data: Expected a task configuration object.");
  }

  const { title, subject, status, priority, dueDate } = taskData;

  if (!title || typeof title !== "string" || title.trim().length === 0) {
    throw new Error("Validation error: Task title is required and must be a non-empty string.");
  }

  if (subject !== undefined && (typeof subject !== "string" || subject.trim().length === 0)) {
    throw new Error("Validation error: Subject must be a non-empty string.");
  }

  if (priority !== undefined && !VALID_PRIORITIES.includes(priority)) {
    throw new Error(
      `Validation error: Priority must be one of: ${VALID_PRIORITIES.join(", ")}.`
    );
  }

  if (status !== undefined && !VALID_STATUSES.includes(status)) {
    throw new Error(
      `Validation error: Status must be one of: ${VALID_STATUSES.join(", ")}.`
    );
  }

  if (dueDate !== undefined && dueDate !== null && Number.isNaN(Date.parse(dueDate))) {
    throw new Error("Validation error: Due date must be a valid date string.");
  }

  try {
    const createdTask = await simulateAsyncOperation(() =>
      db.addTask({
        title: title.trim(),
        subject: subject ? subject.trim() : "General",
        status: status || "pending",
        priority: priority || "medium",
        dueDate: dueDate || null
      })
    );

    return formatTaskResponse(createdTask);
  } catch (error) {
    throw error;
  }
};

// Fetch student, tasks, and stats in parallel using Promise.all (~500ms total)
const getDashboardData = async (studentId) => {
  // Validate input before async work
  if (studentId === undefined || studentId === null || String(studentId).trim() === "") {
    throw new Error("Validation error: Student ID is required.");
  }

  const normalizedStudentId = Number(studentId);
  if (Number.isNaN(normalizedStudentId)) {
    throw new Error("Validation error: Student ID must be a valid number.");
  }

  try {
    const startTime = Date.now();

    // Run all 3 async operations concurrently (~400-500ms max instead of ~1200-1500ms)
    const [foundStudent, allTasks, stats] = await Promise.all([
      simulateAsyncOperation(() => {
        const students = db.getStudents();
        const match = students.find((s) => s.id === normalizedStudentId);
        if (!match) {
          throw new Error(`Student with ID ${studentId} not found.`);
        }
        return match;
      }, 450),
      simulateAsyncOperation(() => db.getAllTasks(), 480),
      simulateAsyncOperation(() => db.getStats(), 420)
    ]);

    const executionTimeMs = Date.now() - startTime;

    return {
      student: formatStudentResponse(foundStudent, allTasks),
      tasks: formatTaskListResponse(allTasks),
      stats,
      meta: {
        executionTimeMs
      }
    };
  } catch (error) {
    throw error;
  }
};

// Optional helper to update or delete tasks asynchronously if needed later
const getAllTasksAsync = async (filters = {}) => {
  try {
    const results = await simulateAsyncOperation(() => db.getAllTasks(filters));
    return formatTaskListResponse(results);
  } catch (error) {
    throw error;
  }
};

// Runs only when executing `node server/services/taskService.js` directly
if (require.main === module) {
  (async () => {
    try {
      const created = await createTask({
        title: "Master Async/Await",
        subject: "JavaScript",
        priority: "high"
      });
      console.log("Created:", created);

      const fetched = await getTaskById(created.id);
      console.log("Fetched:", fetched);

      const dashboard = await getDashboardData(1);
      console.log("Dashboard:", dashboard);

      // Test error handling
      await getTaskById("task-999");
    } catch (error) {
      console.log("Expected error:", error.message);
    }
  })();
}

module.exports = {
  getTaskById,
  createTask,
  getDashboardData,
  getAllTasksAsync,
  fetchWithTimeout
};