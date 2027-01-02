import StudioLink from './StudioLink';
import { BrandMark } from './BrandMark';

export function Navbar() {
  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <StudioLink href="/" className="flex shrink-0 items-center gap-2.5" title="GitSkin home">
          <BrandMark className="h-6 w-6" />
          <span className="hidden text-[15px] font-semibold tracking-tight text-foreground sm:inline">GitSkin</span>
        </StudioLink>
        <nav aria-label="Main" className="flex min-w-0 items-center sm:ml-4">
          <StudioLink href="/" className="nav-link">Marketplace</StudioLink>
          <StudioLink href="/builder" className="nav-link">Studio</StudioLink>
          <StudioLink href="/admin" className="nav-link">Dashboard</StudioLink>
        </nav>
        <div className="ml-auto shrink-0">
          <StudioLink href="/builder" className="btn btn-ink btn-sm">Open Studio</StudioLink>
        </div>
      </div>
    </header>
  );
}
