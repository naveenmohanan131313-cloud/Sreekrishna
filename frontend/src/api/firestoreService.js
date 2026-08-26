/**
 * Cloud Firestore Service for SreeKrishna Sadhana.
 * Stores and retrieves all devotee Sadhana records directly in Google Cloud Firestore,
 * ensuring permanent persistence, instant response times, and multi-device sync.
 */
import {
  doc,
  getDoc,
  setDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { updateProfile } from "firebase/auth";
import { auth, db } from "../firebase.js";

/**
 * Helper to get current authenticated user UID or throw.
 */
function getCurrentUid() {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Devotee is not currently signed in.");
  }
  return user.uid;
}

/**
 * Reference to a day document: users/{uid}/days/{date}
 */
function getDayRef(uid, date) {
  return doc(db, "users", uid, "days", date);
}

export const firestoreService = {
  // -------------------------------------------------------------
  // User Profile
  // -------------------------------------------------------------
  async getMe() {
    const user = auth.currentUser;
    if (!user) return null;
    return {
      id: user.uid,
      firebase_uid: user.uid,
      email: user.email,
      username: user.displayName || user.email?.split("@")[0] || "devotee",
      full_name: user.displayName || user.email?.split("@")[0] || "Devotee",
      is_active: true,
    };
  },

  async syncProfile(payload) {
    const user = auth.currentUser;
    if (!user) throw new Error("No authenticated devotee found.");
    const displayName = payload.full_name?.trim() || payload.username?.trim();
    if (displayName) {
      await updateProfile(user, { displayName });
    }
    return this.getMe();
  },

  // -------------------------------------------------------------
  // Day Operations
  // -------------------------------------------------------------
  async getDay(date) {
    const uid = getCurrentUid();
    const dayRef = getDayRef(uid, date);
    const snap = await getDoc(dayRef);

    if (snap.exists()) {
      const data = snap.data();
      return {
        id: snap.id,
        date,
        notes: data.notes || "",
        activities: data.activities || [],
        offering: data.offering || {
          reflection: "",
          gratitude: "",
          shortcomings: "",
          is_offered: false,
          offered_at: null,
        },
        created_at: data.created_at || new Date().toISOString(),
      };
    }

    // Default structure for a newly viewed day
    const defaultDay = {
      date,
      notes: "",
      activities: [],
      offering: {
        reflection: "",
        gratitude: "",
        shortcomings: "",
        is_offered: false,
        offered_at: null,
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Lazily save the day record to Firestore
    try {
      await setDoc(dayRef, defaultDay);
    } catch (err) {
      console.warn("Notice saving initial day document:", err);
    }

    return { id: date, ...defaultDay };
  },

  async updateDayNotes(date, notes) {
    const uid = getCurrentUid();
    const dayRef = getDayRef(uid, date);
    await setDoc(
      dayRef,
      {
        date,
        notes: notes || "",
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );
    return this.getDay(date);
  },

  async submitOffering(date, payload) {
    const uid = getCurrentUid();
    const dayRef = getDayRef(uid, date);
    const offering = {
      reflection: payload.reflection || "",
      gratitude: payload.gratitude || "",
      shortcomings: payload.shortcomings || "",
      is_offered: true,
      offered_at: new Date().toISOString(),
    };

    await setDoc(
      dayRef,
      {
        date,
        offering,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    return offering;
  },

  async offerAll(date, offered = true) {
    const day = await this.getDay(date);
    const updatedActivities = (day.activities || []).map((act) => ({
      ...act,
      offered,
    }));

    const uid = getCurrentUid();
    const dayRef = getDayRef(uid, date);
    await setDoc(
      dayRef,
      {
        activities: updatedActivities,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    return {
      ...day,
      activities: updatedActivities,
    };
  },

  // -------------------------------------------------------------
  // Activity Operations
  // -------------------------------------------------------------
  async createActivity(date, activityData) {
    const day = await this.getDay(date);
    const newActivity = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      title: activityData.title?.trim() || "Untitled Activity",
      category: activityData.category || "general",
      notes: activityData.notes || "",
      completed: Boolean(activityData.completed),
      offered: Boolean(activityData.offered),
      created_at: new Date().toISOString(),
    };

    const updatedActivities = [...(day.activities || []), newActivity];
    const uid = getCurrentUid();
    const dayRef = getDayRef(uid, date);

    await setDoc(
      dayRef,
      {
        activities: updatedActivities,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    return newActivity;
  },

  async updateActivity(id, patch, date) {
    const targetDate = date || new Date().toISOString().slice(0, 10);
    const day = await this.getDay(targetDate);

    let updatedActivity = null;
    const updatedActivities = (day.activities || []).map((act) => {
      if (act.id === id) {
        updatedActivity = { ...act, ...patch };
        return updatedActivity;
      }
      return act;
    });

    if (!updatedActivity) {
      console.warn(`Activity with ID ${id} not found in day ${targetDate}`);
      return null;
    }

    const uid = getCurrentUid();
    const dayRef = getDayRef(uid, targetDate);
    await setDoc(
      dayRef,
      {
        activities: updatedActivities,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    return updatedActivity;
  },

  async deleteActivity(id, date) {
    const targetDate = date || new Date().toISOString().slice(0, 10);
    const day = await this.getDay(targetDate);

    const updatedActivities = (day.activities || []).filter(
      (act) => act.id !== id
    );

    const uid = getCurrentUid();
    const dayRef = getDayRef(uid, targetDate);
    await setDoc(
      dayRef,
      {
        activities: updatedActivities,
        updated_at: new Date().toISOString(),
      },
      { merge: true }
    );

    return { ok: true };
  },

  // -------------------------------------------------------------
  // Calendar Month Summary
  // -------------------------------------------------------------
  async getMonthSummary(year, month) {
    const uid = getCurrentUid();
    const monthStr = String(month).padStart(2, "0");
    const startDate = `${year}-${monthStr}-01`;
    const endDate = `${year}-${monthStr}-31`;

    const daysCollection = collection(db, "users", uid, "days");
    // Lexicographical query on document IDs formatted as YYYY-MM-DD
    const q = query(
      daysCollection,
      where("__name__", ">=", startDate),
      where("__name__", "<=", endDate)
    );

    const snapshot = await getDocs(q);
    const summaries = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const activities = data.activities || [];
      summaries.push({
        date: docSnap.id,
        activity_count: activities.length,
        offered_count: activities.filter((a) => a.offered).length,
        day_offered: Boolean(data.offering?.is_offered),
      });
    });

    return summaries;
  },
};
