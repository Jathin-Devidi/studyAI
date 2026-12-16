const { createTaskIdGenerator } = require("../utils/taskUtils");

const PRIORITY_WEIGHT = {
  low: 1,
  medium: 2,
  high: 3
};

// In-memory data store using closures
const createDatabase = (initialData = {}) => {
  // Freeze initial input objects to prevent accidental mutation
  const frozenTasks = Object.freeze(
    (initialData?.tasks || []).map((task) => Object.freeze({ ...task }))
  );
  const frozenStudents = Object.freeze(
    (initialData?.students || []).map((student) => Object.freeze({ ...student }))
  );

  // Internal state cloned from frozen data
  let tasks = frozenTasks.map((task) => ({ ...task }));
  let students = frozenStudents.map((student) => ({ ...student }));

  // Sequential task ID generator ("task-001", "task-002", ...)
  const generateTaskId = createTaskIdGenerator(tasks.length);

  // Add a new task immutably
  const addTask = ({
    title,
    subject = "General",
    status = "pending",
    priority = "medium",
    dueDate = null
  } = {}) => {
    if (!title) {
      throw new Error("Task title is required.");
    }

    const newTask = {
      id: generateTaskId(),
      title,
      subject,
      status,
      priority,
      dueDate,
      createdAt: new Date().toISOString()
    };

    tasks = [...tasks, newTask];
    return { ...newTask };
  };

  // Get a task by ID without exposing internal reference
  const getTask = (id) => {
    const found = tasks.find((task) => task?.id === id);
    return found ? { ...found } : null;
  };

  // Immutably update a task by ID using spread operator
  const updateTask = (id, updates = {}) => {
    const existingTask = tasks.find((task) => task?.id === id);
    if (!existingTask) {
      return null;
    }

    // Prevent overwriting the task ID
    const { id: _ignoredId, ...safeUpdates } = updates;
    const updatedTask = {
      ...existingTask,
      ...safeUpdates,
      updatedAt: new Date().toISOString()
    };

    tasks = tasks.map((task) => (task?.id === id ? updatedTask : task));
    return { ...updatedTask };
  };

  // Immutably remove a task by ID
  const deleteTask = (id) => {
    const existingTask = tasks.find((task) => task?.id === id);
    if (!existingTask) {
      return null;
    }

    tasks = tasks.filter((task) => task?.id !== id);
    return { ...existingTask };
  };

  // Query with optional filter, sort, and limit parameters
  const getAllTasks = ({
    status,
    priority,
    subject,
    sortBy,
    order = "asc",
    limit
  } = {}) => {
    let result = tasks
      .filter((task) => (status ? task?.status === status : true))
      .filter((task) => (priority ? task?.priority === priority : true))
      .filter((task) =>
        subject ? task?.subject?.toLowerCase() === subject.toLowerCase() : true
      )
      .map((task) => ({ ...task }));

    if (sortBy) {
      const direction = order === "desc" ? -1 : 1;
      result = [...result].sort((a, b) => {
        if (sortBy === "priority") {
          const weightA = PRIORITY_WEIGHT[a?.priority] || 0;
          const weightB = PRIORITY_WEIGHT[b?.priority] || 0;
          return (weightA - weightB) * direction;
        }
        if (sortBy === "dueDate") {
          return (new Date(a?.dueDate) - new Date(b?.dueDate)) * direction;
        }
        const valA = a?.[sortBy] ?? "";
        const valB = b?.[sortBy] ?? "";
        return (valA > valB ? 1 : valA < valB ? -1 : 0) * direction;
      });
    }

    if (typeof limit === "number" && limit > 0) {
      result = result.slice(0, limit);
    }

    return result;
  };

  // Aggregate statistics using reduce
  const getStats = () => {
    const summary = tasks.reduce(
      (acc, task) => {
        const status = task?.status || "unknown";
        const priority = task?.priority || "unknown";
        const subject = task?.subject || "General";

        acc.totalTasks += 1;
        acc.tasksPerStatus[status] = (acc.tasksPerStatus[status] || 0) + 1;
        acc.tasksPerPriority[priority] = (acc.tasksPerPriority[priority] || 0) + 1;
        acc.subjectCounts[subject] = (acc.subjectCounts[subject] || 0) + 1;

        if (status === "completed") {
          acc.completedCount += 1;
        }

        return acc;
      },
      {
        totalTasks: 0,
        completedCount: 0,
        tasksPerStatus: {},
        tasksPerPriority: {},
        subjectCounts: {}
      }
    );

    const averageCompletionRate =
      summary.totalTasks > 0
        ? Number(((summary.completedCount / summary.totalTasks) * 100).toFixed(2))
        : 0;

    const mostActiveSubject = Object.entries(summary.subjectCounts).reduce(
      (top, [subject, count]) => (count > top.count ? { subject, count } : top),
      { subject: null, count: 0 }
    ).subject;

    return {
      totalTasks: summary.totalTasks,
      tasksPerStatus: summary.tasksPerStatus,
      tasksPerPriority: summary.tasksPerPriority,
      averageCompletionRate: `${averageCompletionRate}%`,
      mostActiveSubject
    };
  };

  // Helper to read students immutably
  const getStudents = () => students.map((student) => ({ ...student }));

  return {
    addTask,
    getTask,
    updateTask,
    deleteTask,
    getAllTasks,
    getStats,
    getStudents
  };
};

module.exports = { createDatabase };

