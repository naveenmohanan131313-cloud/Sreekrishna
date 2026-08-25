import DayView from "../components/DayView/DayView.jsx";

function todayISO() {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export default function Today() {
  return <DayView date={todayISO()} isToday />;
}
