/** GitSkin mark: an ink tile with a ring (the profile) and an accent dot (the skin). */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--ink)" />
      <circle cx="15" cy="17" r="7" fill="none" stroke="var(--ink-foreground)" strokeWidth="2.5" />
      <circle cx="23" cy="9" r="4" fill="var(--primary)" />
    </svg>
  );
}
