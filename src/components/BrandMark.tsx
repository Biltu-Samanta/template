/** GitSkin mark: crisp drafted frame with offset cobalt corner square. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="4" fill="var(--ink)" />
      <rect x="6" y="7" width="14" height="18" rx="1.5" fill="none" stroke="var(--ink-foreground)" strokeWidth="2" />
      <rect x="17" y="13" width="9" height="12" rx="1.5" fill="var(--primary)" />
    </svg>
  );
}
