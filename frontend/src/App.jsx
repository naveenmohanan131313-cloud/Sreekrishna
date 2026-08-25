import { useState } from "react";
import Header from "./components/Layout/Header.jsx";
import Today from "./pages/Today.jsx";
import Journey from "./pages/Journey.jsx";
import AuthModal from "./components/Auth/AuthModal.jsx";
import WelcomeGate from "./components/Auth/WelcomeGate.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import "./App.css";

export default function App() {
  const [view, setView] = useState("today");
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="app-shell">
      <div className="atmosphere" aria-hidden="true">
        <svg width="100%" height="100%">
          <defs>
            <radialGradient id="glow" cx="50%" cy="0%" r="70%">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.10" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#glow)" />
        </svg>
      </div>

      <Header view={view} setView={setView} />

      <main className="app-main">
        {isLoading ? (
          <div className="app-loading-state">
            <span className="app-loading-lotus">🪷</span>
            <p>Entering sacred sanctuary…</p>
          </div>
        ) : !isAuthenticated ? (
          <WelcomeGate />
        ) : view === "today" ? (
          <Today />
        ) : (
          <Journey />
        )}
      </main>

      <footer className="app-footer">
        <p>ॐ नमो नारायणाय — Om Namo Narayanaya</p>
      </footer>

      <AuthModal />
    </div>
  );
}
