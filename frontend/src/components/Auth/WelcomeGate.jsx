import { useAuth } from "../../context/AuthContext.jsx";
import "./WelcomeGate.css";

export default function WelcomeGate() {
  const { openAuthModal } = useAuth();

  return (
    <div className="welcome-gate">
      <div className="welcome-card">
        <div className="welcome-lotus-wrap">
          <span className="welcome-lotus">🪷</span>
        </div>

        <h1 className="welcome-title">SreeKrishna Sadhana</h1>
        <p className="welcome-subtitle">
          A sacred personal space to surrender every act, thought, and gratitude to Bhagavan Sri Krishna.
        </p>

        <blockquote className="welcome-quote">
          <p className="quote-sanskrit">
            यत्करोषि यदश्नासि यज्जुहोषि ददासि यत् ।<br />
            यत्तपस्यसि कौन्तेय तत्कुरुष्व मदर्पणम् ॥
          </p>
          <p className="quote-translation">
            “Whatever you do, whatever you eat, whatever you offer or give away, whatever austerities you perform — do that, O Kaunteya, as an offering to Me.”
          </p>
          <cite className="quote-source">— Bhagavad Gita 9.27</cite>
        </blockquote>

        <div className="welcome-features">
          <div className="feature-item">
            <span className="feature-icon">✨</span>
            <div>
              <strong>Daily Sadhana Log</strong>
              <p>Record your work, studies, prayers, and deeds as offerings.</p>
            </div>
          </div>

          <div className="feature-item">
            <span className="feature-icon">🪔</span>
            <div>
              <strong>Evening Surrender Ritual</strong>
              <p>Reflect on your day, offer gratitude, and surrender mistakes honestly.</p>
            </div>
          </div>

          <div className="feature-item">
            <span className="feature-icon">📜</span>
            <div>
              <strong>Devotional Journey</strong>
              <p>Revisit your spiritual growth across weeks and months in your calendar.</p>
            </div>
          </div>
        </div>

        <div className="welcome-actions">
          <button
            className="welcome-btn primary"
            onClick={() => openAuthModal("login")}
          >
            Sign In to Sadhana 🪷
          </button>
          <button
            className="welcome-btn secondary"
            onClick={() => openAuthModal("register")}
          >
            Create Devotee Account
          </button>
        </div>
      </div>
    </div>
  );
}
