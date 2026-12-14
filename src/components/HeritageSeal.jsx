export function TempleArchBackdrop() {
  return (
    <svg
      className="temple-arch-backdrop"
      viewBox="0 0 460 560"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="arch-gold" x1="230" y1="10" x2="230" y2="550" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f6dc9b" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#d9b25f" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#d9b25f" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* Outer South Indian Gopuram / Torana Arch */}
      <path
        d="M36 540 V230 C36 122 120 42 230 16 C340 42 424 122 424 230 V540"
        stroke="url(#arch-gold)"
        strokeWidth="1.25"
      />
      {/* Inner Scalloped Temple Cusped Arch */}
      <path
        d="M64 540 V240 C64 152 134 80 230 56 C326 80 396 152 396 240 V540"
        stroke="url(#arch-gold)"
        strokeWidth="0.9"
        strokeDasharray="4 6"
      />
      {/* Kalash Crown Finial */}
      <path
        d="M230 4 L236 16 L230 28 L224 16 Z"
        fill="#f6dc9b"
        fillOpacity="0.45"
      />
      <circle cx="230" cy="40" r="3" fill="#d9b25f" fillOpacity="0.55" />
    </svg>
  );
}

export function HeritageSeal({ size = 112 }) {
  return (
    <div
      className="heritage-seal"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 140 140" width={size} height={size} className="heritage-seal-ring">
        <defs>
          <path
            id="grt-seal-circle"
            d="M 70, 70 m -50, 0 a 50,50 0 1,1 100,0 a 50,50 0 1,1 -100,0"
          />
        </defs>
        <circle
          cx="70"
          cy="70"
          r="64"
          fill="var(--surface-glass)"
          stroke="var(--line-strong)"
          strokeWidth="1"
        />
        <text
          fill="var(--gold-bright)"
          fontSize="9.6"
          fontWeight="600"
          letterSpacing="2.9"
        >
          <textPath href="#grt-seal-circle" startOffset="0%">
            EST. 1964 · CHENNAI · BIS 916 HUID ·
          </textPath>
        </text>
      </svg>
      <div className="heritage-seal-core">
        <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', fontSize: '1.05rem', color: 'var(--gold-bright)' }}>
          62+
        </span>
        <span style={{ fontSize: '0.58rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--muted)' }}>
          Years
        </span>
      </div>
    </div>
  );
}
