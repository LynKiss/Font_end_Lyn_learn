// Logo mark riêng cho Web_Lyn: badge "learning orbit" + monogram WL (SVG, không emoji).
export function LogoMark({ className = '', size = 36 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      role="img"
      aria-label="Web_Lyn"
      className={className}
    >
      <defs>
        <linearGradient id="wl-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2563eb" />
          <stop offset="1" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="9" fill="url(#wl-grad)" />
      {/* orbit */}
      <ellipse
        cx="20"
        cy="20"
        rx="13"
        ry="6.4"
        transform="rotate(-32 20 20)"
        stroke="white"
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      <circle cx="30.5" cy="13.5" r="2" fill="#fbbf24" />
      {/* monogram */}
      <path
        d="M11 13.5l2.4 12.8 3-9.2 3 9.2 2.4-12.8"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}
