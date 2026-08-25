import { useState } from "react";
import "./ActivityForm.css";

const CATEGORIES = [
  { value: "study", label: "Study", icon: "📖" },
  { value: "work", label: "Work", icon: "💼" },
  { value: "exercise", label: "Exercise", icon: "🏃" },
  { value: "family", label: "Family", icon: "🏡" },
  { value: "personal", label: "Personal Project", icon: "🎨" },
  { value: "spiritual", label: "Spiritual Practice", icon: "🕉" },
  { value: "general", label: "Other", icon: "🌿" },
];

export default function ActivityForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("general");
  const [notes, setNotes] = useState("");
  const [open, setOpen] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({ title: title.trim(), category, notes, completed: false, offered: false });
    setTitle("");
    setNotes("");
    setCategory("general");
    setOpen(false);
  };

  if (!open) {
    return (
      <button className="add-activity-trigger" onClick={() => setOpen(true)}>
        + Record something I did today
      </button>
    );
  }

  return (
    <form className="activity-form" onSubmit={submit}>
      <input
        autoFocus
        type="text"
        placeholder="What did you do? e.g. Finished the project report"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <div className="category-picker">
        {CATEGORIES.map((c) => (
          <button
            type="button"
            key={c.value}
            className={category === c.value ? "chip active" : "chip"}
            onClick={() => setCategory(c.value)}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      <textarea
        placeholder="Any reflection or notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
      />

      <div className="form-actions">
        <button type="button" className="ghost" onClick={() => setOpen(false)}>Cancel</button>
        <button type="submit" className="primary">Add to today</button>
      </div>
    </form>
  );
}
