import { useMemo, useState } from "react";
import Link from "@/components/StudioLink";
import { Moon, Sun } from "lucide-react";
import type { SkinRecord } from "@/types/skin";
import { SkinPreviewCard } from "./SkinPreviewCard";

const CATEGORIES = ["All", "Minimal", "Studio", "Hardware", "Terminal", "Custom"] as const;

export function MarketplaceClient({ initialSkins }: { initialSkins: SkinRecord[] }) {
  const [username, setUsername] = useState("Biltu-Samanta");
  const [draftUser, setDraftUser] = useState("Biltu-Samanta");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [mode, setMode] = useState<"dark" | "light">("light");

  const filtered = useMemo(
    () => initialSkins.filter((s) => category === "All" || s.category === category),
    [initialSkins, category],
  );
  const showcase =
    initialSkins.find((s) => s.featured && s.scene) ??
    initialSkins.find((s) => s.scene) ??
    initialSkins[0];
  const [leadSkin, ...restSkins] = filtered;

  function applyUser(e: React.FormEvent) {
    e.preventDefault();
    setUsername(draftUser.trim().replace(/^@/, "") || "Biltu-Samanta");
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Asymmetric gallery opener: quiet left controls beside the live artwork */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:items-center lg:gap-14 lg:py-16">
          <div className="max-w-lg">
            <h1 className="display text-4xl text-foreground sm:text-5xl lg:text-[3.5rem]">
              Profile skins built from your real commits.
            </h1>
            <p className="mt-5 max-w-[46ch] text-[15.5px] leading-relaxed text-muted-foreground">
              Preview live GitHub profile artwork with your own repositories, languages, and activity. Rearrange every layer in the studio before exporting to your README.
            </p>

            <form
              onSubmit={applyUser}
              className="mt-7 flex max-w-md items-center gap-2 rounded-[6px] border border-input bg-background p-1 pl-3 focus-within:border-primary"
            >
              <span className="font-mono text-sm text-muted-foreground">@</span>
              <input
                value={draftUser}
                onChange={(e) => setDraftUser(e.target.value)}
                placeholder="GitHub username"
                aria-label="GitHub username"
                className="min-w-0 flex-1 bg-transparent font-mono text-sm text-foreground outline-hidden placeholder:text-muted-foreground"
              />
              <button type="submit" className="btn btn-ink btn-sm shrink-0">
                Preview
              </button>
            </form>

            <div className="mt-4 flex items-center gap-5 text-sm">
              <Link
                href={`/builder?username=${encodeURIComponent(username)}`}
                className="font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary"
              >
                Open Studio
              </Link>
              <span className="text-muted-foreground">
                {initialSkins.length} templates ready to edit
              </span>
            </div>
          </div>

          {showcase && (
            <figure className="min-w-0">
              <Link
                href={`/skins/${encodeURIComponent(showcase.slug)}?username=${encodeURIComponent(username)}`}
                className={`block overflow-hidden rounded-[4px] border border-border p-3 transition-colors hover:border-foreground ${
                  mode === "dark" ? "skin-stage-dark" : "skin-stage"
                }`}
                title={`Preview ${showcase.name}`}
              >
                <img
                  src={`/api/render?slug=${encodeURIComponent(showcase.slug)}&username=${encodeURIComponent(username)}&block=${showcase.scene ? "scene" : "blk-hero"}&mode=${mode}`}
                  alt={`${showcase.name} preview for ${username}`}
                  fetchPriority="high"
                  width={860}
                  height={540}
                  className="aspect-[860/540] w-full rounded-[2px] object-cover object-top"
                />
              </Link>
              <figcaption className="mt-2.5 flex items-baseline justify-between gap-4 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{showcase.name}</span>
                <span>Showing live data for @{username}</span>
              </figcaption>
            </figure>
          )}
        </div>
      </section>

      {/* Main collection with varied editorial rhythm (lead spread + gallery grid) */}
      <section className="mx-auto max-w-7xl px-5 py-12 lg:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display text-3xl text-foreground sm:text-4xl">Skins</h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "design" : "designs"} previewed for{" "}
              <span className="font-mono text-foreground">@{username}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            className="btn btn-line btn-sm"
            aria-label={`Switch preview mat to ${mode === "dark" ? "light" : "dark"} mode`}
          >
            {mode === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            {mode === "dark" ? "Light mat" : "Dark mat"}
          </button>
        </div>

        <div
          className="mt-6 flex gap-1 overflow-x-auto border-b border-border"
          role="group"
          aria-label="Filter by category"
        >
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`-mb-px shrink-0 cursor-pointer border-b-2 px-3 py-2.5 text-sm transition-colors ${
                category === cat
                  ? "border-primary font-semibold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 border border-dashed border-input bg-card px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">No skins in this category yet.</p>
            <p className="mt-1 text-xs text-muted-foreground">Switch to All to browse every template.</p>
          </div>
        ) : (
          <div className="mt-10 grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {leadSkin && (
              <SkinPreviewCard
                key={leadSkin.id}
                skin={leadSkin}
                username={username}
                mode={mode}
                lead
              />
            )}
            {restSkins.map((skin) => (
              <SkinPreviewCard key={skin.id} skin={skin} username={username} mode={mode} />
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-7 text-xs text-muted-foreground">
          <span className="font-semibold text-foreground">GitSkin</span>
          <span>Edit visually, paste the generated SVG into your GitHub README.</span>
        </div>
      </footer>
    </div>
  );
}
