import Link from "@/components/StudioLink";
import { ArrowUpRight, Wand2 } from "lucide-react";
import type { SkinRecord } from "@/types/skin";

export function SkinPreviewCard({
  skin,
  username,
  mode,
}: {
  skin: SkinRecord;
  username: string;
  mode: "dark" | "light";
}) {
  const isFree = skin.priceCents === 0;
  const priceLabel = isFree ? "Free" : `$${(skin.priceCents / 100).toFixed(2)}`;
  const user = encodeURIComponent(username || "Biltu-Samanta");
  const previewSrc = `/api/render?slug=${encodeURIComponent(skin.slug)}&username=${user}&block=${skin.scene ? "scene" : "blk-hero"}&mode=${mode}`;
  const detailHref = `/skins/${encodeURIComponent(skin.slug)}?username=${user}`;

  return (
    <article className="group flex flex-col">
      <Link
        href={detailHref}
        className={`relative block overflow-hidden rounded-xl border border-border p-2 transition-colors group-hover:border-foreground ${mode === "dark" ? "skin-stage-dark" : "skin-stage"}`}
      >
        <img
          src={previewSrc}
          alt={`${skin.name} live preview for ${username}`}
          loading="lazy"
          className="aspect-[16/10] w-full rounded-lg object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
        />
        {skin.featured && <span className="tag tag-accent absolute left-4 top-4">Featured</span>}
      </Link>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
        <h3 className="truncate font-display text-2xl leading-tight">{skin.name}</h3>
        <span className={`font-mono text-sm ${isFree ? "text-muted-foreground" : "font-medium text-primary"}`}>{priceLabel}</span>
      </div>
      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{skin.tagline}</p>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        <span className="tag">{skin.category}</span>
        <span>by {skin.authorName}</span>
        <span aria-hidden="true">·</span>
        <span>{skin.salesCount} uses</span>
      </div>

      <div className="mt-4 flex gap-2">
        <Link href={detailHref} className="btn btn-ink btn-sm flex-1">
          {isFree ? "Preview & export" : `Preview · ${priceLabel}`}
          <ArrowUpRight className="h-4 w-4" />
        </Link>
        <Link href={`/builder?skin=${encodeURIComponent(skin.slug)}`} title="Edit this skin in the studio" className="btn btn-line btn-sm">
          <Wand2 className="h-4 w-4" />
          Remix
        </Link>
      </div>
    </article>
  );
}
