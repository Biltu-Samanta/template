"use client";

import { useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  ExternalLink,
  Layers,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import type { OrderRecord, SkinRecord } from "@/types/skin";

export function AdminDashboardClient({
  initialSkins,
  initialOrders,
  clerkConfigured,
  isSignedIn,
}: {
  initialSkins: SkinRecord[];
  initialOrders: OrderRecord[];
  clerkConfigured: boolean;
  isSignedIn: boolean;
}) {
  const [skins, setSkins] = useState(initialSkins);
  const [orders] = useState(initialOrders);

  const publishedCount = skins.filter((s) => s.status === "published").length;
  const totalUses = skins.reduce((acc, s) => acc + (s.salesCount || 0), 0);
  const demoRevenue = orders.reduce((acc, o) => acc + (o.amountCents || 0), 0);

  async function toggleStatus(skin: SkinRecord) {
    const next = skin.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/skins/${encodeURIComponent(skin.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      setSkins((prev) => prev.map((s) => (s.id === skin.id ? { ...s, status: next } : s)));
    }
  }

  async function toggleFeatured(skin: SkinRecord) {
    const next = !skin.featured;
    const res = await fetch(`/api/skins/${encodeURIComponent(skin.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: next }),
    });
    if (res.ok) {
      setSkins((prev) => prev.map((s) => (s.id === skin.id ? { ...s, featured: next } : s)));
    }
  }

  async function removeSkin(skin: SkinRecord) {
    const res = await fetch(`/api/skins/${encodeURIComponent(skin.id)}`, { method: "DELETE" });
    if (res.ok) setSkins((prev) => prev.filter((s) => s.id !== skin.id));
  }

  return (
    <div className="mx-auto max-w-7xl px-5 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Admin Studio Dashboard</h1>
          <p className="text-sm text-slate-400">
            Manage published GitSkins, pricing, featured listings, and demo orders.
          </p>
        </div>
        <Link
          href="/builder"
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2.5 text-sm font-bold text-[#031510] hover:bg-emerald-300"
        >
          <Plus className="h-4 w-4" />
          Design New Skin
        </Link>
      </div>

      {!clerkConfigured && (
        <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-100">
          <b>Local Dev Mode (Clerk keys not yet linked):</b> Admin routes are open for local testing.
          To enable real Clerk login protection, run{" "}
          <code className="rounded bg-black/40 px-1.5 py-0.5 text-amber-200">
            npx -y clerk@latest init --no-skills
          </code>{" "}
          or add <code className="text-amber-200">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and{" "}
          <code className="text-amber-200">CLERK_SECRET_KEY</code> to <code>.env.local</code>.
        </div>
      )}

      {clerkConfigured && !isSignedIn && (
        <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-4 text-xs text-cyan-100">
          You are viewing read-only mode. <Link href="/sign-in" className="underline font-bold">Sign in with Clerk</Link> to save, publish, or delete skins.
        </div>
      )}

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Skins", value: skins.length, icon: Layers, accent: "text-emerald-400" },
          { label: "Published Live", value: publishedCount, icon: Sparkles, accent: "text-cyan-400" },
          { label: "Total Uses / Sales", value: totalUses, icon: ShoppingBag, accent: "text-indigo-400" },
          { label: "Demo Order Value", value: `$${(demoRevenue / 100).toFixed(2)}`, icon: DollarSign, accent: "text-amber-400" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-2xl border border-white/[0.08] bg-[#0c1218] p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{k.label}</span>
                <Icon className={`h-4 w-4 ${k.accent}`} />
              </div>
              <div className="mt-2 text-3xl font-extrabold text-white">{k.value}</div>
            </div>
          );
        })}
      </div>

      {/* Skins Catalog Table */}
      <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0c1218]">
        <div className="border-b border-white/[0.08] px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-white">Skin Catalog ({skins.length})</h2>
          <span className="font-mono text-[11px] text-slate-400">Backed by /api/skins</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.06] bg-white/[0.02] font-mono text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-5 py-3">Skin</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3">Uses</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {skins.map((skin) => (
                <tr key={skin.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-white">{skin.name}</div>
                    <div className="font-mono text-[10px] text-slate-500">/skins/{skin.slug}</div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-300">{skin.category}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-emerald-300">
                    {skin.priceCents === 0 ? "FREE" : `$${(skin.priceCents / 100).toFixed(2)}`}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => toggleStatus(skin)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase cursor-pointer ${
                        skin.status === "published"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : "bg-slate-500/20 text-slate-300 border border-white/10"
                      }`}
                    >
                      {skin.status}
                    </button>
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      onClick={() => toggleFeatured(skin)}
                      className={`text-xs font-semibold cursor-pointer ${
                        skin.featured ? "text-amber-300" : "text-slate-500 hover:text-slate-300"
                      }`}
                    >
                      {skin.featured ? "★ Featured" : "☆ Standard"}
                    </button>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-300">{skin.salesCount}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/builder?skin=${encodeURIComponent(skin.slug)}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-cyan-300 hover:bg-white/10"
                      >
                        <Wand2 className="h-3 w-3" /> Edit
                      </Link>
                      <Link
                        href={`/skins/${encodeURIComponent(skin.slug)}`}
                        className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:text-white"
                        title="View listing"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        onClick={() => removeSkin(skin)}
                        className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-400 hover:text-rose-400 cursor-pointer"
                        title="Delete skin"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0c1218] p-5">
        <h2 className="font-bold text-white">Recent Unlocks / Demo Orders ({orders.length})</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            No unlocks yet. Open any skin listing and click Demo Buy / Copy README to record an order here.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-white/[0.06] text-xs">
            {orders.slice(0, 10).map((ord) => (
              <div key={ord.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div>
                  <span className="font-semibold text-white">{ord.skinName}</span>
                  <span className="ml-2 font-mono text-slate-500">{ord.buyerEmail}</span>
                </div>
                <div className="font-mono text-emerald-300">
                  {ord.amountCents === 0 ? "FREE" : `$${(ord.amountCents / 100).toFixed(2)}`} · {ord.status}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
