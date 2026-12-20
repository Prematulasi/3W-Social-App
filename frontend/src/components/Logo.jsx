export default function Logo({ size = 34, text = true }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#4f8cff" />
            <stop offset="1" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="8" fill="url(#lg)" />
        <ellipse cx="24" cy="24" rx="19" ry="7.5" fill="none" stroke="url(#lg)" strokeWidth="2.5" transform="rotate(-25 24 24)" />
        <circle cx="39" cy="15" r="3" fill="#e9edff" />
      </svg>
      {text && <span className="logo-text">Orbit Social</span>}
    </span>
  );
}
