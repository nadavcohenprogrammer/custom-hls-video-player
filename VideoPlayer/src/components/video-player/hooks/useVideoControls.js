import { useRef, useState } from "react";
import { clamp, DEFAULT_SETTINGS } from "../utils";

// Control layer: wraps imperative media actions while keeping UI dumb and state above.
/**
 * @param {React.RefObject<HTMLVideoElement>} videoRef - video element ref
 * @param {React.RefObject<HTMLElement>} playerRef - player container for fullscreen
 * @param {Object} deps - minimal API from useVideoState (not the whole state object)
 * @param {React.MutableRefObject<number>} deps.durationRef
 * @param {React.MutableRefObject<boolean>} deps.isSeekingRef
 * @param {(t:number)=>void} deps.setCurrentTime
 * @param {(pct:number)=>void} deps.setSeekPct
 * @param {(msg:string)=>void} deps.setErr
 */
export function useVideoControls(
  videoRef,
  playerRef,
  { durationRef, isSeekingRef, setCurrentTime, setSeekPct, setErr }
) {
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(DEFAULT_SETTINGS.volume);
  const lastNonZeroVolumeRef = useRef(DEFAULT_SETTINGS.volume);

  // Play/Pause
  const togglePlay = async () => {
    const v = videoRef.current;
    if (!v) return;
    setErr("");

    if (v.paused) {
      try {
        await v.play();
      } catch (err) {
        console.error("[useVideoControls] Play failed:", err);
        setErr("Play failed (browser blocked it). Try muting or user gesture.");
      }
    } else {
      v.pause();
    }
  };

  // Mute/Unmute
  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;

    setIsMuted((prev) => {
      const next = !prev;
      if (!next && volume === 0) {
        const restored =
          lastNonZeroVolumeRef.current || DEFAULT_SETTINGS.volume;
        setVolume(restored);
      }
      return next;
    });
  };

  // Volume change
  const setVolumeFromUi = (next01) => {
    const next = Math.max(0, Math.min(1, next01));
    setVolume(next);

    if (next > 0) {
      lastNonZeroVolumeRef.current = next;
      setIsMuted(false);
    } else {
      setIsMuted(true);
    }
  };

  // Fullscreen
  const toggleFullscreen = async () => {
    const el = playerRef.current;
    if (!el) return;

    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      setErr("Fullscreen failed (blocked by browser).");
    }
  };

  // Seek
  const seekTo = (timeSec) => {
    const video = videoRef.current;
    const d = durationRef.current;
    if (!video || !d || d <= 0) return;

    const safe = clamp(timeSec, 0, d);
    video.currentTime = safe;

    setCurrentTime(safe);
    setSeekPct((safe / d) * 100);
  };

  const commitSeekFromPct = (pct) => {
    const d = durationRef.current;
    if (!d || d <= 0) return;
    const clamped = clamp(pct, 0, 100);
    seekTo((clamped / 100) * d);
  };

  const onSeekStart = (pct) => {
    isSeekingRef.current = true;
    setSeekPct(pct);

    const d = durationRef.current;
    if (d > 0) setCurrentTime((pct / 100) * d);
  };

  const onSeekMove = (pct) => {
    setSeekPct(pct);

    const d = durationRef.current;
    if (d > 0) setCurrentTime((pct / 100) * d);
  };

  const onSeekEnd = (pct) => {
    isSeekingRef.current = false;
    commitSeekFromPct(pct);
  };

  return {
    // Volume
    isMuted,
    volume,
    toggleMute,
    setVolumeFromUi,
    // Playback
    togglePlay,
    // Seek
    onSeekStart,
    onSeekMove,
    onSeekEnd,
    // Fullscreen
    toggleFullscreen,
  };
}
