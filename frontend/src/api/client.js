/**
 * Thin fetch wrapper for the Sadhana API.
 * All dates are passed as "YYYY-MM-DD" strings.
 */
const BASE = `${import.meta.env.VITE_API_BASE_URL}/api`

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  getDay: (date) => request(`/days/${date}`),
  updateDayNotes: (date, notes) =>
    request(`/days/${date}/notes`, { method: "PUT", body: JSON.stringify({ notes }) }),
  getMonthSummary: (year, month) => request(`/days/summary/${year}/${month}`),
  submitOffering: (date, payload) =>
    request(`/days/${date}/offering`, { method: "POST", body: JSON.stringify(payload) }),
  offerAll: (date, offered = true) =>
    request(`/days/${date}/offer-all?offered=${offered}`, { method: "POST" }),

  createActivity: (date, activity) =>
    request(`/activities/${date}`, { method: "POST", body: JSON.stringify(activity) }),
  updateActivity: (id, patch) =>
    request(`/activities/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  deleteActivity: (id) => request(`/activities/${id}`, { method: "DELETE" }),
};
