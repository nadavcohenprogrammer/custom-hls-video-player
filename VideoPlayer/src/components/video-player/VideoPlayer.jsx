import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import Hls from "hls.js";
import TimelineStatic from "./components/TimelineStatic";
import ControlsRow from "./Controls";
import QualityMenu from "./QualityMenu";
import { formatTime } from "./utils";
import { useHlsPlayer, useVideoState, useVideoControls } from "./hooks";

// Thin orchestrator: wires hooks (state/controls/HLS) and renders dumb UI components.
export default function VideoPlayer({
    hlsPlaylistUrl,
    autoPlay = false,
    muted = false,
    chapters = [],
}) {
    const videoRef = useRef(null);
    const playerRef = useRef(null);

    // Video state management
    const videoState = useVideoState(videoRef);
    const {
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
    } = videoState;

    // Stable callbacks for HLS player
    const handleReady = useCallback(() => {
        setIsReady(true);
    }, [setIsReady]);

    const handleError = useCallback((error) => {
        setErr(error);
    }, [setErr]);

    // HLS player management
    const hlsPlayer = useHlsPlayer({
        hlsPlaylistUrl,
        autoPlay,
        videoRef,
        onReady: handleReady,
        onError: handleError,
    });
    const { qualityOptions, selectedLevel, playingLevel, hlsLevels, applyQuality, canShowQuality } = hlsPlayer;

    // Playback controls
    const controls = useVideoControls(videoRef, playerRef, {
        durationRef,
        isSeekingRef,
        setCurrentTime,
        setSeekPct,
        setErr,
    });
    const { isMuted, volume, toggleMute, setVolumeFromUi, togglePlay, onSeekStart, onSeekMove, onSeekEnd, toggleFullscreen } = controls;

    // Quality menu state
    const [isQualityOpen, setIsQualityOpen] = useState(false);

    // Reset quality menu when URL changes
    useEffect(() => {
        Promise.resolve().then(() => setIsQualityOpen(false));
    }, [hlsPlaylistUrl]);

    // Apply muted/volume to video element
    useEffect(() => {
        const v = videoRef.current;
        if (!v) return;
        v.muted = muted || isMuted;
        v.volume = Math.max(0, Math.min(1, volume));
    }, [muted, isMuted, volume]);

    // Close quality menu on ESC / click outside
    useEffect(() => {
        if (!isQualityOpen) return;

        const onKey = (e) => {
            if (e.key === "Escape") setIsQualityOpen(false);
        };
        const onClick = () => setIsQualityOpen(false);

        window.addEventListener("keydown", onKey);
        window.addEventListener("click", onClick);

        return () => {
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("click", onClick);
        };
    }, [isQualityOpen]);

    // Calculate chapter percentages
    const chaptersWithPct = useMemo(() => {
        if (!duration || duration <= 0) return [];
        return chapters.map((c) => ({
            ...c,
            widthPct: ((c.end - c.start) / duration) * 100,
            startPct: (c.start / duration) * 100,
        }));
    }, [chapters, duration]);

    // Handle quality selection
    const onSelectQuality = (levelIndex) => {
        applyQuality(levelIndex);
        setIsQualityOpen(false);
    };

    return (
        <div className="w-full max-w-4xl">
            <div ref={playerRef} className="relative overflow-hidden rounded-2xl bg-black shadow-lg">
                <video ref={videoRef} className="w-full" playsInline />

                <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-4 pb-3 pt-6">
                    <TimelineStatic
                        seekPct={seekPct}
                        onSeekStart={onSeekStart}
                        onSeekMove={onSeekMove}
                        onSeekEnd={onSeekEnd}
                        isReady={isReady}
                        duration={duration}
                        chapters={chaptersWithPct}
                    />

                    <div className="mt-3 relative">
                        <ControlsRow
                            isReady={isReady}
                            isPlaying={isPlaying}
                            onTogglePlay={togglePlay}
                            isMuted={isMuted}
                            volume={volume}
                            onToggleMute={toggleMute}
                            onVolumeChange={setVolumeFromUi}
                            leftTimeText={formatTime(currentTime)}
                            rightTimeText={duration ? formatTime(duration) : "--:--"}
                            onOpenSettings={(e) => {
                                e?.stopPropagation?.();
                                if (canShowQuality) setIsQualityOpen((v) => !v);
                            }}
                            onToggleFullscreen={toggleFullscreen}
                        />

                        {canShowQuality ? (
                            <QualityMenu
                                open={isQualityOpen}
                                options={qualityOptions}
                                selectedLevel={selectedLevel}
                                onSelect={onSelectQuality}
                                isFake={false}
                            />
                        ) : null}
                    </div>
                </div>
            </div>

            {err ? <div className="mt-2 text-sm text-red-400">{err}</div> : null}

            <div className="mt-2 text-xs text-zinc-500">
                Source: <span className="break-all">{hlsPlaylistUrl}</span>
                {selectedLevel === -1 && playingLevel != null && Hls.isSupported() && hlsLevels.length > 0 ? (
                    <span className="ml-2">
                        • Auto ({hlsLevels[playingLevel]?.height ?? "?"}p)
                    </span>
                ) : null}
            </div>
        </div>
    );
}

VideoPlayer.propTypes = {
    hlsPlaylistUrl: PropTypes.string.isRequired,
    autoPlay: PropTypes.bool,
    muted: PropTypes.bool,
    chapters: PropTypes.arrayOf(
        PropTypes.shape({
            title: PropTypes.string.isRequired,
            start: PropTypes.number.isRequired,
            end: PropTypes.number.isRequired,
        })
    ),
};

VideoPlayer.defaultProps = {
    autoPlay: false,
    muted: false,
    chapters: [],
};
