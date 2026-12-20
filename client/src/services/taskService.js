import { apiRequest } from "./api";

const normalizeTask = (task) => ({
  ...task,
  id: task._id || task.id,
  subject:
    task.subject && typeof task.subject === "object"
      ? task.subject.name
      : task.subject || "General"
});

export async function getTasks(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });
  const qs = query.toString();
  const res = await apiRequest(`/tasks${qs ? `?${qs}` : ""}`, { method: "GET" });
  return (res.data || []).map(normalizeTask);
}

export async function getTaskById(id) {
  const res = await apiRequest(`/tasks/${id}`, { method: "GET" });
  return normalizeTask(res.data);
}

export async function createTask(data) {
  const res = await apiRequest("/tasks", {
    method: "POST",
    body: JSON.stringify({
      title: data.title,
      priority: data.priority || "medium",
      status: data.status || "pending"
    })
  });
  return normalizeTask(res.data);
}

export async function updateTask(id, updates) {
  const res = await apiRequest(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      title: updates.title,
      priority: updates.priority,
      status: updates.status
    })
  });
  return normalizeTask(res.data);
}

export async function deleteTask(id) {
  return apiRequest(`/tasks/${id}`, { method: "DELETE" });
}
