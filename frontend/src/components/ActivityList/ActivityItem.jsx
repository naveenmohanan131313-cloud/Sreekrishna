import { useState } from "react";

const ICONS = {
  study: "📖", work: "💼", exercise: "🏃", family: "🏡",
  personal: "🎨", spiritual: "🕉", general: "🌿",
};

export default function ActivityItem({ activity, onUpdate, onDelete }) {
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState(activity.notes || "");

  const saveNotes = () => {
    setEditingNotes(false);
    if (notes !== activity.notes) onUpdate(activity.id, { notes });
  };

  return (
    <div className={`activity-item ${activity.offered ? "offered" : ""}`}>
      <button
        className="check"
        onClick={() => onUpdate(activity.id, { completed: !activity.completed })}
        aria-label={activity.completed ? "Mark incomplete" : "Mark complete"}
        title={activity.completed ? "Completed" : "Mark as complete"}
      >
        {activity.completed ? "✓" : ""}
      </button>

      <div className="activity-body">
        <div className="activity-title-row">
          <span className="activity-icon">{ICONS[activity.category] || "🌿"}</span>
          <span className={`activity-title ${activity.completed ? "done" : ""}`}>
            {activity.title}
          </span>
        </div>

        {editingNotes ? (
          <textarea
            className="activity-notes-input"
            autoFocus
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            onBlur={saveNotes}
            rows={2}
          />
        ) : (
          <p className="activity-notes" onClick={() => setEditingNotes(true)}>
            {activity.notes || <span className="placeholder">add a note…</span>}
          </p>
        )}
      </div>

      <div className="activity-actions">
        <button
          className={`offer-btn ${activity.offered ? "offered" : ""}`}
          onClick={() => onUpdate(activity.id, { offered: !activity.offered })}
        >
          {activity.offered ? "🪷 Offered" : "Offer to Krishna"}
        </button>
        <button className="delete-btn" onClick={() => onDelete(activity.id)} aria-label="Remove activity">
          ✕
        </button>
      </div>
    </div>
  );
}
