const USER_STORAGE_KEY = "studyai_user_v1";
const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export function getCurrentUser() {
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function loginUser({ email, password }) {
  await delay(300);
  if (!email || !email.trim()) {
    throw new Error("Email is required.");
  }
  if (!password || password.length < 4) {
    throw new Error("Password must be at least 4 characters.");
  }

  const cleanEmail = email.trim().toLowerCase();
  const namePart = cleanEmail.split("@")[0];
  const user = {
    id: "student-001",
    name: namePart.charAt(0).toUpperCase() + namePart.slice(1),
    email: cleanEmail
  };

  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return user;
}

export async function registerUser({ name, email, password }) {
  await delay(300);
  if (!name || !name.trim()) {
    throw new Error("Full name is required.");
  }
  if (!email || !email.trim()) {
    throw new Error("Email is required.");
  }
  if (!password || password.length < 4) {
    throw new Error("Password must be at least 4 characters.");
  }

  const user = {
    id: `student-${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase()
  };

  window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  return user;
}

export async function logoutUser() {
  await delay(100);
  window.localStorage.removeItem(USER_STORAGE_KEY);
}
