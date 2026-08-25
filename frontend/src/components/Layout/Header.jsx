import AudioPlayer from "../AudioPlayer/AudioPlayer.jsx";
import ThemeToggle from "../ThemeToggle/ThemeToggle.jsx";
import "./Header.css";

export default function Header({ view, setView }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark">🪷</span>
        <div>
          <h1>SreeKrishna Sadhana</h1>
          <p className="tagline">Everything I do, I offer to Krishna</p>
        </div>
      </div>

      <nav className="nav-tabs" role="tablist" aria-label="Main navigation">
        <button
          role="tab"
          aria-selected={view === "today"}
          className={view === "today" ? "active" : ""}
          onClick={() => setView("today")}
        >
          Today's Offering
        </button>
        <button
          role="tab"
          aria-selected={view === "journey"}
          className={view === "journey" ? "active" : ""}
          onClick={() => setView("journey")}
        >
          Sadhana Journey
        </button>
      </nav>

      <div className="header-controls">
        <AudioPlayer />
        <ThemeToggle />
      </div>
    </header>
  );
}
