// Format a single task for API responses
const formatTaskResponse = ({
  id,
  title,
  subject = "General",
  status = "pending",
  priority = "medium",
  dueDate = null,
  createdAt,
  updatedAt
} = {}) => ({
  id,
  title,
  subject,
  status,
  priority,
  dueDate,
  isCompleted: status === "completed",
  isOverdue: Boolean(dueDate && status !== "completed" && new Date(dueDate) < new Date()),
  timestamps: {
    createdAt: createdAt || null,
    updatedAt: updatedAt || null
  }
});

// Format an array of tasks wrapped in standard API metadata
const formatTaskListResponse = (tasks = [], { page = 1, limit = tasks.length } = {}) => {
  const formattedItems = tasks
    .filter((task) => Boolean(task?.id))
    .map((task) => formatTaskResponse(task));

  return {
    success: true,
    count: formattedItems.length,
    pagination: {
      page,
      limit
    },
    data: formattedItems
  };
};

// Format a student profile along with their associated tasks
const formatStudentResponse = (
  { id, name, email, enrolledSubjects = [], createdAt } = {},
  tasks = []
) => {
  const studentTasks = tasks.map((task) => formatTaskResponse(task));

  return {
    id,
    name,
    email,
    enrolledSubjects: [...enrolledSubjects],
    taskSummary: {
      total: studentTasks.length,
      completed: studentTasks.filter((t) => t?.isCompleted).length,
      pending: studentTasks.filter((t) => t?.status === "pending").length
    },
    tasks: studentTasks,
    createdAt: createdAt || null
  };
};

// Group tasks by subject for dashboard views
const groupTasksBySubject = (tasks = []) =>
  tasks.reduce((grouped, task) => {
    const subject = task?.subject || "General";
    const formatted = formatTaskResponse(task);

    return {
      ...grouped,
      [subject]: [...(grouped[subject] || []), formatted]
    };
  }, {});

module.exports = {
  formatTaskResponse,
  formatTaskListResponse,
  formatStudentResponse,
  groupTasksBySubject
};