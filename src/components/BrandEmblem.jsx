export function BrandEmblem({ size = 34, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="grt-gold-emblem" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b88b3a" />
          <stop offset="50%" stopColor="#d9b25f" />
          <stop offset="100%" stopColor="#f6dc9b" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" stroke="url(#grt-gold-emblem)" strokeWidth="1.5" strokeOpacity="0.55" />
      <path
        d="M32 10L39.5 24.5L54 32L39.5 39.5L32 54L24.5 39.5L10 32L24.5 24.5L32 10Z"
        stroke="url(#grt-gold-emblem)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M32 18C35.5 24 40 28.5 46 32C40 35.5 35.5 40 32 46C28.5 40 24 35.5 18 32C24 28.5 28.5 24 32 18Z"
        fill="url(#grt-gold-emblem)"
        fillOpacity="0.22"
      />
      <circle cx="32" cy="32" r="5" fill="url(#grt-gold-emblem)" />
    </svg>
  );
}
