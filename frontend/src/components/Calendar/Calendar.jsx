import { useEffect, useMemo, useState } from "react";
import { api } from "../../api/client.js";
import "./Calendar.css";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function toISODate(d) {
  return d.toISOString().slice(0, 10);
}

export default function Calendar({ selectedDate, onSelectDate }) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date(selectedDate);
    return { year: d.getFullYear(), month: d.getMonth() + 1 };
  });
  const [summaries, setSummaries] = useState({});

  useEffect(() => {
    api.getMonthSummary(cursor.year, cursor.month).then((rows) => {
      const map = {};
      rows.forEach((r) => (map[r.date] = r));
      setSummaries(map);
    });
  }, [cursor]);

  const grid = useMemo(() => {
    const first = new Date(cursor.year, cursor.month - 1, 1);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(cursor.year, cursor.month, 0).getDate();
    const cells = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(new Date(cursor.year, cursor.month - 1, day));
    }
    return cells;
  }, [cursor]);

  const today = toISODate(new Date());

  const shiftMonth = (delta) => {
    let { year, month } = cursor;
    month += delta;
    if (month < 1) { month = 12; year -= 1; }
    if (month > 12) { month = 1; year += 1; }
    setCursor({ year, month });
  };

  return (
    <div className="sadhana-calendar">
      <div className="calendar-nav">
        <button onClick={() => shiftMonth(-1)} aria-label="Previous month">‹</button>
        <h3>{MONTH_NAMES[cursor.month - 1]} {cursor.year}</h3>
        <button onClick={() => shiftMonth(1)} aria-label="Next month">›</button>
      </div>

      <div className="calendar-weekdays">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>

      <div className="calendar-grid">
        {grid.map((date, i) => {
          if (!date) return <div key={i} className="cell empty" />;
          const iso = toISODate(date);
          const summary = summaries[iso];
          const isSelected = iso === selectedDate;
          const isToday = iso === today;
          return (
            <button
              key={iso}
              className={[
                "cell",
                isSelected ? "selected" : "",
                isToday ? "today" : "",
                summary?.day_offered ? "offered" : "",
              ].join(" ")}
              onClick={() => onSelectDate(iso)}
              title={summary ? `${summary.activity_count} activities` : "No entries yet"}
            >
              <span className="cell-number">{date.getDate()}</span>
              {summary && summary.activity_count > 0 && (
                <span className="cell-dot" style={{
                  opacity: summary.offered_count === summary.activity_count ? 1 : 0.5
                }} />
              )}
            </button>
          );
        })}
      </div>

      <p className="calendar-legend">
        <span className="legend-dot" /> activity logged &nbsp;
        <span className="legend-ring" /> day offered
      </p>
    </div>
  );
}
