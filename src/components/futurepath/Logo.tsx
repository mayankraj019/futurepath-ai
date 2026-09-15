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
  size = 34,
  withWordmark = false,
}: {
  className?: string;
  size?: number;
  withWordmark?: boolean;
}) {
  const scaledSize = Math.round(size * 1.2);
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src={logoSrc}
        alt="FuturePath AI"
        width={scaledSize}
        height={scaledSize}
        style={{ width: scaledSize, height: scaledSize }}
        className="object-contain select-none rounded-full drop-shadow-[0_0_10px_rgba(255,255,255,0.3)] filter brightness-110 contrast-105 transition-all hover:scale-105"
        draggable={false}
      />
      {withWordmark && (
        <span className="font-display text-base font-medium tracking-tight">
          FuturePath <span className="text-muted-foreground font-normal">AI</span>
        </span>
      )}
    </span>
  );
}
