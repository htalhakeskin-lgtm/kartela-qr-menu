import { qrShape } from "@/lib/qr";

/**
 * A QR code drawn with React (REQ-028): dark modules in currentColor on a background rect, so the
 * caller picks both from its tokens. Scanners need dark on light: keep the contrast high.
 */
export function QrCode({
  value,
  label,
  className = "",
  backgroundClassName = "fill-white",
}: {
  value: string;
  /** Read out instead of the pattern: what the code opens. */
  label: string;
  className?: string;
  backgroundClassName?: string;
}) {
  const { size, path } = qrShape(value);
  const box = `0 0 ${String(size)} ${String(size)}`;
  return (
    <svg
      viewBox={box}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className={className}
    >
      <rect width={size} height={size} className={backgroundClassName} />
      <path d={path} fill="currentColor" />
    </svg>
  );
}
