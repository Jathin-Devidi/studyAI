// Define the student object
const student = {
  id: 1,
  name: "Alice",
  email: "alice@example.com",
  enrolledSubjects: ["JavaScript", "React", "Node.js"],
  createdAt: new Date("2026-12-03")
};

// Define the tasks array
const tasks = [
  {
    id: 101,
    title: "Complete JavaScript ES6 module",
    subject: "JavaScript",
    status: "completed",
    priority: "high",
    dueDate: "2026-12-11"
  },
  {
    id: 102,
    title: "Build React component tree",
    subject: "React",
    status: "completed",
    priority: "high",
    dueDate: "2026-12-10"
  },
  {
    id: 103,
    title: "Set up Express server",
    subject: "Node.js",
    status: "in-progress",
    priority: "medium",
    dueDate: "2026-12-20"
  },
  {
    id: 104,
    title: "Practice array filter and map methods",
    subject: "JavaScript",
    status: "pending",
    priority: "low",
    dueDate: "2026-12-15"
  },
  {
    id: 105,
    title: "Create REST API endpoints",
    subject: "Node.js",
    status: "pending",
    priority: "high",
    dueDate: "2026-12-02"
  }
];

// Filter and return tasks matching a specific status
const getTasksByStatus = (tasks, status) => {
  return tasks.filter((task) => task.status === status);
};

// Generate a formatted summary string for a student and their tasks
const getStudentSummary = (student, tasks) => {
  const totalTasks = tasks.length;
  const pendingCount = getTasksByStatus(tasks, "pending").length;
  const completedCount = getTasksByStatus(tasks, "completed").length;
  const inProgressCount = getTasksByStatus(tasks, "in-progress").length;

  const subjectsList = student.enrolledSubjects.join(", ");

  return `Student: ${student.name} (${student.email})
Enrolled in: ${subjectsList}
Total Tasks: ${totalTasks} | Pending: ${pendingCount} | Completed: ${completedCount} | In-Progress: ${inProgressCount}`;
};

// Return tasks with a dueDate earlier than today
const getOverdueTasks = (tasks) => {
  const today = new Date();

  return tasks.filter((task) => {
    const taskDueDate = new Date(task.dueDate);
    return taskDueDate < today && task.status !== "completed";
  });
};

console.log("--- Student Summary ---");
console.log(getStudentSummary(student, tasks));

console.log("\n--- Pending Tasks ---");
console.log(getTasksByStatus(tasks, "pending"));

console.log("\n--- Completed Tasks ---");
console.log(getTasksByStatus(tasks, "completed"));

console.log("\n--- In-Progress Tasks ---");
console.log(getTasksByStatus(tasks, "in-progress"));

console.log("\n--- Overdue Tasks ---");
console.log(getOverdueTasks(tasks));

module.exports = { student, tasks };

