const { student, tasks } = require("./sampleData");
const { createDatabase } = require("./database");
const {
  formatTaskListResponse,
  formatStudentResponse,
  groupTasksBySubject
} = require("../utils/transforms");

// Normalize sampleData IDs to "task-001" format for testing
const initialSampleData = Object.freeze({
  students: [student],
  tasks: tasks.map((t, index) => ({
    ...t,
    id: `task-00${index + 1}`
  }))
});

const db = createDatabase(initialSampleData);

console.log("\n --- Add Task ---");
const created = db.addTask({
  title: "Learn Arrays",
  subject: "JavaScript",
  priority: "high"
});
console.log("Created Task:", created);

console.log("\n --- Query Pending Tasks Sorted by Priority ---");
const filteredTasks = db.getAllTasks({
  status: "pending",
  sortBy: "priority",
  order: "desc"
});
console.log(filteredTasks);

console.log("\n --- Update Task Immutably ---");
const beforeUpdate = db.getTask("task-001");
const afterUpdate = db.updateTask("task-001", { status: "completed" });
console.log("Original snapshot:", beforeUpdate?.status);
console.log("Updated task:", afterUpdate?.status);

console.log("\n --- Delete Task ---");
console.log("Deleted:", db.deleteTask("task-004")?.id);

console.log("\n --- Database Stats ---");
console.log(db.getStats());

console.log("\n --- API Transforms ---");
console.log(
  "Formatted List Response:",
  JSON.stringify(formatTaskListResponse(db.getAllTasks({ limit: 2 })), null, 2)
);
console.log(
  "Grouped by Subject:",
  Object.keys(groupTasksBySubject(db.getAllTasks()))
);
console.log(
  "Student Profile Summary:",
  formatStudentResponse(student, db.getAllTasks()).taskSummary
);