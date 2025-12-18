export default function PauseIcon({ className = "h-4 w-4", ...props }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className={className}
            fill="currentColor"
            {...props}
        >
            <path d="M6 5h4v14H6V5zm8 0h4v14h-4V5z" />
        </svg>
    );
}
