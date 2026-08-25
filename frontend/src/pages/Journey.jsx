import { useState } from "react";
import Calendar from "../components/Calendar/Calendar.jsx";
import DayView from "../components/DayView/DayView.jsx";
import "./Journey.css";

function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export default function Journey() {
  const [selectedDate, setSelectedDate] = useState(todayISO());

  return (
    <div className="journey-page">
      <aside className="journey-calendar-col">
        <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        <p className="journey-hint">
          Select any day to revisit exactly what you offered — a long-term
          record of your Sadhana.
        </p>
      </aside>
      <div className="journey-day-col">
        <DayView date={selectedDate} isToday={selectedDate === todayISO()} />
      </div>
    </div>
  );
}
