/**
 * Thin fetch wrapper for the Sadhana API with JWT Authentication.
 * All dates are passed as "YYYY-MM-DD" strings.
 */
const BASE = `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"}/api`;
const TOKEN_KEY = "sreekrishna_sadhana_token";

async function request(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let errorDetail = `API error ${res.status}`;
    try {
      const data = await res.json();
      if (data && data.detail) {
        if (typeof data.detail === "string") {
          errorDetail = data.detail;
        } else if (Array.isArray(data.detail)) {
          // Pydantic validation error array
          errorDetail = data.detail.map((err) => err.msg || JSON.stringify(err)).join(", ");
        } else {
          errorDetail = JSON.stringify(data.detail);
        }
      }
    } catch {
      const text = await res.text();
      if (text) errorDetail = text;
    }
    const err = new Error(errorDetail);
    err.status = res.status;
    throw err;
  }

  return res.status === 204 ? null : res.json();
}

export const api = {
  // Auth
  auth: {
    register: (payload) =>
      request("/auth/register", { method: "POST", body: JSON.stringify(payload) }),
    login: (payload) =>
      request("/auth/login", { method: "POST", body: JSON.stringify(payload) }),
    getMe: () =>
      request("/auth/me"),
  },

  // Days
  getDay: (date) => request(`/days/${date}`),
  updateDayNotes: (date, notes) =>
    request(`/days/${date}/notes`, { method: "PUT", body: JSON.stringify({ notes }) }),
  getMonthSummary: (year, month) => request(`/days/summary/${year}/${month}`),
  submitOffering: (date, payload) =>
    request(`/days/${date}/offering`, { method: "POST", body: JSON.stringify(payload) }),
  offerAll: (date, offered = true) =>
    request(`/days/${date}/offer-all?offered=${offered}`, { method: "POST" }),

  // Activities
  createActivity: (date, activity) =>
    request(`/activities/${date}`, { method: "POST", body: JSON.stringify(activity) }),
  updateActivity: (id, patch) =>
    request(`/activities/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  deleteActivity: (id) => request(`/activities/${id}`, { method: "DELETE" }),
};
