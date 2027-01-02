import Link from "@/components/StudioLink";
import type { SkinRecord } from "@/types/skin";

export function SkinPreviewCard({
  skin,
  username,
  mode,
  lead = false,
}: {
  skin: SkinRecord;
  username: string;
  mode: "dark" | "light";
  lead?: boolean;
}) {
  const isFree = skin.priceCents === 0;
  const priceLabel = isFree ? "Free" : `$${(skin.priceCents / 100).toFixed(2)}`;
  const user = encodeURIComponent(username || "Biltu-Samanta");
  const previewSrc = `/api/render?slug=${encodeURIComponent(skin.slug)}&username=${user}&block=${skin.scene ? "scene" : "blk-hero"}&mode=${mode}`;
  const detailHref = `/skins/${encodeURIComponent(skin.slug)}?username=${user}`;

  if (lead) {
    return (
      <article className="grid gap-6 border-b border-border pb-10 lg:col-span-3 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-center lg:gap-10">
        <Link
          href={detailHref}
          className={`block overflow-hidden rounded-[4px] border border-border p-3 transition-colors hover:border-foreground ${
            mode === "dark" ? "skin-stage-dark" : "skin-stage"
          }`}
        >
          <img
            src={previewSrc}
            alt={`${skin.name} preview for ${username}`}
            fetchPriority="high"
            className="aspect-[16/10] w-full rounded-[2px] object-cover object-top"
          />
        </Link>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="meta-chip meta-chip-active">Spotlight</span>
            <span>{skin.category}</span>
            <span className="ml-auto font-mono text-foreground">{priceLabel}</span>
          </div>

          <h3 className="text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl">
            <Link href={detailHref} className="hover:text-primary transition-colors">
              {skin.name}
            </Link>
          </h3>

          <p className="max-w-[54ch] text-[15px] leading-relaxed text-muted-foreground">
            {skin.tagline}
          </p>

          <p className="text-xs text-muted-foreground">
            Designed by {skin.authorName}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href={detailHref} className="btn btn-ink">
              {isFree ? "Preview and export" : `Preview (${priceLabel})`}
            </Link>
            <Link
              href={`/builder?skin=${encodeURIComponent(skin.slug)}&username=${user}`}
              className="text-sm font-medium text-foreground underline decoration-border underline-offset-4 hover:decoration-primary hover:text-primary"
            >
              Edit in Studio
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col border-b border-border pb-6">
      <Link
        href={detailHref}
        className={`block overflow-hidden rounded-[4px] border border-border p-2 transition-colors hover:border-foreground ${
          mode === "dark" ? "skin-stage-dark" : "skin-stage"
        }`}
      >
        <img
          src={previewSrc}
          alt={`${skin.name} preview for ${username}`}
          loading="lazy"
          className="aspect-[16/10] w-full rounded-[2px] object-cover object-top"
        />
      </Link>

      <div className="mt-3.5 flex items-baseline justify-between gap-3">
        <h3 className="truncate text-[17px] font-semibold tracking-tight text-foreground">
          <Link href={detailHref} className="hover:text-primary transition-colors">
            {skin.name}
          </Link>
        </h3>
        <span className={`shrink-0 font-mono text-xs ${isFree ? "text-muted-foreground" : "font-medium text-primary"}`}>
          {priceLabel}
        </span>
      </div>

      <p className="mt-1 line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">
        {skin.tagline}
      </p>

      <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs">
        <span className="text-muted-foreground">{skin.category}</span>
        <div className="flex items-center gap-4">
          <Link
            href={`/builder?skin=${encodeURIComponent(skin.slug)}&username=${user}`}
            className="text-muted-foreground hover:text-foreground"
          >
            Remix
          </Link>
          <Link href={detailHref} className="font-medium text-primary hover:underline underline-offset-4">
            Open
          </Link>
        </div>
      </div>
    </article>
  );
}
