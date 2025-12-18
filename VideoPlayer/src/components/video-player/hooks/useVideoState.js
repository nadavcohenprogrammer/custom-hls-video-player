import { useEffect, useRef, useState } from "react";
import { PLAYER_CONFIG } from "../utils";

// State layer: listens to media events and exposes derived playback state.
/**
 * @param {React.RefObject<HTMLVideoElement>} videoRef - Video element ref
 * @returns {Object} Video state and event handlers
 */
export function useVideoState(videoRef) {
  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [seekPct, setSeekPct] = useState(0);
  const [err, setErr] = useState("");

  const durationRef = useRef(0);
  const isSeekingRef = useRef(false);
  const lastUiUpdateRef = useRef(0);
  const lastTimeShownRef = useRef(-1);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Event handlers
    const onPlaying = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    const onError = () => {
      const mediaErr = video.error;
      setErr(
        mediaErr ? `Media error: code=${mediaErr.code}` : "Media error occurred"
      );
    };

    const onDurationChange = () => {
      const d = Number.isFinite(video.duration) ? video.duration : 0;
      durationRef.current = d;
      setDuration(d);
    };

    const onTimeUpdate = () => {
      if (isSeekingRef.current) return;

      const now = performance.now();
      if (now - lastUiUpdateRef.current < PLAYER_CONFIG.UI_UPDATE_INTERVAL_MS)
        return;
      lastUiUpdateRef.current = now;

      const t = video.currentTime || 0;
      const rounded = Math.floor(t * 10) / 10;
      if (rounded === lastTimeShownRef.current) return;
      lastTimeShownRef.current = rounded;

      setCurrentTime(t);

      const d = durationRef.current;
      if (d > 0) setSeekPct((t / d) * 100);
    };

    // Add listeners
    video.addEventListener("playing", onPlaying);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onError);
    video.addEventListener("durationchange", onDurationChange);
    video.addEventListener("timeupdate", onTimeUpdate);

    // Cleanup
    return () => {
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onError);
      video.removeEventListener("durationchange", onDurationChange);
      video.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, [videoRef]);

  return {
    isReady,
    setIsReady,
    isPlaying,
    duration,
    currentTime,
    setCurrentTime,
    seekPct,
    setSeekPct,
    err,
    setErr,
    durationRef,
    isSeekingRef,
  };
}
