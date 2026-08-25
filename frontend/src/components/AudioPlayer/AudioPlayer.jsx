import { useAudio } from "../../context/AudioContext.jsx";
import "./AudioPlayer.css";

export default function AudioPlayer() {
  const { isPlaying, toggle, volume, setVolume, muted, toggleMute, needsGesture, begin } = useAudio();

  return (
    <>
      <div className="audio-player" role="group" aria-label="Chanting controls">
        <button
          className="audio-btn"
          onClick={toggle}
          aria-label={isPlaying ? "Pause chanting" : "Play chanting"}
          title={isPlaying ? "Pause chanting" : "Play chanting"}
        >
          {isPlaying ? "❚❚" : "▶"}
        </button>
        <button
          className="audio-btn"
          onClick={toggleMute}
          aria-label={muted ? "Unmute" : "Mute"}
          title={muted ? "Unmute" : "Mute"}
        >
          {muted ? "🔇" : "🔊"}
        </button>
        <input
          className="audio-volume"
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          aria-label="Volume"
        />
        <span className="audio-label">Om Namo Narayanaya</span>
      </div>

      {needsGesture && (
        <div className="begin-chanting-overlay">
          <div className="begin-chanting-card">
            <div className="om-symbol">ॐ</div>
            <h2>Begin Chanting</h2>
            <p>Let "Om Namo Narayanaya" softly accompany your Sadhana today.</p>
            <button className="begin-btn" onClick={begin}>
              Begin
            </button>
          </div>
        </div>
      )}
    </>
  );
}
