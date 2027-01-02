import { studioFetch } from "@/lib/api-fetch";
import { useState } from "react";
import Link from "@/components/StudioLink";
import { ExternalLink, Plus, Trash2, Wand2 } from "lucide-react";
import type { OrderRecord, SkinRecord } from "@/types/skin";

export function AdminDashboardClient({
  initialSkins,
  initialOrders,
}: {
  initialSkins: SkinRecord[];
  initialOrders: OrderRecord[];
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
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error || "Could not update this skin.");
      return;
    }
    setSkins((prev) => prev.map((s) => (s.id === skin.id ? { ...s, status: next } : s)));
  }

  async function toggleFeatured(skin: SkinRecord) {
    const next = !skin.featured;
    const res = await studioFetch(`/api/skins/${encodeURIComponent(skin.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: next }),
    });
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error || "Could not update this skin.");
      return;
    }
    setSkins((prev) => prev.map((s) => (s.id === skin.id ? { ...s, featured: next } : s)));
  }

  async function removeSkin(skin: SkinRecord) {
    const res = await studioFetch(`/api/skins/${encodeURIComponent(skin.id)}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      window.alert(data.error || "Could not delete this skin.");
      return;
    }
    setSkins((prev) => prev.filter((s) => s.id !== skin.id));
  }

  const price = (cents: number) => (cents === 0 ? "Free" : `$${(cents / 100).toFixed(2)}`);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-5 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="display text-4xl text-foreground">Skins dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {skins.length} total, {publishedCount} published, {totalUses} uses, ${(demoRevenue / 100).toFixed(2)} demo order value.
          </p>
        </div>
        <Link href="/builder" className="btn btn-ink">
          <Plus className="h-4 w-4" />
          New skin
        </Link>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-foreground">Catalog</h2>
        <div className="mt-3 overflow-x-auto border-t border-b border-border bg-card">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/60">
              <tr className="text-xs font-medium text-muted-foreground [&>th]:px-4 [&>th]:py-2.5">
                <th>Name</th>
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
                <tr key={skin.id} className="hover:bg-muted/40 [&>td]:px-4 [&>td]:py-3">
                  <td>
                    <div className="font-medium text-foreground">{skin.name}</div>
                    <div className="font-mono text-[11px] text-muted-foreground">/skins/{skin.slug}</div>
                  </td>
                  <td className="text-muted-foreground">{skin.category}</td>
                  <td className="font-mono text-xs">{price(skin.priceCents)}</td>
                  <td>
                    <button
                      onClick={() => toggleStatus(skin)}
                      title="Toggle status"
                      className={`meta-chip cursor-pointer capitalize ${
                        skin.status === "published" ? "meta-chip-active" : ""
                      }`}
                    >
                      {skin.status}
                    </button>
                  </td>
                  <td>
                    <button
                      onClick={() => toggleFeatured(skin)}
                      className={`cursor-pointer text-xs ${
                        skin.featured
                          ? "font-semibold text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {skin.featured ? "Featured" : "Standard"}
                    </button>
                  </td>
                  <td className="font-mono text-xs text-muted-foreground">{skin.salesCount}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <Link href={`/builder?skin=${encodeURIComponent(skin.slug)}`} className="btn btn-line btn-sm">
                        <Wand2 className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <Link
                        href={`/skins/${encodeURIComponent(skin.slug)}`}
                        className="ed-icon"
                        title="Open listing"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => removeSkin(skin)}
                        className="ed-icon cursor-pointer hover:text-destructive"
                        title="Delete skin"
                        aria-label={`Delete ${skin.name}`}
                      >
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
        <h2 className="text-lg font-semibold text-foreground">Recent unlocks</h2>
        {orders.length === 0 ? (
          <p className="mt-3 border border-dashed border-input bg-card px-5 py-8 text-center text-sm text-muted-foreground">
            No unlocks yet. Open any skin listing to try unlocking and exporting it.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-border border-t border-b border-border bg-card text-sm">
            {orders.slice(0, 10).map((ord) => (
              <li key={ord.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <span>
                  <span className="font-medium text-foreground">{ord.skinName}</span>
                  <span className="ml-2 font-mono text-xs text-muted-foreground">{ord.buyerEmail}</span>
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {price(ord.amountCents)} ({ord.status})
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
