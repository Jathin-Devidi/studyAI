const STORAGE_KEY = "studyai_tasks_v1";

const INITIAL_MOCK_TASKS = [
  {
    id: "task-001",
    title: "Initialize React app with Vite",
    subject: "React",
    priority: "high",
    status: "completed"
  },
  {
    id: "task-002",
    title: "Connect Dashboard to mock taskService with useFetch hook",
    subject: "React",
    priority: "high",
    status: "in-progress"
  },
  {
    id: "task-003",
    title: "Review REST API design and Express routing",
    subject: "Node.js",
    priority: "medium",
    status: "pending"
  }
];

const delay = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

function readStoredTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_TASKS));
      return [...INITIAL_MOCK_TASKS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [...INITIAL_MOCK_TASKS];
  }
}

function writeStoredTasks(tasks) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export async function getTasks(options = {}) {
  await delay(400);

  if (options.simulateError) {
    throw new Error("Simulated API failure: Could not fetch tasks from server.");
  }

  return readStoredTasks();
}

export async function getTaskById(id) {
  await delay(250);
  const tasks = readStoredTasks();
  const found = tasks.find((t) => t.id === id);
  if (!found) {
    throw new Error(`Task with ID "${id}" was not found.`);
  }
  return found;
}

export async function createTask(data) {
  await delay(250);
  if (!data || !data.title || !data.title.trim()) {
    throw new Error("Task title is required.");
  }

  const tasks = readStoredTasks();
  const newTask = {
    id: `task-${Date.now()}`,
    title: data.title.trim(),
    subject: data.subject ? data.subject.trim() : "General",
    priority: data.priority || "medium",
    status: data.status || "pending"
  };

  const updated = [newTask, ...tasks];
  writeStoredTasks(updated);
  return newTask;
}

export async function updateTask(id, updates) {
  await delay(200);
  const tasks = readStoredTasks();
  let updatedTask = null;

  const nextTasks = tasks.map((task) => {
    if (task.id === id) {
      updatedTask = { ...task, ...updates, id };
      return updatedTask;
    }
    return task;
  });

  if (!updatedTask) {
    throw new Error(`Task with ID "${id}" not found.`);
  }

  writeStoredTasks(nextTasks);
  return updatedTask;
}

export async function deleteTask(id) {
  await delay(200);
  const tasks = readStoredTasks();
  const nextTasks = tasks.filter((task) => task.id !== id);
  writeStoredTasks(nextTasks);
  return { deletedId: id };
}
