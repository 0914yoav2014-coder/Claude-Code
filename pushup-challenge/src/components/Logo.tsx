/** Same mark as the app icon (scripts/generate-assets.mjs). */
export const Logo = ({ size = 40 }: { size?: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} fill="none" aria-hidden className="shrink-0">
    <circle cx="50" cy="50" r="43" stroke="var(--mark)" strokeWidth="13" strokeDasharray="32.1 6.5" transform="rotate(-85.7 50 50)" />
    <path d="M32 57.500 50 39.500l18 18" stroke="currentColor" strokeWidth="12" />
  </svg>
)
