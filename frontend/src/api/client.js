import { isFirebaseConfigured } from "../firebase.js";
import { firestoreService } from "./firestoreService.js";

/**
 * Sadhana API Client.
 * Direct Cloud Firestore integration when Firebase is configured,
 * with fallback to REST API backend if running against custom server.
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
  // Auth & Profile
  auth: {
    getMe: () => (isFirebaseConfigured ? firestoreService.getMe() : request("/auth/me")),
    sync: (payload) =>
      isFirebaseConfigured
        ? firestoreService.syncProfile(payload)
        : request("/auth/sync", { method: "POST", body: JSON.stringify(payload) }),
  },

  // Days
  getDay: (date) =>
    isFirebaseConfigured ? firestoreService.getDay(date) : request(`/days/${date}`),
  updateDayNotes: (date, notes) =>
    isFirebaseConfigured
      ? firestoreService.updateDayNotes(date, notes)
      : request(`/days/${date}/notes`, { method: "PUT", body: JSON.stringify({ notes }) }),
  getMonthSummary: (year, month) =>
    isFirebaseConfigured
      ? firestoreService.getMonthSummary(year, month)
      : request(`/days/summary/${year}/${month}`),
  submitOffering: (date, payload) =>
    isFirebaseConfigured
      ? firestoreService.submitOffering(date, payload)
      : request(`/days/${date}/offering`, { method: "POST", body: JSON.stringify(payload) }),
  offerAll: (date, offered = true) =>
    isFirebaseConfigured
      ? firestoreService.offerAll(date, offered)
      : request(`/days/${date}/offer-all?offered=${offered}`, { method: "POST" }),

  // Activities
  createActivity: (date, activity) =>
    isFirebaseConfigured
      ? firestoreService.createActivity(date, activity)
      : request(`/activities/${date}`, { method: "POST", body: JSON.stringify(activity) }),
  updateActivity: (id, patch, date) =>
    isFirebaseConfigured
      ? firestoreService.updateActivity(id, patch, date)
      : request(`/activities/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  deleteActivity: (id, date) =>
    isFirebaseConfigured
      ? firestoreService.deleteActivity(id, date)
      : request(`/activities/${id}`, { method: "DELETE" }),
};

