import { studioFetch } from "@/lib/api-fetch";
import { useEffect, useMemo, useState } from "react";
import Link from "@/components/StudioLink";
import { ArrowLeft, CheckCircle2, Code2, Moon, Search, ShoppingBag, Sun, Wand2 } from "lucide-react";
import type { GitHubProfileData, SkinRecord } from "@/types/skin";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { compileSceneReadme, toSvgFileName } from "@/lib/social-links";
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
  const [origin,setOrigin]=useState("");
  useEffect(()=>setOrigin(window.location.origin),[]);

  const fullSvg = useMemo(
    () =>
      skin.scene
        ? compileSceneSvg(skin.scene, stats, { title: skin.name })
        : compileFullSkinSvg(skin, stats, mode),
    [skin, stats, mode]
  );
  const isLocalOrigin = !origin || /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(origin);
  const svgFileName = useMemo(() => toSvgFileName(skin.name), [skin.name]);
  const readmeCode = useMemo(
    () =>
      skin.scene
        ? compileSceneReadme(skin.scene, stats.username, origin, skin.name, skin.slug)
        : compileReadmeMarkdown(skin, stats.username, origin),
    [skin, stats.username, origin]
  );
  const staticReadmeCode = useMemo(
    () =>
      skin.scene
        ? compileSceneReadme(skin.scene, stats.username, origin, skin.name, skin.slug, {
            staticSvgFile: svgFileName,
          })
        : undefined,
    [skin, stats.username, origin, svgFileName]
  );

  async function switchUser(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().replace(/^@/, "");
    if (!u) return;
    setLoading(true);
    try {
      const res = await studioFetch(`/api/github/${encodeURIComponent(u)}`);
      if (res.ok) setStats((await res.json()) as GitHubProfileData);
    } finally {
      setLoading(false);
    }
  }

  async function handleUnlockOrBuy() {
    setCheckingOut(true);
    try {
      const res = await studioFetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skinId: skin.id }),
      });
      if (!res.ok) { const data=await res.json(); window.alert(data.error || "Could not unlock this skin."); return; }
      if (res.ok) {
        setUnlocked(true);
        setExportOpen(true);
      }
    } finally {
      setCheckingOut(false);
    }
  }

  const skinUrl = (block: string) =>
    `/api/render?slug=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(stats.username)}&block=${encodeURIComponent(block)}&mode=${mode}`;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Marketplace
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <aside className="h-fit space-y-6 lg:sticky lg:top-[calc(var(--nav-h)+24px)]">
          <div>
            <span className="tag">{skin.category}</span>
            <h1 className="display mt-3 text-5xl">{skin.name}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{skin.tagline}</p>
            <p className="mt-4 font-display text-3xl text-primary">{priceLabel}</p>
          </div>

          <div className="space-y-2">
            {unlocked ? (
              <button onClick={() => setExportOpen(true)} className="btn btn-ink w-full">
                <Code2 className="h-4 w-4" />
                Copy README &amp; SVG
              </button>
            ) : (
              <button disabled={checkingOut} onClick={handleUnlockOrBuy} className="btn btn-accent w-full">
                <ShoppingBag className="h-4 w-4" />
                {checkingOut ? "Unlocking…" : `Demo Buy · ${priceLabel}`}
              </button>
            )}
            <Link
              href={`/builder?skin=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(stats.username)}`}
              className="btn btn-line w-full"
            >
              <Wand2 className="h-4 w-4" />
              Remix in the studio
            </Link>
          </div>

          <div className="space-y-4 border-t border-border pt-5">
            <form onSubmit={switchUser}>
              <label htmlFor="detail-user" className="eyebrow">Preview with GitHub user</label>
              <div className="mt-2 flex items-center gap-2 rounded-full border border-input bg-card py-1 pl-4 pr-1 focus-within:border-foreground">
                <span className="font-mono text-sm text-muted-foreground">@</span>
                <input
                  id="detail-user"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-hidden"
                />
                <button type="submit" disabled={loading} aria-label="Load GitHub profile" className="btn btn-ink btn-sm px-2.5">
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </form>

            <div className="ed-seg w-full" role="group" aria-label="Preview mode">
              {(["dark", "light"] as const).map((m) => (
                <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 capitalize">
                  {m === "dark" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                  {m}
                </button>
              ))}
            </div>
          </div>

          <ul className="space-y-2 border-t border-border pt-5 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              {skin.blocks.filter((b) => b.visible).length} animated SVG blocks
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              Works in dark and light GitHub themes
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
              By {skin.authorName} · {skin.salesCount} uses
            </li>
            {!isFree && !unlocked && (
              <li className="pt-1 text-xs">This is a demo checkout: no payment is taken.</li>
            )}
          </ul>
        </aside>

        <div className={`overflow-hidden rounded-2xl border border-border p-4 sm:p-8 ${mode === "dark" ? "skin-stage-dark" : "skin-stage"}`}>
          {skin.scene ? (
            <img src={skinUrl("scene")} alt={skin.name} fetchPriority="high" className="mx-auto block h-auto w-full max-w-[860px] rounded-lg" />
          ) : (
            <div className="space-y-3">
              {skin.blocks
                .filter((b) => b.visible)
                .map((blk) => (
                  <img
                    key={`${blk.id}-${mode}-${stats.username}`}
                    src={skinUrl(blk.id)}
                    alt={blk.label}
                    className="mx-auto block h-auto w-full max-w-[860px] rounded-lg"
                  />
                ))}
            </div>
          )}
        </div>
      </div>

      <ReadmeExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        skinName={skin.name}
        readmeCode={readmeCode}
        {...(staticReadmeCode ? { staticReadmeCode, svgFileName, isLocalOrigin } : {})}
        svgCode={fullSvg}
        jsonCode={JSON.stringify(skin, null, 2)}
      />
    </div>
  );
}
