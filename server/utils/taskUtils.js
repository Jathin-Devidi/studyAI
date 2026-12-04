// Filter tasks using a custom callback function (Higher-Order Function)
const filterTasks = (tasks, criteria = (task) => true) => {
  if (!Array.isArray(tasks)) {
    throw new Error("Tasks must be an array");
  }
  if (typeof(criteria) !== "function") {
    throw new Error("Criteria must be a function");
  }

  return tasks.filter(criteria);
};

// Sort tasks by key (priority, dueDate, title) in 'asc' or 'desc' order
const sortTasks = (tasks, key = "dueDate", order = "asc") => {
  if (!Array.isArray(tasks)) {
    throw new Error("Tasks must be an array");
  }
  if (order !== "asc" && order !== "desc") {
    throw new Error("Order must be 'asc' or 'desc'");
  }

  // Priority weight mapping
  const priorityOrder = { low: 1, medium: 2, high: 3 };

  // Copy array to keep function pure (does not modify original array)
  const sortedTasks = [...tasks];

  return sortedTasks.sort((a, b) => {
    if (a[key] === undefined || b[key] === undefined) {
      throw new Error(`Invalid sort key: ${key}`);
    }

    let comparison = 0;

    if (key === "priority") {
      comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
    } else if (key === "dueDate") {
      comparison = new Date(a.dueDate) - new Date(b.dueDate);
    } else {
      if (a[key] > b[key]) comparison = 1;
      if (a[key] < b[key]) comparison = -1;
    }

    return order === "asc" ? comparison : -comparison;
  });
};

// Closure: Generate sequential IDs ("task-001", "task-002", etc...)
const createTaskIdGenerator = (start = 0) => {
  if (typeof start !== "number" || start < 0) {
    throw new Error("Start value must be a non-negative number");
  }

  let count = start; // Private variable inside closure

  return () => {
    count += 1;

    // Format number to 3 digits using simple conditionals
    let formattedCount = `${count}`;
    if (count < 10) {
      formattedCount = `00${count}`;
    } else if (count < 100) {
      formattedCount = `0${count}`;
    }

    return `task-${formattedCount}`;
  };
};

// Calculate task counts by status and priority
const taskStats = (tasks = []) => {
  if (!Array.isArray(tasks)) {
    throw new Error("Tasks must be an array");
  }

  const byStatus = {};
  const byPriority = {};

  tasks.forEach((task) => {
    if (task.status) {
      byStatus[task.status] = (byStatus[task.status] || 0) + 1;
    }
    if (task.priority) {
      byPriority[task.priority] = (byPriority[task.priority] || 0) + 1;
    }
  });

  return { byStatus, byPriority };
};

// Format a task object into a clean console string
const formatTaskForDisplay = (task) => {
  if (!task || typeof task !== "object") {
    throw new Error("A valid task object is required");
  }

  return `[${task.id}] ${task.title} (${task.subject}) | Priority: ${task.priority} | Status: ${task.status} | Due: ${task.dueDate}`;
};

// Closure to maintain timestamped task operation history
const createTaskLogger = () => {
  const history = [];

  return {
    log: (action, task) => {
      if (action !== "added" && action !== "deleted" && action !== "updated") {
        throw new Error("Action must be 'added', 'deleted', or 'updated'");
      }
      if (!task || typeof task !== "object") {
        throw new Error("A valid task object is required");
      }

      const entry = {
        action: action,
        taskId: task.id,
        title: task.title,
        timestamp: new Date().toISOString()
      };

      history.push(entry);
      return entry;
    },
    getHistory: () => {
      return [...history];
    }
  };
};

module.exports = {
  filterTasks,
  sortTasks,
  createTaskIdGenerator,
  taskStats,
  formatTaskForDisplay,
  createTaskLogger
};