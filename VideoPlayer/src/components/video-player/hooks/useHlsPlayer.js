import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import {
  buildQualityOptions,
  canUseNativeHls,
  HLS_CONFIG,
  PLAYER_CONFIG,
} from "../utils";

const USER_ERRORS = {
  autoplayBlocked: "Autoplay was blocked by the browser. Click Play to start.",
  hlsUnsupported:
    "HLS is not supported in this browser (no native HLS, no MSE).",
};

// HLS layer: owns Hls.js lifecycle and quality switching, exposes a small API to UI.
/**
 * @param {Object} params - Hook parameters
 * @param {string} params.hlsPlaylistUrl - HLS playlist URL
 * @param {boolean} params.autoPlay - Auto-play on load
 * @param {React.RefObject<HTMLVideoElement>} params.videoRef - Video element ref
 * @param {() => void} params.onReady - Callback when player is ready
 * @param {(msg: string) => void} params.onError - Callback for errors (user-facing)
 * @returns {Object} HLS player state and controls
 */
export function useHlsPlayer({
  hlsPlaylistUrl,
  autoPlay,
  videoRef,
  onReady,
  onError,
}) {
  const hlsRef = useRef(null);
  const [qualityOptions, setQualityOptions] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(-1);
  const [playingLevel, setPlayingLevel] = useState(null);
  const [hlsLevels, setHlsLevels] = useState([]);
  const nativeHlsSupported = canUseNativeHls();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !hlsPlaylistUrl) return;

    // Reset quality state asynchronously to avoid cascading renders
    Promise.resolve().then(() => {
      setQualityOptions([]);
      setSelectedLevel(-1);
      setPlayingLevel(null);
    });

    // Cleanup old HLS instance
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch (error) {
        console.warn("[useHlsPlayer] Failed to destroy HLS instance:", error);
      }
    }

    // Reset video element
    try {
      video.pause();
    } catch (error) {
      console.debug("[useHlsPlayer] Could not pause video:", error);
    }
    video.removeAttribute("src");
    video.load();

    const maybeAutoplay = async () => {
      if (!autoPlay) return;
      try {
        await video.play();
      } catch {
        onError?.(USER_ERRORS.autoplayBlocked);
      }
    };

    const markReady = async () => {
      onReady?.();
      await maybeAutoplay();
    };

    // Safari/iOS Native HLS (no quality switching)
    if (nativeHlsSupported && !Hls.isSupported()) {
      video.src = hlsPlaylistUrl;

      const onLoaded = async () => {
        await markReady();
      };
      video.addEventListener("loadedmetadata", onLoaded);

      return () => {
        video.removeEventListener("loadedmetadata", onLoaded);
        try {
          video.pause();
        } catch (error) {
          console.debug("[useHlsPlayer] Could not pause video:", error);
        }
        video.removeAttribute("src");
        video.load();
      };
    }

    // Check HLS.js support
    if (!Hls.isSupported()) {
      Promise.resolve().then(() => {
        onError?.(USER_ERRORS.hlsUnsupported);
      });
      return;
    }

    // Initialize HLS.js
    const hls = new Hls(HLS_CONFIG);
    hlsRef.current = hls;

    // Level switching tracking
    hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
      setPlayingLevel(data.level);
    });

    // Error handling
    hls.on(Hls.Events.ERROR, (_evt, data) => {
      console.error("[HLS ERROR]", data);
      onError?.(
        `HLS error: ${data.type} / ${data.details}${
          data.fatal ? " (fatal)" : ""
        }`
      );

      if (!data.fatal) return;
      switch (data.type) {
        case Hls.ErrorTypes.NETWORK_ERROR:
          hls.startLoad();
          break;
        case Hls.ErrorTypes.MEDIA_ERROR:
          hls.recoverMediaError();
          break;
        default:
          try {
            hls.destroy();
          } catch (error) {
            console.warn(
              "[useHlsPlayer] Failed to destroy HLS after fatal error:",
              error
            );
          }
          hlsRef.current = null;
          break;
      }
    });

    // Attach and load
    hls.attachMedia(video);
    hls.loadSource(hlsPlaylistUrl);

    // Manifest parsed - setup quality options
    hls.on(Hls.Events.MANIFEST_PARSED, async () => {
      const levels = hls.levels || [];
      setHlsLevels(levels);
      const opts = buildQualityOptions(levels);
      setQualityOptions(opts);
      // Default Auto
      setSelectedLevel(-1);
      hls.currentLevel = -1;
      hls.loadLevel = -1;
      hls.nextLevel = -1;

      await markReady();
    });

    // Cleanup
    return () => {
      try {
        hls.destroy();
      } catch (error) {
        console.warn("[useHlsPlayer] Failed to destroy HLS instance:", error);
      }
      hlsRef.current = null;

      try {
        video.pause();
      } catch (error) {
        console.debug("[useHlsPlayer] Could not pause video:", error);
      }
      video.removeAttribute("src");
      video.load();
    };
  }, [
    hlsPlaylistUrl,
    autoPlay,
    videoRef,
    onReady,
    onError,
    nativeHlsSupported,
  ]);

  // Quality switching function
  const applyQuality = (levelIndex) => {
    const hls = hlsRef.current;
    setSelectedLevel(levelIndex);
    if (!hls) return;

    hls.currentLevel = levelIndex;
    hls.loadLevel = levelIndex;
    hls.nextLevel = levelIndex;
  };

  const canShowQuality = qualityOptions.length > 1 && Hls.isSupported();

  return {
    hlsRef,
    qualityOptions,
    selectedLevel,
    playingLevel,
    hlsLevels,
    applyQuality,
    canShowQuality,
  };
}
