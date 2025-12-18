// Dumb UI row: receives state/handlers, renders controls without business logic.
import PlayIcon from "../components/icons/PlayIcon";
import PauseIcon from "../components/icons/PauseIcon";
import VolumeIcon from "../components/icons/VolumeIcon";
import MutedIcon from "../components/icons/MutedIcon";
import VolumeWaves from "../components/icons/VolumeWaves";
import SettingsIcon from "../components/icons/SettingsIcon";
import FullscreenIcon from "../components/icons/FullscreenIcon";
import PropTypes from "prop-types";

function IconButton({ onClick, disabled, children, ariaLabel }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={ariaLabel}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-white/90 hover:bg-white/10 active:scale-[0.98] disabled:opacity-50 focus:outline-none"
        >
            {children}
        </button>
    );
}

export default function ControlsRow({
    isReady,
    isPlaying,
    onTogglePlay,

    isMuted,
    volume, // 0..1
    onToggleMute,
    onVolumeChange, // (next01)=>void

    leftTimeText,
    rightTimeText,
    onOpenSettings,
    onToggleFullscreen,
}) {
    const volumePct = Math.round((Number.isFinite(volume) ? volume : 0) * 100);

    return (
        <div className="flex items-center gap-3">
            {/* PLAY / PAUSE */}
            <IconButton
                onClick={onTogglePlay}
                disabled={!isReady}
                ariaLabel={isPlaying ? "Pause" : "Play"}
            >
                {isPlaying ? <PauseIcon /> : <PlayIcon />}
            </IconButton>

            {/* VOLUME inline expand (same row) */}
            <div
                className="
          group flex items-center
          h-9 rounded-full
          bg-white/0 hover:bg-white/10
          transition
        "
            >
                {/* Slider area that expands */}
                <div
                    className="
            overflow-hidden
            w-0 group-hover:w-32
            px-0 group-hover:px-3
            transition-all duration-200
            flex items-center
          "
                >
                    <input
                        type="range"
                        min={0}
                        max={100}
                        value={volumePct}
                        onChange={(e) => onVolumeChange?.(Number(e.target.value) / 100)}
                        disabled={!isReady}
                        aria-label="Volume"
                        className="volume-range w-full"
                    />
                </div>

                {/* Icon stays at the end (right side of pill) */}
                <button
                    type="button"
                    onClick={onToggleMute}
                    disabled={!isReady}
                    aria-label={isMuted ? "Unmute" : "Mute"}
                    className="
    inline-flex h-9 items-center justify-center
    rounded-full text-white/90 hover:bg-white/10
    active:scale-[0.98] disabled:opacity-50
    focus:outline-none px-2
  "
                >
                    {isMuted || volumePct === 0 ? <MutedIcon /> : <VolumeIcon />}
                    {!isMuted && volumePct > 0 && <VolumeWaves volume={volume} />}
                </button>
            </div>

            <div className="min-w-23 text-sm text-white/90 tabular-nums">
                {leftTimeText} <span className="text-white/60">/</span> {rightTimeText}
            </div>

            <div className="ml-auto flex items-center gap-2">
                <IconButton onClick={onOpenSettings} disabled={!isReady} ariaLabel="Settings">
                    <SettingsIcon />
                </IconButton>

                <IconButton onClick={onToggleFullscreen} disabled={!isReady} ariaLabel="Fullscreen">
                    <FullscreenIcon />
                </IconButton>
            </div>

            {/* Thin track + small thumb like the screenshot */}
            <style>{`
        .volume-range {
          -webkit-appearance: none;
          appearance: none;
          height: 22px;
          background: transparent;
          cursor: pointer;
        }

        .volume-range::-webkit-slider-runnable-track {
          height: 4px;
          border-radius: 999px;
          background: rgba(255,255,255,0.45);
        }
        .volume-range::-moz-range-track {
          height: 4px;
          border-radius: 999px;
          background: rgba(255,255,255,0.45);
        }

        .volume-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: rgba(255,255,255,0.95);
          margin-top: -3px;
        }
        .volume-range::-moz-range-thumb {
          width: 10px;
          height: 10px;
          border: none;
          border-radius: 999px;
          background: rgba(255,255,255,0.95);
        }

        .volume-range:focus { outline: none; }
      `}</style>
        </div>
    );
}

ControlsRow.propTypes = {
    isReady: PropTypes.bool.isRequired,
    isPlaying: PropTypes.bool.isRequired,
    onTogglePlay: PropTypes.func.isRequired,
    isMuted: PropTypes.bool.isRequired,
    volume: PropTypes.number.isRequired,
    onToggleMute: PropTypes.func.isRequired,
    onVolumeChange: PropTypes.func,
    leftTimeText: PropTypes.string.isRequired,
    rightTimeText: PropTypes.string.isRequired,
    onOpenSettings: PropTypes.func.isRequired,
    onToggleFullscreen: PropTypes.func.isRequired,
};
