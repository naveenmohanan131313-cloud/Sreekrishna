import { useEffect, useState } from "react";
import "./OfferingRitual.css";

export default function OfferingRitual({ day, onOfferAll, onSubmitOffering }) {
  const [reflection, setReflection] = useState("");
  const [gratitude, setGratitude] = useState("");
  const [shortcomings, setShortcomings] = useState("");
  const [justOffered, setJustOffered] = useState(false);

  useEffect(() => {
    if (day?.offering) {
      setReflection(day.offering.reflection || "");
      setGratitude(day.offering.gratitude || "");
      setShortcomings(day.offering.shortcomings || "");
    }
  }, [day?.id]);

  const activities = day?.activities || [];
  const total = activities.length;
  const offeredCount = activities.filter((a) => a.offered).length;
  const completedCount = activities.filter((a) => a.completed).length;
  const alreadyOffered = day?.offering?.is_offered;

  const submit = async () => {
    await onSubmitOffering({ reflection, gratitude, shortcomings });
    setJustOffered(true);
    setTimeout(() => setJustOffered(false), 3500);
  };

  return (
    <div className="offering-ritual">
      <div className="ritual-header">
        <h2>Offer This Day</h2>
        <p className="ritual-sub">
          Krishna, whatever I did today — completed or unfinished, right or
          mistaken — I offer it all to You.
        </p>
      </div>

      <div className="day-tally">
        <div className="tally-item">
          <span className="tally-num">{total}</span>
          <span className="tally-label">Activities</span>
        </div>
        <div className="tally-item">
          <span className="tally-num">{completedCount}</span>
          <span className="tally-label">Completed</span>
        </div>
        <div className="tally-item">
          <span className="tally-num">{offeredCount}</span>
          <span className="tally-label">Offered</span>
        </div>
      </div>

      {total > 0 && offeredCount < total && (
        <button className="offer-all-btn" onClick={() => onOfferAll(true)}>
          🪷 Offer all {total - offeredCount} remaining activities
        </button>
      )}

      <div className="ritual-field">
        <label>Gratitude — what am I thankful for today?</label>
        <textarea value={gratitude} onChange={(e) => setGratitude(e.target.value)} rows={2} />
      </div>

      <div className="ritual-field">
        <label>Shortcomings — mistakes, offered honestly, without shame</label>
        <textarea value={shortcomings} onChange={(e) => setShortcomings(e.target.value)} rows={2} />
      </div>

      <div className="ritual-field">
        <label>Reflection — how did today go, as a whole?</label>
        <textarea value={reflection} onChange={(e) => setReflection(e.target.value)} rows={3} />
      </div>

      <button className="submit-offering-btn" onClick={submit}>
        {alreadyOffered ? "Update this day's offering" : "Surrender this entire day to Krishna"}
      </button>

      {(justOffered || alreadyOffered) && (
        <p className="offered-confirmation">
          🕉 This day has been offered.
          {day?.offering?.offered_at && (
            <span> Om Namo Narayanaya.</span>
          )}
        </p>
      )}
    </div>
  );
}
