import { apiRequest, getStoredToken, setStoredToken } from "./api";

export async function registerUser({ name, email, password }) {
  const res = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password })
  });
  if (res.token) setStoredToken(res.token);
  return res;
}

export async function loginUser({ email, password }) {
  const res = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
  if (res.token) setStoredToken(res.token);
  return res;
}

export async function getCurrentUser() {
  if (!getStoredToken()) return null;
  const res = await apiRequest("/auth/me", { method: "GET" });
  return res.user;
}

export function logoutUser() {
  setStoredToken(null);
}
