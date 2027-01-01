"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Code2, Moon, Rocket, Search, Sparkles, Sun, Wand2 } from "lucide-react";
import type { SkinRecord } from "@/types/skin";
import { SkinPreviewCard } from "./SkinPreviewCard";

const CATEGORIES = ["All", "Terminal", "Studio", "Hardware", "Minimal", "Custom"] as const;

export function MarketplaceClient({ initialSkins }: { initialSkins: SkinRecord[] }) {
  const [username, setUsername] = useState("Biltu-Samanta");
  const [draftUser, setDraftUser] = useState("Biltu-Samanta");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [mode, setMode] = useState<"dark" | "light">("dark");

  const filtered = useMemo(() => {
    return initialSkins.filter((s) => category === "All" || s.category === category);
  }, [initialSkins, category]);

  function applyUser(e: React.FormEvent) {
    e.preventDefault();
    setUsername(draftUser.trim().replace(/^@/, "") || "Biltu-Samanta");
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section (GitSkins vibe: subtle grid, live username input, clean SaaS polish) */}
      <section className="hero-perspective relative overflow-hidden border-b border-white/[0.08] py-16 md:py-22">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-emerald-500/12 blur-3xl" />
        <div className="relative mx-auto max-w-5xl px-5 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-[11px] font-semibold text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            100% Free-Tier Stack · Next.js + Clerk + Live SVG Compiler
          </div>

          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Your GitHub,{" "}
            <span className="bg-gradient-to-r from-emerald-300 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
              designed like Canva.
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Preview animated GitHub profile skins live with any username, drag &amp; drop custom skins
            in the free visual Studio Builder, auto-compile to GitHub-safe SVG/README code, and publish
            straight to the marketplace.
          </p>

          {/* Live Username Preview Bar */}
          <form
            onSubmit={applyUser}
            className="mx-auto mt-8 flex max-w-xl items-center gap-2 rounded-2xl border border-white/15 bg-[#0c1218]/95 p-2 shadow-2xl shadow-emerald-500/10 backdrop-blur"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-4 w-4 text-emerald-400 shrink-0" />
              <span className="font-mono text-sm text-slate-500">@</span>
              <input
                value={draftUser}
                onChange={(e) => setDraftUser(e.target.value)}
                placeholder="Enter GitHub username"
                className="w-full bg-transparent font-mono text-sm text-white outline-none placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-[#031510] hover:bg-emerald-300 transition cursor-pointer"
            >
              Preview Live
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/builder?username=${encodeURIComponent(username)}`}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition"
            >
              <Wand2 className="h-3.5 w-3.5" />
              Open Drag-and-Drop Builder
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-white/[0.08] transition"
            >
              Manage Marketplace (Admin)
            </Link>
          </div>
        </div>
      </section>

      {/* 3-Step Workflow Banner */}
      <section className="mx-auto max-w-7xl px-5 pt-12">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              num: "01",
              icon: Wand2,
              title: "Design Visually (Canva-style)",
              desc: "Drag, drop, reorder or freely position Hero, HUD, Projects, Stack, 3D City & Snake blocks with live color tokens.",
            },
            {
              num: "02",
              icon: Code2,
              title: "Auto-Compile to GitHub Code",
              desc: "Every edit instantly compiles into clean animated SVG + GitHub-safe Dark/Light <picture> README Markdown.",
            },
            {
              num: "03",
              icon: Rocket,
              title: "One-Click Publish for Sale",
              desc: "Set your price ($0 Free or Paid), publish from the Builder, and list immediately on the public storefront.",
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="rounded-2xl border border-white/[0.08] bg-[#0c1218] p-5 transition hover:border-emerald-400/30"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-400">{step.num}</span>
                  <Icon className="h-4 w-4 text-cyan-400" />
                </div>
                <h3 className="mt-2 font-bold text-white">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Marketplace Catalog */}
      <section className="mx-auto max-w-7xl px-5 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Skin Marketplace{" "}
              <span className="ml-2 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-xs text-emerald-300">
                {filtered.length} skins
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Showing live previews rendered for <code className="text-emerald-300">@{username}</code> via{" "}
              <code className="text-slate-300">/api/render</code>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#0c1218] p-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition ${
                    category === cat
                      ? "bg-emerald-400 text-[#031510] font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <button
              onClick={() => setMode(mode === "dark" ? "light" : "dark")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0c1218] px-3 py-2 text-xs font-semibold text-slate-200 hover:border-white/25 cursor-pointer"
            >
              {mode === "dark" ? <Moon className="h-3.5 w-3.5 text-indigo-300" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
              {mode === "dark" ? "Dark" : "Light"}
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {filtered.map((skin) => (
            <SkinPreviewCard key={skin.id} skin={skin} username={username} mode={mode} />
          ))}
        </div>
      </section>

      <footer className="border-t border-white/[0.08] py-8 text-center text-xs text-slate-500">
        GitSkin Studio · Built with Next.js App Router, Clerk Auth, Tailwind CSS &amp; Custom Live SVG Compiler · Free-Tier Ready
      </footer>
    </div>
  );
}
