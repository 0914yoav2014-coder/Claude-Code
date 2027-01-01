/** Same look as the launch screen in index.html, so starting up is one continuous picture. */
export const Boot = () => (
  <div className="grid h-dvh place-items-center" role="status" aria-label="Loading">
    <svg viewBox="0 0 100 100" width="112" fill="none" aria-hidden>
      <circle cx="50" cy="50" r="38" stroke="var(--mark)" strokeWidth="11" strokeDasharray="28.609 5.5" transform="rotate(-85.854 50 50)" /><path d="M34.500 56.500 50 41l15.500 15.500" stroke="currentColor" strokeWidth="10.500" />
    </svg>
  </div>
)
