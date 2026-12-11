/** Logo mark: signal arcs that arrive complete on one side and fade out on the other. */
export default function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="48" r="5" fill="#de742f" />
      <g fill="none" strokeWidth="5" strokeLinecap="round">
        <path d="M23.5 39.5A12 12 0 0 1 32 36M32 36A12 12 0 0 1 40.5 39.5" stroke="#0644c7" />
        <path d="M16.4 32.4A22 22 0 0 1 32 26" stroke="#0644c7" />
        <path d="M32 26A22 22 0 0 1 47.6 32.4" stroke="#42aeca" strokeDasharray="1 8" />
        <path d="M9.4 25.4A32 32 0 0 1 32 16" stroke="#0644c7" />
        <path d="M32 16A32 32 0 0 1 54.6 25.4" stroke="#de742f" strokeDasharray="0.1 9" />
      </g>
    </svg>
  );
}
