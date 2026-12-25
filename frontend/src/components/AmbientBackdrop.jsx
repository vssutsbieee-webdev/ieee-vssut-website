export default function AmbientBackdrop() {
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div className="ambient-backdrop__gradient" />
      <div className="ambient-backdrop__grid" />
      <div className="ambient-backdrop__glow" />
      <svg
        className="ambient-backdrop__traces"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
      >
        <g className="ambient-backdrop__layer ambient-backdrop__layer--far">
          <path
            d="M-40 160 H220 L260 120 H540 L580 160 H920"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M840 720 H1080 L1120 680 H1480"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle cx="260" cy="120" r="3.5" fill="currentColor" />
          <circle cx="580" cy="160" r="3.5" fill="currentColor" />
          <circle cx="1120" cy="680" r="3.5" fill="currentColor" />
        </g>
        <g className="ambient-backdrop__layer ambient-backdrop__layer--mid">
          <path
            d="M980 210 H1180 L1220 250 H1460"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path
            d="M-20 560 H180 L230 610 H460"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <circle cx="1220" cy="250" r="4" fill="currentColor" />
          <circle cx="230" cy="610" r="4" fill="currentColor" />
        </g>
      </svg>
    </div>
  );
}
