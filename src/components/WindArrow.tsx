export function WindArrow({ deg }: { deg: number | null | undefined }) {
  if (deg == null) return null;
  return (
    <svg
      className="wind-arrow"
      viewBox="0 0 24 24"
      style={{ transform: `rotate(${deg + 180}deg)` }}
    >
      <path
        d="M12 2 L12 22 M12 2 L7 7 M12 2 L17 7"
        stroke="currentColor"
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
