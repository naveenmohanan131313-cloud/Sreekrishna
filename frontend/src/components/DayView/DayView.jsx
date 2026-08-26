import { useEffect, useState, useCallback } from "react";
import { api } from "../../api/client.js";
import ActivityForm from "../ActivityForm/ActivityForm.jsx";
import ActivityList from "../ActivityList/ActivityList.jsx";
import OfferingRitual from "../OfferingRitual/OfferingRitual.jsx";
import "./DayView.css";

function formatHeading(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
}

export default function DayView({ date, isToday }) {
  const [day, setDay] = useState(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.getDay(date).then((d) => {
      setDay(d);
      setNotes(d.notes || "");
      setLoading(false);
    });
  }, [date]);

  useEffect(() => { load(); }, [load]);

  const addActivity = async (activity) => {
    await api.createActivity(date, activity);
    load();
  };

  const updateActivity = async (id, patch) => {
    // optimistic update
    setDay((d) => ({
      ...d,
      activities: d.activities.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    await api.updateActivity(id, patch, date);
  };

  const deleteActivity = async (id) => {
    setDay((d) => ({ ...d, activities: d.activities.filter((a) => a.id !== id) }));
    await api.deleteActivity(id, date);
  };

  const saveNotes = async () => {
    if (notes !== day?.notes) await api.updateDayNotes(date, notes);
  };

  const offerAll = async (offered) => {
    await api.offerAll(date, offered);
    load();
  };

  const submitOffering = async (payload) => {
    await api.submitOffering(date, payload);
    load();
  };

  if (loading || !day) {
    return <div className="day-view loading">Gathering today's offerings…</div>;
  }

  return (
    <div className="day-view">
      <div className="day-heading">
        <h2>{isToday ? "Today" : formatHeading(date)}</h2>
        {isToday && <p className="day-subheading">{formatHeading(date)}</p>}
      </div>

      <section className="day-section">
        <h3 className="section-label">The Day's Acts</h3>
        <ActivityList
          activities={day.activities}
          onUpdate={updateActivity}
          onDelete={deleteActivity}
        />
        <div className="add-activity-wrap">
          <ActivityForm onAdd={addActivity} />
        </div>
      </section>

      <section className="day-section">
        <h3 className="section-label">Diary Notes</h3>
        <textarea
          className="day-notes"
          placeholder="Anything else about today worth remembering — thoughts, moods, moments of grace…"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          onBlur={saveNotes}
          rows={4}
        />
      </section>

      <section className="day-section">
        <OfferingRitual day={day} onOfferAll={offerAll} onSubmitOffering={submitOffering} />
      </section>
    </div>
  );
}
