const {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger
} = require("./taskUtils.js");

// Sample tasks
const tasks = [
  { id: "task-001", title: "Complete JS module", subject: "JavaScript", status: "pending", priority: "high", dueDate: "2026-12-10" },
  { id: "task-002", title: "Build React UI", subject: "React", status: "pending", priority: "medium", dueDate: "2026-12-05" },
  { id: "task-003", title: "Setup Express API", subject: "Node.js", status: "completed", priority: "medium", dueDate: "2026-12-01" }
];

// Testing createTaskIdGenerator
console.log("--- ID Generator ---");
const generateId = createTaskIdGenerator();
console.log(generateId()); // "task-001"
console.log(generateId()); // "task-002"

// Testing filterTasks
console.log("\n--- Filter High Priority Tasks ---");
console.log(filterTasks(tasks, (t) => t.priority === "high"));

// Testing sortTasks
console.log("\n--- Sort Tasks by Due Date (asc) ---");
console.log(sortTasks(tasks, "dueDate", "asc"));

// Testing taskStats
console.log("\n--- Task Stats ---");
console.log(taskStats(tasks));

// Test formatTaskForDisplay
console.log("\n--- Formatted Task ---");
console.log(formatTaskForDisplay(tasks[0]));

// Testing createTaskLogger
console.log("\n--- Task Logger ---");
const logger = createTaskLogger();
logger.log("added", tasks[0]);
logger.log("updated", tasks[1]);
console.log(logger.getHistory());

// Testing Error Handling
console.log("\n--- Error Handling ---");
try {
  filterTasks("invalid", (t) => true);
} catch (error) {
  console.log("Error caught:", error.message);
}