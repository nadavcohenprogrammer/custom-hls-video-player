export default function MutedIcon() {
    return (
        <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
        >
            {/* speaker */}
            <path
                d="M5 9v6h3l4 3V6l-4 3H5Z"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* X */}
            <path
                d="M15 9l5 5"
                strokeWidth="1.6"
                strokeLinecap="round"
            />
            <path
                d="M20 9l-5 5"
                strokeWidth="1.6"
                strokeLinecap="round"
            />
        </svg>
    );
}
