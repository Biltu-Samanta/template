import { studioFetch } from "@/lib/api-fetch";
import { useState } from "react";
import Link from "@/components/StudioLink";
import { ExternalLink, Plus, Trash2, Wand2 } from "lucide-react";
import type { OrderRecord, SkinRecord } from "@/types/skin";

export function AdminDashboardClient({
  initialSkins,
  initialOrders,
  isSignedIn,
}: {
  initialSkins: SkinRecord[];
  initialOrders: OrderRecord[];
  isSignedIn: boolean;
}) {
  const [skins, setSkins] = useState(initialSkins);
  const [orders] = useState(initialOrders);

  const publishedCount = skins.filter((s) => s.status === "published").length;
  const totalUses = skins.reduce((acc, s) => acc + (s.salesCount || 0), 0);
  const demoRevenue = orders.reduce((acc, o) => acc + (o.amountCents || 0), 0);

  async function toggleStatus(skin: SkinRecord) {
    const next = skin.status === "published" ? "draft" : "published";
    const res = await studioFetch(`/api/skins/${encodeURIComponent(skin.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (!res.ok) { const data=await res.json(); window.alert(data.error || "Could not update this skin."); return; }
    if (res.ok) {
      setSkins((prev) => prev.map((s) => (s.id === skin.id ? { ...s, status: next } : s)));
    }
  }

  async function toggleFeatured(skin: SkinRecord) {
    const next = !skin.featured;
    const res = await studioFetch(`/api/skins/${encodeURIComponent(skin.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: next }),
    });
    if (!res.ok) { const data=await res.json(); window.alert(data.error || "Could not update this skin."); return; }
    if (res.ok) {
      setSkins((prev) => prev.map((s) => (s.id === skin.id ? { ...s, featured: next } : s)));
    }
  }

  async function removeSkin(skin: SkinRecord) {
    const res = await studioFetch(`/api/skins/${encodeURIComponent(skin.id)}`, { method: "DELETE" });
    if (!res.ok) { const data=await res.json(); window.alert(data.error || "Could not delete this skin."); return; }
    if (res.ok) setSkins((prev) => prev.filter((s) => s.id !== skin.id));
  }

  const price = (cents: number) => (cents === 0 ? "Free" : `$${(cents / 100).toFixed(2)}`);
  const kpis = [
    { label: "Total skins", value: skins.length },
    { label: "Published", value: publishedCount },
    { label: "Uses & sales", value: totalUses },
    { label: "Demo order value", value: `$${(demoRevenue / 100).toFixed(2)}` },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1 className="display mt-2 text-5xl">Your skins</h1>
          <p className="mt-2 text-sm text-muted-foreground">Manage listings, prices, featured spots and unlocks.</p>
        </div>
        <Link href="/builder" className="btn btn-ink">
          <Plus className="h-4 w-4" />
          Design new skin
        </Link>
      </div>

      {!isSignedIn && (
        <p className="rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">
          You are viewing the public catalog. <Link href="/sign-in" className="font-semibold underline underline-offset-4">Sign in</Link> to save, publish, or delete skins.
        </p>
      )}

      <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="border-border p-5 max-lg:odd:border-r max-lg:[&:nth-child(n+3)]:border-t lg:border-l lg:first:border-l-0">
            <dt className="eyebrow">{k.label}</dt>
            <dd className="mt-2 font-display text-4xl">{k.value}</dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="font-display text-3xl">Catalog <span className="text-muted-foreground">({skins.length})</span></h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border">
              <tr className="eyebrow [&>th]:px-4 [&>th]:py-3 [&>th]:font-normal">
                <th>Skin</th>
                <th>Category</th>
                <th>Price</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Uses</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {skins.map((skin) => (
                <tr key={skin.id} className="hover:bg-muted/60 [&>td]:px-4 [&>td]:py-3">
                  <td>
                    <div className="font-medium">{skin.name}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">/skins/{skin.slug}</div>
                  </td>
                  <td className="text-muted-foreground">{skin.category}</td>
                  <td className="font-mono text-xs">{price(skin.priceCents)}</td>
                  <td>
                    <button
                      onClick={() => toggleStatus(skin)}
                      title="Click to change status"
                      className={`tag cursor-pointer ${skin.status === "published" ? "tag-accent" : ""}`}
                    >
                      {skin.status}
                    </button>
                  </td>
                  <td>
                    <button
                      onClick={() => toggleFeatured(skin)}
                      className={`cursor-pointer text-xs ${skin.featured ? "font-semibold text-primary" : "text-muted-foreground hover:text-foreground"}`}
                    >
                      {skin.featured ? "★ Featured" : "☆ Standard"}
                    </button>
                  </td>
                  <td className="font-mono text-xs text-muted-foreground">{skin.salesCount}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/builder?skin=${encodeURIComponent(skin.slug)}`} className="btn btn-line btn-sm">
                        <Wand2 className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <Link href={`/skins/${encodeURIComponent(skin.slug)}`} className="ed-icon" title="View listing">
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <button onClick={() => removeSkin(skin)} className="ed-icon cursor-pointer hover:text-destructive" title="Delete skin" aria-label={`Delete ${skin.name}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl">Recent unlocks <span className="text-muted-foreground">({orders.length})</span></h2>
        {orders.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-input px-5 py-8 text-center text-sm text-muted-foreground">
            No unlocks yet. Open any skin and unlock it to see it here.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card text-sm">
            {orders.slice(0, 10).map((ord) => (
              <li key={ord.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span>
                  <span className="font-medium">{ord.skinName}</span>
                  <span className="ml-2 font-mono text-xs text-muted-foreground">{ord.buyerEmail}</span>
                </span>
                <span className="font-mono text-xs text-muted-foreground">{price(ord.amountCents)} · {ord.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
