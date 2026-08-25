import { createContext, useContext, useEffect, useRef, useState } from "react";

const AudioContext = createContext(null);

// Place your chant file at: frontend/public/audio/om-namo-narayanaya.mp3
const CHANT_SRC = "/audio/om-namo-narayanaya.mp3";

export function AudioProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [muted, setMuted] = useState(false);
  const [needsGesture, setNeedsGesture] = useState(false);

  useEffect(() => {
    const audio = new Audio(CHANT_SRC);
    audio.loop = true;
    audio.volume = volume;
    audioRef.current = audio;

    // Try to autoplay softly; browsers will usually block this until
    // the user interacts with the page at least once.
    audio
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setNeedsGesture(true));

    return () => {
      audio.pause();
      audio.src = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  const begin = async () => {
    try {
      await audioRef.current.play();
      setIsPlaying(true);
      setNeedsGesture(false);
    } catch (e) {
      // still blocked; user can try again
    }
  };

  const toggle = async () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      await begin();
    }
  };

  const toggleMute = () => setMuted((m) => !m);

  return (
    <AudioContext.Provider
      value={{ isPlaying, volume, setVolume, muted, toggleMute, toggle, needsGesture, begin }}
    >
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  return useContext(AudioContext);
}
