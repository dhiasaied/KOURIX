/** KOURIX mark: the oval bowl with a red pitch at its heart. */
export function Mark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <ellipse cx="32" cy="32" rx="27" ry="19" fill="none" stroke="currentColor" strokeWidth="5" />
      <ellipse cx="32" cy="32" rx="13" ry="8" fill="#e70013" />
    </svg>
  );
}
