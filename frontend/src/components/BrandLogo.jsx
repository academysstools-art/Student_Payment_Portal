const SOURCES = {
  full: "/brand/nxtwave-logo.png",
  nxt: "/brand/nxtwave-nxt.png",
};

/**
 * Official NxtWave lockups.
 * - full: stacked NXT / WAVE (light background art)
 * - nxt: compact NXT wordmark (dark art)
 */
export default function BrandLogo({
  variant = "full",
  alt = "NxtWave",
  className = "h-10 w-auto",
  decorative = false,
}) {
  return (
    <img
      src={SOURCES[variant] || SOURCES.full}
      alt={decorative ? "" : alt}
      aria-hidden={decorative ? "true" : undefined}
      className={className}
      draggable={false}
    />
  );
}
