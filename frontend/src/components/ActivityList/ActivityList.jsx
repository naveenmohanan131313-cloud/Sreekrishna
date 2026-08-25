import ActivityItem from "./ActivityItem.jsx";
import "./ActivityList.css";

export default function ActivityList({ activities, onUpdate, onDelete }) {
  if (activities.length === 0) {
    return (
      <div className="activity-empty">
        <p>Nothing recorded yet. Begin whenever you're ready — even the smallest act can be an offering.</p>
      </div>
    );
  }

  return (
    <div className="activity-list">
      {activities.map((a) => (
        <ActivityItem key={a.id} activity={a} onUpdate={onUpdate} onDelete={onDelete} />
      ))}
    </div>
  );
}
