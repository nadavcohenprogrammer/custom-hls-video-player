import { useMemo, useRef, useState } from "react";
import PropTypes from "prop-types";
import { clamp, formatTime } from "../utils";

function findChapterAtTime(chapters, t) {
    if (!Array.isArray(chapters) || chapters.length === 0) return null;
    return (
        chapters.find(
            (c) =>
                Number.isFinite(c.start) &&
                Number.isFinite(c.end) &&
                t >= c.start &&
                t <= c.end
        ) || null
    );
}

export default function TimelineStatic({
    seekPct,
    onSeekStart,
    onSeekMove,
    onSeekEnd,
    isReady,
    duration = 0,
    chapters = [],
}) {
    const barRef = useRef(null);

    const [isDragging, setIsDragging] = useState(false);
    const [hover, setHover] = useState(null);
    // hover = { x, pct, label }

    const progressPct = useMemo(() => clamp(seekPct ?? 0, 0, 100), [seekPct]);

    const currentTime = useMemo(() => {
        if (!Number.isFinite(duration) || duration <= 0) return 0;
        return (progressPct / 100) * duration;
    }, [progressPct, duration]);

    // ✅ Segments: משתמשים ב-flexGrow לפי אורך הפרק (שניות)
    // זה פותר בעיית "אחוזים + gap" שגורמת לגלישה.
    const segments = useMemo(() => {
        const valid =
            Array.isArray(chapters) &&
            chapters
                .filter(
                    (c) =>
                        Number.isFinite(c.start) &&
                        Number.isFinite(c.end) &&
                        c.end > c.start
                )
                .map((c) => ({
                    title: c.title,
                    start: c.start,
                    end: c.end,
                    len: c.end - c.start,
                }));

        if (valid && valid.length) return valid;

        // fallback: אם אין chapters תקינים — segment אחד לכל הוידאו
        if (Number.isFinite(duration) && duration > 0) {
            return [{ title: "", start: 0, end: duration, len: duration }];
        }
        return [{ title: "", start: 0, end: 1, len: 1 }];
    }, [chapters, duration]);

    function rectFromEl() {
        const el = barRef.current;
        if (!el) return null;
        return el.getBoundingClientRect();
    }

    function pctFromClientX(clientX) {
        const rect = rectFromEl();
        if (!rect) return 0;
        const width = rect.width || 1;
        return clamp(((clientX - rect.left) / width) * 100, 0, 100);
    }

    function xFromClientX(clientX) {
        const rect = rectFromEl();
        if (!rect) return 0;
        return clamp(clientX - rect.left, 0, rect.width);
    }

    function buildLabelFromPct(pct) {
        if (!Number.isFinite(duration) || duration <= 0) return "--:--";
        const t = (clamp(pct, 0, 100) / 100) * duration;
        const ch = findChapterAtTime(chapters, t);
        return ch ? `${formatTime(t)} · ${ch.title}` : formatTime(t);
    }

    function updateHover(clientX) {
        const rect = rectFromEl();
        if (!rect) return;

        const pct = pctFromClientX(clientX);
        const x = xFromClientX(clientX);
        const label = buildLabelFromPct(pct);

        setHover({ x, pct, label });
    }

    function handlePointerDown(e) {
        if (!isReady) return;
        e.preventDefault();

        const pct = pctFromClientX(e.clientX);
        setIsDragging(true);

        onSeekStart?.(pct);
        onSeekMove?.(pct);

        updateHover(e.clientX);

        e.currentTarget.setPointerCapture?.(e.pointerId);
    }

    function handlePointerMove(e) {
        if (!isReady) return;

        updateHover(e.clientX);

        if (!isDragging) return;
        onSeekMove?.(pctFromClientX(e.clientX));
    }

    function endDrag(e) {
        if (!isDragging) return;

        const pct = pctFromClientX(e.clientX);
        setIsDragging(false);
        onSeekEnd?.(pct);

        e.currentTarget.releasePointerCapture?.(e.pointerId);
    }

    function handlePointerLeave() {
        if (isDragging) return;
        setHover(null);
    }

    return (
        <div className="flex-1 px-2">
            <div className="relative pt-8">
                {/* Tooltip */}
                {hover && (
                    <div
                        className="pointer-events-none absolute top-0 z-50 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-2 py-1 text-xs text-white"
                        style={{ left: hover.x }}
                    >
                        {hover.label}
                        <div className="absolute left-1/2 top-full h-2 w-2 -translate-x-1/2 -translate-y-1 rotate-45 bg-black/80" />
                    </div>
                )}

                {/* Bar */}
                <div
                    ref={barRef}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    onPointerLeave={handlePointerLeave}
                    className={`relative w-full ${isReady ? "cursor-pointer" : "opacity-60"}`}
                    role="slider"
                    aria-valuenow={Math.round(progressPct)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    {/* Track (segments עם gap) */}
                    <div className="flex h-1.25 w-full items-center gap-0.75">
                        {segments.map((seg, idx) => {
                            const segLen = seg.len || 1;

                            // כמה מתוך הפרק הזה מלא?
                            let filled = 0;
                            if (currentTime <= seg.start) filled = 0;
                            else if (currentTime >= seg.end) filled = 100;
                            else filled = ((currentTime - seg.start) / segLen) * 100;

                            return (
                                <div
                                    key={`${idx}-${seg.start}-${seg.end}`}
                                    className="relative h-full overflow-hidden rounded-full bg-white/35"
                                    style={{ flexGrow: segLen, flexBasis: 0 }}
                                >
                                    <div
                                        className="absolute inset-y-0 left-0 bg-white"
                                        style={{ width: `${clamp(filled, 0, 100)}%` }}
                                    />
                                </div>
                            );
                        })}
                    </div>

                    {/* Thumb */}
                    <div
                        className="absolute top-1/2 h-1 w-4.5 -translate-y-1/2 rounded-[1px] rotate-90 bg-white"
                        style={{ left: `calc(${progressPct}% - 5px)` }}
                        aria-hidden="true"
                    />
                </div>
            </div>
        </div>
    );
}

TimelineStatic.propTypes = {
    seekPct: PropTypes.number.isRequired,
    onSeekStart: PropTypes.func,
    onSeekMove: PropTypes.func,
    onSeekEnd: PropTypes.func,
    isReady: PropTypes.bool.isRequired,
    duration: PropTypes.number,
    chapters: PropTypes.arrayOf(
        PropTypes.shape({
            title: PropTypes.string.isRequired,
            start: PropTypes.number.isRequired,
            end: PropTypes.number.isRequired,
        })
    ),
};

TimelineStatic.defaultProps = {
    duration: 0,
    chapters: [],
};
