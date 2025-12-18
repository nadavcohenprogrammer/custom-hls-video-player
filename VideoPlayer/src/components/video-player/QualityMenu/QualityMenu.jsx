import PropTypes from "prop-types";

export default function QualityMenu({
    open,
    options = [],
    selectedLevel = -1, // -1 = Auto
    onSelect,
    isFake = false,
}) {
    if (!open) return null;

    return (
        <div
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-16 right-4 z-50 w-52 overflow-hidden rounded-xl bg-zinc-900/95 shadow-xl ring-1 ring-white/10 backdrop-blur"
            role="menu"
            aria-label="Quality menu"
        >
            <button
                type="button"
                onClick={() => onSelect(-1)}
                className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-white/10 ${selectedLevel === -1 ? "text-white" : "text-zinc-300"
                    }`}
                role="menuitem"
            >
                <span>Auto</span>
                {selectedLevel === -1 ? <span className="text-xs text-zinc-300">✓</span> : null}
            </button>

            <div className="h-px bg-white/10" />

            {options.map((opt) => {
                const isActive = selectedLevel === opt.levelIndex;

                return (
                    <button
                        key={`${opt.levelIndex}-${opt.label}`}
                        type="button"
                        onClick={() => onSelect(opt.levelIndex)}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-white/10 ${isActive ? "text-white" : "text-zinc-300"
                            }`}
                        role="menuitem"
                    >
                        <span>{opt.label}</span>
                        {isActive ? <span className="text-xs text-zinc-300">✓</span> : null}
                    </button>
                );
            })}

            {isFake ? (
                <div className="px-3 py-2 text-[11px] leading-4 text-zinc-400">
                    Quality switching is available only on multi-quality HLS streams.
                </div>
            ) : null}
        </div>
    );
}

QualityMenu.propTypes = {
    open: PropTypes.bool.isRequired,
    options: PropTypes.arrayOf(
        PropTypes.shape({
            levelIndex: PropTypes.number.isRequired,
            label: PropTypes.string.isRequired,
        })
    ),
    selectedLevel: PropTypes.number,
    onSelect: PropTypes.func.isRequired,
    isFake: PropTypes.bool,
};

QualityMenu.defaultProps = {
    options: [],
    selectedLevel: -1,
    isFake: false,
};
