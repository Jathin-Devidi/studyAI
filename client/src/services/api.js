const DEFAULT_BASE_URL = "http://localhost:5000/api";

/**
 * Reusable Fetch wrapper for StudyAI API requests.
 * Handles auth tokens, JSON parsing, and structured error reporting.
 */
export async function apiClient(endpoint, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    baseUrl = DEFAULT_BASE_URL,
    ...customOptions
  } = options;

  const token =
    typeof window !== "undefined" ? window.localStorage.getItem("studyai_token") : null;

  const config = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers
    },
    ...customOptions
  };

  if (body !== undefined && body !== null && method !== "GET" && method !== "HEAD") {
    config.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(`${baseUrl}${endpoint}`, config);

    // Handle 204 No Content responses cleanly
    if (response.status === 204) {
      return null;
    }

    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const responseData = isJson ? await response.json() : await response.text();

    if (!response.ok) {
      const errorMessage =
        (isJson && (responseData.message || responseData.error)) ||
        `Request failed with status ${response.status} (${response.statusText})`;

      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = responseData;
      throw error;
    }

    return responseData;
  } catch (error) {
    // Normalize network errors vs. HTTP errors
    if (error.name === "TypeError") {
      throw new Error("Network error: Unable to reach the StudyAI server.");
    }
    throw error;
  }
}

export default apiClient;