import { useId } from "react";

/**
 * The SHV mark: an outer diamond that turns slowly and an inner diamond that pulses.
 * The motion stops for visitors who ask for reduced motion (see .shv-mark in index.css).
 */
const ShvMark = ({ size = 22, className = "" }: { size?: number; className?: string }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`shv-mark shrink-0 ${className}`}>
      <defs>
        <linearGradient id={`shv-g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0A23B" />
          <stop offset="1" stopColor="#D9512B" />
        </linearGradient>
      </defs>
      <g className="shv-mark-ring">
        <path d="M32 5 L59 32 L32 59 L5 32 Z" fill="none" stroke={`url(#shv-g-${id})`} strokeWidth="5" strokeLinejoin="round" />
      </g>
      <path className="shv-mark-core" d="M32 19 L45 32 L32 45 L19 32 Z" fill={`url(#shv-g-${id})`} />
    </svg>
  );
};

export default ShvMark;
