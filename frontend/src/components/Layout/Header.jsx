import AudioPlayer from "../AudioPlayer/AudioPlayer.jsx";
import ThemeToggle from "../ThemeToggle/ThemeToggle.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Header.css";

export default function Header({ view, setView }) {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();

  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark">🪷</span>
        <div>
          <h1>SreeKrishna Sadhana</h1>
          <p className="tagline">Everything I do, I offer to Krishna</p>
        </div>
      </div>

      {isAuthenticated && (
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
      )}

      <div className="header-controls">
        <AudioPlayer />
        <ThemeToggle />

        {isAuthenticated ? (
          <div className="user-profile-chip">
            <span className="user-avatar" title={user?.email}>
              {user?.full_name ? user.full_name[0].toUpperCase() : user?.username?.[0]?.toUpperCase() || "🪷"}
            </span>
            <span className="user-name">{user?.full_name || user?.username}</span>
            <button
              className="signout-btn"
              onClick={logout}
              title="Sign out of Sadhana"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            className="signin-header-btn"
            onClick={() => openAuthModal("login")}
          >
            Sign In 🪷
          </button>
        )}
      </div>
    </header>
  );
}
