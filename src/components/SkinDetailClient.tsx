"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Code2, Moon, Search, ShoppingBag, Sun, Wand2 } from "lucide-react";
import type { GitHubProfileData, SkinRecord } from "@/types/skin";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { compileFullSkinSvg, compileReadmeMarkdown } from "@/lib/svg-compiler";
import { ReadmeExportModal } from "./ReadmeExportModal";

export function SkinDetailClient({
  skin,
  initialStats,
}: {
  skin: SkinRecord;
  initialStats: GitHubProfileData;
}) {
  const [username, setUsername] = useState(initialStats.username);
  const [stats, setStats] = useState(initialStats);
  const [mode, setMode] = useState<"dark" | "light">("dark");
  const [loading, setLoading] = useState(false);
  const [unlocked, setUnlocked] = useState(skin.priceCents === 0);
  const [checkingOut, setCheckingOut] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const isFree = skin.priceCents === 0;
  const priceLabel = isFree ? "FREE" : `$${(skin.priceCents / 100).toFixed(2)}`;
  const origin = typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:3000";

  const fullSvg = useMemo(
    () =>
      skin.scene
        ? compileSceneSvg(skin.scene, stats, { title: skin.name })
        : compileFullSkinSvg(skin, stats, mode),
    [skin, stats, mode]
  );
  const readmeCode = useMemo(
    () =>
      skin.scene
        ? `<p align="center">\n  <a href="https://github.com/${encodeURIComponent(stats.username)}">\n    <img src="${origin}/api/render?slug=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(stats.username)}&block=scene" width="100%" alt="${skin.name}" />\n  </a>\n</p>\n`
        : compileReadmeMarkdown(skin, stats.username, origin),
    [skin, stats.username, origin]
  );

  async function switchUser(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().replace(/^@/, "");
    if (!u) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/github/${encodeURIComponent(u)}`);
      if (res.ok) setStats((await res.json()) as GitHubProfileData);
    } finally {
      setLoading(false);
    }
  }

  async function handleUnlockOrBuy() {
    setCheckingOut(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skinId: skin.id }),
      });
      if (res.ok) {
        setUnlocked(true);
        setExportOpen(true);
      }
    } finally {
      setCheckingOut(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-emerald-300"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Marketplace
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Full Live Preview */}
        <div
          className={`overflow-hidden rounded-2xl border border-white/10 p-5 shadow-2xl ${
            mode === "dark" ? "bg-[#0d1117]" : "bg-white"
          }`}
        >
          {skin.scene ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/render?slug=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(
                stats.username
              )}&block=scene&mode=${mode}`}
              alt={skin.name}
              className="mx-auto block h-auto w-full max-w-[860px]"
            />
          ) : (
            <div className="space-y-3">
              {skin.blocks
                .filter((b) => b.visible)
                .map((blk) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={`${blk.id}-${mode}-${stats.username}`}
                    src={`/api/render?slug=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(
                      stats.username
                    )}&block=${encodeURIComponent(blk.id)}&mode=${mode}`}
                    alt={blk.label}
                    className="mx-auto block h-auto w-full max-w-[860px]"
                  />
                ))}
            </div>
          )}
        </div>

        {/* Sticky Sidebar Controls */}
        <aside className="h-fit space-y-4 rounded-2xl border border-white/10 bg-[#0c1218] p-5 lg:sticky lg:top-20">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] uppercase text-cyan-300">
                {skin.category}
              </span>
              <h1 className="mt-2 text-2xl font-bold text-white">{skin.name}</h1>
            </div>
            <span className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-sm font-bold text-emerald-300">
              {priceLabel}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">{skin.tagline}</p>

          <form onSubmit={switchUser} className="space-y-1.5 pt-2 border-t border-white/10">
            <span className="text-[11px] font-mono text-slate-400">Preview with GitHub user</span>
            <div className="flex gap-1.5">
              <div className="flex flex-1 items-center gap-1 rounded-xl border border-white/15 bg-[#060a0e] px-2.5 py-1.5">
                <span className="font-mono text-xs text-emerald-400">@</span>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-transparent font-mono text-xs text-white outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="rounded-xl border border-white/15 bg-white/5 px-3 text-slate-200 hover:bg-white/10 cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>

          <div className="flex gap-1.5">
            {(["dark", "light"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold capitalize cursor-pointer ${
                  mode === m
                    ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                    : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                {m === "dark" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                {m}
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            {unlocked ? (
              <button
                onClick={() => setExportOpen(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-2.5 text-sm font-bold text-[#031510] hover:bg-emerald-300 cursor-pointer"
              >
                <Code2 className="h-4 w-4" />
                Copy README &amp; SVG
              </button>
            ) : (
              <button
                disabled={checkingOut}
                onClick={handleUnlockOrBuy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-2.5 text-sm font-bold text-[#031510] hover:bg-emerald-300 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                {checkingOut ? "Unlocking…" : `Demo Buy · ${priceLabel}`}
              </button>
            )}

            <Link
              href={`/builder?skin=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(stats.username)}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Remix in Drag-and-Drop Builder
            </Link>
          </div>

          <div className="space-y-1.5 border-t border-white/10 pt-3 text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              {skin.blocks.filter((b) => b.visible).length} animated SVG blocks
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Auto dark &amp; light &lt;picture&gt; export
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              Author: {skin.authorName} · {skin.salesCount} uses
            </div>
            {!isFree && !unlocked && (
              <p className="pt-1 text-[10px] text-amber-300/90">
                Demo checkout logs to orders.json; connect Stripe/Razorpay for real payouts.
              </p>
            )}
          </div>
        </aside>
      </div>

      <ReadmeExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        skinName={skin.name}
        readmeCode={readmeCode}
        svgCode={fullSvg}
        jsonCode={JSON.stringify(skin, null, 2)}
      />
    </div>
  );
}
