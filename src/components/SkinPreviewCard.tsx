"use client";

import Link from "next/link";
import { ArrowUpRight, Sparkles, Wand2 } from "lucide-react";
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
  const priceLabel = isFree ? "FREE" : `$${(skin.priceCents / 100).toFixed(2)}`;
  const previewSrc = skin.scene
    ? `/api/render?slug=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(
        username || "Biltu-Samanta"
      )}&block=scene&mode=${mode}`
    : `/api/render?slug=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(
        username || "Biltu-Samanta"
      )}&block=blk-hero&mode=${mode}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0c1218] transition hover:border-emerald-400/45 hover:shadow-xl hover:shadow-emerald-500/10">
      <Link
        href={`/skins/${encodeURIComponent(skin.slug)}?username=${encodeURIComponent(username || "Biltu-Samanta")}`}
        className={`relative block overflow-hidden border-b border-white/[0.08] p-3 ${
          mode === "dark" ? "bg-[#0d1117]" : "bg-white"
        }`}
      >
        {/* Real compiled SVG served live from our Next.js /api/render route */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={previewSrc}
          alt={`${skin.name} live preview for ${username}`}
          className={`${skin.scene ? "aspect-[16/7.6] object-cover object-top" : "h-auto"} w-full rounded-lg transition duration-300 group-hover:scale-[1.015]`}
        />
        {skin.scene && (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 h-10 rounded-b-lg bg-gradient-to-t from-[#0c1218]/90 via-[#0c1218]/35 to-transparent" />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center gap-1.5">
          {skin.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-0.5 text-[10px] font-bold text-[#031510]">
              <Sparkles className="h-2.5 w-2.5" /> FEATURED
            </span>
          )}
          <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-mono font-semibold uppercase text-slate-300">
            {skin.category}
          </span>
        </div>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-white">{skin.name}</h3>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">{skin.tagline}</p>
          </div>
          <span
            className={`shrink-0 rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${
              isFree
                ? "border border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                : "border border-cyan-400/30 bg-cyan-500/15 text-cyan-300"
            }`}
          >
            {priceLabel}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-slate-500">
          <span>
            {skin.blocks.filter((b) => b.visible).length} blocks · by {skin.authorName}
          </span>
          <span>{skin.salesCount} uses</span>
        </div>

        <div className="mt-4 flex gap-2 pt-3 border-t border-white/[0.07]">
          <Link
            href={`/skins/${encodeURIComponent(skin.slug)}?username=${encodeURIComponent(username || "Biltu-Samanta")}`}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-400 px-3 py-2 text-xs font-bold text-[#031510] hover:bg-emerald-300 transition"
          >
            {isFree ? "Preview & Export" : `Preview · ${priceLabel}`}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/builder?skin=${encodeURIComponent(skin.slug)}`}
            title="Remix & edit inside Drag-and-Drop Builder"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/40 hover:text-cyan-300 transition"
          >
            <Wand2 className="h-3.5 w-3.5" />
            Remix
          </Link>
        </div>
      </div>
    </article>
  );
}
