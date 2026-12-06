import { apiClient } from "./api.js";

/**
 * Fetch all tasks (supports optional query filters like status or subject).
 */
export async function getTasks(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, value);
    }
  });

  const queryString = params.toString();
  const endpoint = queryString ? `/tasks?${queryString}` : "/tasks";
  return apiClient(endpoint, { method: "GET" });
}

/**
 * Create a new task on the server.
 */
export async function createTask(data) {
  if (!data || !data.title || !data.title.trim()) {
    throw new Error("Task title is required.");
  }

  return apiClient("/tasks", {
    method: "POST",
    body: {
      title: data.title.trim(),
      subject: data.subject ? data.subject.trim() : "General",
      priority: data.priority || "medium",
      status: data.status || "pending",
      dueDate: data.dueDate || null
    }
  });
}

/**
 * Update an existing task by ID.
 */
export async function updateTask(id, data) {
  if (!id) {
    throw new Error("Task ID is required to update a task.");
  }

  return apiClient(`/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: data
  });
}

/**
 * Delete a task by ID.
 */
export async function deleteTask(id) {
  if (!id) {
    throw new Error("Task ID is required to delete a task.");
  }

  return apiClient(`/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
}