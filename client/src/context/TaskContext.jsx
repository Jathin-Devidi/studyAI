import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useFetch } from "../hooks/useFetch";
import * as taskService from "../services/taskService";

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [simulateError, setSimulateError] = useState(false);

  const fetchTasksFn = useCallback(
    () => taskService.getTasks({ simulateError }),
    [simulateError]
  );

  const {
    data: fetchedTasks,
    setData: setTasks,
    loading,
    error,
    refetch
  } = useFetch(fetchTasksFn, [fetchTasksFn]);

  const tasks = fetchedTasks || [];

  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim().toLowerCase());
    }, 300);
    return () => clearTimeout(timerId);
  }, [searchTerm]);

  const addTask = useCallback(
    async ({ title, subject, priority }) => {
      const created = await taskService.createTask({ title, subject, priority });
      setTasks((prev) => [created, ...(prev || [])]);
      return created;
    },
    [setTasks]
  );

  const updateTask = useCallback(
    async (updatedTask) => {
      const saved = await taskService.updateTask(updatedTask.id, updatedTask);
      setTasks((prev) =>
        (prev || []).map((task) => (task.id === saved.id ? saved : task))
      );
      return saved;
    },
    [setTasks]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      await taskService.deleteTask(taskId);
      setTasks((prev) => (prev || []).filter((task) => task.id !== taskId));
    },
    [setTasks]
  );

  const getTaskById = useCallback(
    (taskId) => tasks.find((task) => task.id === taskId),
    [tasks]
  );

  const retryFetch = useCallback(() => {
    setSimulateError(false);
    refetch();
  }, [refetch]);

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
    loading,
    error,
    simulateError,
    setSimulateError,
    retryFetch,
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
