import { studioFetch } from "@/lib/api-fetch";
import { useEffect, useMemo, useState } from "react";
import Link from "@/components/StudioLink";
import { ArrowLeft, Code2, Moon, Search, ShoppingBag, Sun, Wand2 } from "lucide-react";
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
  const [mode, setMode] = useState<"dark" | "light">("light");
  const [loading, setLoading] = useState(false);
  const [unlocked, setUnlocked] = useState(skin.priceCents === 0);
  const [checkingOut, setCheckingOut] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const isFree = skin.priceCents === 0;
  const priceLabel = isFree ? "Free" : `$${(skin.priceCents / 100).toFixed(2)}`;
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const fullSvg = useMemo(
    () =>
      skin.scene
        ? compileSceneSvg(skin.scene, stats, { title: skin.name })
        : compileFullSkinSvg(skin, stats, mode),
    [skin, stats, mode],
  );
  const isLocalOrigin =
    !origin || /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(origin);
  const svgFileName = useMemo(() => toSvgFileName(skin.name), [skin.name]);
  const readmeCode = useMemo(
    () =>
      skin.scene
        ? compileSceneReadme(skin.scene, stats.username, origin, skin.name, skin.slug)
        : compileReadmeMarkdown(skin, stats.username, origin),
    [skin, stats.username, origin],
  );
  const staticReadmeCode = useMemo(
    () =>
      skin.scene
        ? compileSceneReadme(skin.scene, stats.username, origin, skin.name, skin.slug, {
            staticSvgFile: svgFileName,
          })
        : undefined,
    [skin, stats.username, origin, svgFileName],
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
      if (!res.ok) {
        const data = await res.json();
        window.alert(data.error || "Could not unlock this skin.");
        return;
      }
      setUnlocked(true);
      setExportOpen(true);
    } finally {
      setCheckingOut(false);
    }
  }

  const skinUrl = (block: string) =>
    `/api/render?slug=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(stats.username)}&block=${encodeURIComponent(block)}&mode=${mode}`;

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <aside className="h-fit space-y-6 lg:sticky lg:top-[calc(var(--nav-h)+24px)]">
          <div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{skin.category}</span>
              <span className="font-mono text-sm font-medium text-foreground">{priceLabel}</span>
            </div>
            <h1 className="display mt-2 text-4xl text-foreground">{skin.name}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{skin.tagline}</p>
          </div>

          <div className="space-y-2.5">
            {unlocked ? (
              <button onClick={() => setExportOpen(true)} className="btn btn-ink w-full">
                <Code2 className="h-4 w-4" />
                Copy README and SVG
              </button>
            ) : (
              <button disabled={checkingOut} onClick={handleUnlockOrBuy} className="btn btn-accent w-full">
                <ShoppingBag className="h-4 w-4" />
                {checkingOut ? "Unlocking…" : `Demo unlock (${priceLabel})`}
              </button>
            )}
            <Link
              href={`/builder?skin=${encodeURIComponent(skin.slug)}&username=${encodeURIComponent(stats.username)}`}
              className="btn btn-line w-full"
            >
              <Wand2 className="h-4 w-4" />
              Edit in Studio
            </Link>
          </div>

          <div className="space-y-4 border-t border-border pt-5">
            <form onSubmit={switchUser}>
              <label htmlFor="detail-user" className="label-plain">
                Preview for GitHub username
              </label>
              <div className="mt-1.5 flex items-center gap-1.5 rounded-[4px] border border-input bg-card p-1 pl-2.5 focus-within:border-primary">
                <span className="font-mono text-sm text-muted-foreground">@</span>
                <input
                  id="detail-user"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-hidden"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Load GitHub profile"
                  className="btn btn-ink btn-sm px-2.5"
                >
                  <Search className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>

            <div>
              <div className="label-plain mb-1.5">Backing mat</div>
              <div className="ed-seg w-full" role="group" aria-label="Preview backing mat">
                {(["light", "dark"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    aria-pressed={mode === m}
                    className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 capitalize"
                  >
                    {m === "dark" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <dl className="space-y-2 border-t border-border pt-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Author</dt>
              <dd className="text-foreground">{skin.authorName}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Blocks</dt>
              <dd className="font-mono text-foreground">{skin.blocks.filter((b) => b.visible).length}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Uses</dt>
              <dd className="font-mono text-foreground">{skin.salesCount}</dd>
            </div>
          </dl>
          {!isFree && !unlocked && (
            <p className="text-xs text-muted-foreground">Demo checkout: no payment is processed.</p>
          )}
        </aside>

        <div
          className={`overflow-hidden rounded-[4px] border border-border p-4 sm:p-7 ${
            mode === "dark" ? "skin-stage-dark" : "skin-stage"
          }`}
        >
          {skin.scene ? (
            <img
              src={skinUrl("scene")}
              alt={skin.name}
              fetchPriority="high"
              className="mx-auto block h-auto w-full max-w-[860px] rounded-[2px]"
            />
          ) : (
            <div className="space-y-3">
              {skin.blocks
                .filter((b) => b.visible)
                .map((blk) => (
                  <img
                    key={`${blk.id}-${mode}-${stats.username}`}
                    src={skinUrl(blk.id)}
                    alt={blk.label}
                    className="mx-auto block h-auto w-full max-w-[860px] rounded-[2px]"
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
