export default function VolumeWaves({ volume }) {
    // volume: 0..1
    const level =
        volume === 0 ? 0 :
            volume < 0.34 ? 1 :
                volume < 0.67 ? 2 :
                    3;

    return (
        <div className="ml-1 flex items-center gap-[2px]">
            {[1, 2, 3].map((i) => (
                <span
                    key={i}
                    className={`
            block w-[2px] rounded-full transition-all
            ${level >= i ? "bg-white/90" : "bg-white/20"}
          `}
                    style={{
                        height: `${6 + i * 3}px`, // גבהים מדורגים
                    }}
                />
            ))}
        </div>
    );
}
