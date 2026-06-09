/**
 * FuturePath AI logo
 *
 * Meaning:
 *  - The outer ring = the horizon of possibilities (your future).
 *  - The diagonal path rising from bottom-left to top-right = the personal
 *    journey from where you are today to where you could be.
 *  - The four-pointed north star at the top-right = your guiding direction,
 *    discovered through the assessment.
 *  - The small dot at the bottom-left = the starting point — you, today.
 */
export function Logo({
  className = "",
  size = 28,
  withWordmark = false,
}: {
  className?: string;
  size?: number;
  withWordmark?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="FuturePath AI"
        role="img"
      >
        <defs>
          <linearGradient id="fp-ring" x1="0" y1="40" x2="40" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="hsl(220, 80%, 65%)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="hsl(265, 90%, 75%)" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="fp-path" x1="6" y1="34" x2="32" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="hsl(220, 90%, 70%)" />
            <stop offset="100%" stopColor="hsl(280, 95%, 78%)" />
          </linearGradient>
          <radialGradient id="fp-star" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#fff" />
            <stop offset="60%" stopColor="hsl(265, 95%, 80%)" />
            <stop offset="100%" stopColor="hsl(265, 95%, 80%)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* horizon ring */}
        <circle cx="20" cy="20" r="17" stroke="url(#fp-ring)" strokeWidth="1.2" />

        {/* rising path */}
        <path
          d="M8 32 C 14 28, 18 24, 22 18 S 28 10, 32 8"
          stroke="url(#fp-path)"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />

        {/* starting point */}
        <circle cx="8" cy="32" r="2.2" fill="hsl(220, 90%, 70%)" />

        {/* north star — guiding direction */}
        <g transform="translate(32 8)">
          <circle r="6" fill="url(#fp-star)" opacity="0.55" />
          <path
            d="M0 -5 L1.1 -1.1 L5 0 L1.1 1.1 L0 5 L-1.1 1.1 L-5 0 L-1.1 -1.1 Z"
            fill="#fff"
          />
        </g>
      </svg>

      {withWordmark && (
        <span className="font-display text-sm tracking-tight">
          FuturePath <span className="text-muted-foreground">AI</span>
        </span>
      )}
    </span>
  );
}
