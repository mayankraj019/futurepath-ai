import logoSrc from "@/assets/logo.png";

/**
 * FuturePath AI logo
 *
 * Meaning: a single rising arc — your personal journey from where you are
 * today — gradient-ascending toward a small guiding star at the top: the
 * future you're discovering. One stroke, one direction, one north star.
 */
export function Logo({
  className = "",
  size = 32,
  withWordmark = false,
  withAi = false,
}: {
  className?: string;
  size?: number;
  withWordmark?: boolean;
  withAi?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={`${logoSrc}?v=3`}
        alt="FuturePath"
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="object-contain select-none rounded-lg transition-transform hover:scale-105"
        draggable={false}
      />
      {withWordmark && (
        <span className="font-display text-lg font-medium tracking-tight text-foreground flex items-center gap-1.5">
          FuturePath{withAi && <span className="text-muted-foreground font-normal"> AI</span>}
        </span>
      )}
    </span>
  );
}
