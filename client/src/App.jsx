import { useState, useEffect } from "react";
import Header from "./components/Header";
import AddTaskForm from "./components/AddTaskForm";
import SearchBar from "./components/SearchBar";
import FilterTabs from "./components/FilterTabs";
import TaskList from "./components/TaskList";
import "./App.css";

const STORAGE_KEY = "studyai_tasks_v1";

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
    title: "Implement localStorage persistence and debounced search with useEffect",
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

export default function App() {
  // 1. Load tasks from localStorage on initial mount (with lazy initializer + mount sync)
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (error) {
      console.error("Failed to read tasks from localStorage:", error);
    }
    return DEFAULT_TASKS;
  });

  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // Explicitly ensure localStorage is read on initial mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setTasks(parsed);
        }
      }
    } catch (error) {
      console.error("Error loading tasks from localStorage on mount:", error);
    } finally {
      setHasLoadedStorage(true);
    }
  }, []);

  // 2. Persist tasks to localStorage on every change
  useEffect(() => {
    if (!hasLoadedStorage) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Failed to save tasks to localStorage:", error);
    }
  }, [tasks, hasLoadedStorage]);

  // 3. Debounced useEffect for real-time search filtering (300ms delay)
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim().toLowerCase());
    }, 300);

    return () => clearTimeout(timerId);
  }, [searchTerm]);

  // CRUD Handlers
  const handleAddTask = ({ title, subject, priority }) => {
    const newTask = {
      id: `task-${Date.now()}`,
      title,
      subject,
      priority,
      status: "pending"
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleUpdateTask = (updatedTask) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  // Counts for FilterTabs
  const statusCounts = {
    all: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length
  };

  // Filtered tasks based on status tab + debounced search term
  const visibleTasks = tasks.filter((task) => {
    const matchesStatus = activeFilter === "all" || task.status === activeFilter;
    const matchesSearch =
      !debouncedSearch ||
      task.title.toLowerCase().includes(debouncedSearch) ||
      task.subject.toLowerCase().includes(debouncedSearch);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="app-shell">
      <Header />
      <main className="main-container">
        <AddTaskForm onAddTask={handleAddTask} />

        <section className="task-list-section" aria-label="Manage Tasks">
          <div className="task-list-header">
            <h2>Your Study Tasks</h2>
            <span className="task-count">
              Showing {visibleTasks.length} of {tasks.length}
            </span>
          </div>

          <SearchBar searchTerm={searchTerm} onSearchChange={setSearchTerm} />
          <FilterTabs
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            counts={statusCounts}
          />

          <TaskList
            tasks={visibleTasks}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
          />
        </section>
      </main>
    </div>
  );
}
