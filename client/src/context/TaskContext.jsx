import { createContext, useContext, useState, useEffect } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

const TaskContext = createContext(null);

const DEFAULT_TASKS = [
  {
    id: "task-001",
    title: "Initialize React app with Vite",
    subject: "React",
    priority: "high",
    status: "completed"
  },
  {
    id: "task-002",
    title: "Implement React Router, AuthContext, and ProtectedRoute",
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

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useLocalStorage("studyai_tasks_v1", DEFAULT_TASKS);
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim().toLowerCase());
    }, 300);
    return () => clearTimeout(timerId);
  }, [searchTerm]);

  const addTask = ({ title, subject, priority }) => {
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      subject,
      priority: priority || "medium",
      status: "pending"
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  };

  const updateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const deleteTask = (taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  const getTaskById = (taskId) => tasks.find((task) => task.id === taskId);

  const statusCounts = {
    all: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = filter === "all" || task.status === filter;
    const matchesSearch =
      !debouncedSearch ||
      task.title.toLowerCase().includes(debouncedSearch) ||
      task.subject.toLowerCase().includes(debouncedSearch);
    return matchesStatus && matchesSearch;
  });

  const value = {
    tasks,
    filteredTasks,
    statusCounts,
    filter,
    setFilter,
    searchTerm,
    setSearchTerm,
    addTask,
    updateTask,
    deleteTask,
    getTaskById
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTasks must be used within a TaskProvider.");
  }
  return context;
}
