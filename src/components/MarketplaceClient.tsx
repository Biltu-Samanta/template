import { useMemo, useState } from "react";
import Link from "@/components/StudioLink";
import { ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import type { SkinRecord } from "@/types/skin";
import { SkinPreviewCard } from "./SkinPreviewCard";

const CATEGORIES = ["All", "Terminal", "Studio", "Hardware", "Minimal", "Custom"] as const;

const STEPS = [
  { num: "01", title: "Pick a skin", desc: "Start from a ready-made design and preview it with your own GitHub numbers." },
  { num: "02", title: "Make it yours", desc: "Move, resize and recolor every element in the studio. Change fonts and canvas size freely." },
  { num: "03", title: "Paste into your README", desc: "Copy the generated code, or publish your design for others to use." },
] as const;

export function MarketplaceClient({ initialSkins }: { initialSkins: SkinRecord[] }) {
  const [username, setUsername] = useState("Biltu-Samanta");
  const [draftUser, setDraftUser] = useState("Biltu-Samanta");
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [mode, setMode] = useState<"dark" | "light">("dark");

  const filtered = useMemo(
    () => initialSkins.filter((s) => category === "All" || s.category === category),
    [initialSkins, category],
  );
  const showcase = initialSkins.find((s) => s.featured && s.scene) ?? initialSkins.find((s) => s.scene) ?? initialSkins[0];

  function applyUser(e: React.FormEvent) {
    e.preventDefault();
    setUsername(draftUser.trim().replace(/^@/, "") || "Biltu-Samanta");
  }

  return (
    <div className="min-h-screen">
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center lg:py-20">
          <div>
            <p className="eyebrow">Animated profile skins for GitHub</p>
            <h1 className="display mt-5 text-6xl sm:text-7xl lg:text-[5.5rem]">
              Dress your profile <em className="text-primary">beautifully.</em>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Choose a skin, see it with your own GitHub stats, and fine-tune every detail in a visual studio. No code until the very last paste.
            </p>

            <form onSubmit={applyUser} className="mt-8 flex max-w-md items-center gap-2 rounded-full border border-input bg-card p-1.5 pl-5 focus-within:border-foreground">
              <span className="font-mono text-sm text-muted-foreground">@</span>
              <input
                value={draftUser}
                onChange={(e) => setDraftUser(e.target.value)}
                placeholder="your GitHub username"
                aria-label="GitHub username"
                className="min-w-0 flex-1 bg-transparent font-mono text-sm outline-hidden placeholder:text-muted-foreground"
              />
              <button type="submit" className="btn btn-ink btn-sm shrink-0">
                Preview <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <Link href={`/builder?username=${encodeURIComponent(username)}`} className="inline-flex items-center gap-1 font-medium underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">
                Open the studio <ArrowUpRight className="h-4 w-4" />
              </Link>
              <span className="text-muted-foreground">{initialSkins.length} skins · free to remix</span>
            </div>
          </div>

          {showcase && (
            <Link
              href={`/skins/${encodeURIComponent(showcase.slug)}?username=${encodeURIComponent(username)}`}
              className="group relative block"
              title={`Preview ${showcase.name}`}
            >
              <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-primary" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-2xl border border-ink bg-ink p-2 transition-transform duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1">
                <img
                  src={`/api/render?slug=${encodeURIComponent(showcase.slug)}&username=${encodeURIComponent(username)}&block=${showcase.scene ? "scene" : "blk-hero"}&mode=dark`}
                  alt={`${showcase.name} preview for ${username}`}
                  fetchPriority="high"
                  width={860}
                  height={560}
                  className="aspect-[860/560] w-full rounded-xl object-cover object-top"
                />
              </div>
              <span className="tag absolute -bottom-3 left-5 border-ink bg-card text-foreground">{showcase.name}</span>
            </Link>
          )}
        </div>
      </section>

      <section className="border-b border-border">
        <ol className="mx-auto grid max-w-7xl md:grid-cols-3">
          {STEPS.map((step) => (
            <li key={step.num} className="border-border px-5 py-8 md:border-l md:first:border-l-0 max-md:border-t max-md:first:border-t-0">
              <span className="font-display text-4xl text-primary">{step.num}</span>
              <h2 className="mt-2 text-lg font-semibold">{step.title}</h2>
              <p className="mt-1 max-w-xs text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">The collection</p>
            <h2 className="display mt-2 text-5xl">Skin marketplace</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "skin" : "skins"}, shown with <span className="font-mono text-foreground">@{username}</span>’s live stats.
            </p>
          </div>
          <button
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            className="btn btn-line btn-sm"
            aria-label={`Preview skins in ${mode === "dark" ? "light" : "dark"} mode`}
          >
            {mode === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            {mode === "dark" ? "Dark" : "Light"}
          </button>
        </div>

        <div className="mt-6 flex gap-1 overflow-x-auto border-b border-border" role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
              className={`-mb-px shrink-0 cursor-pointer border-b-2 px-3 py-2.5 text-sm transition-colors ${
                category === cat ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">No skins in this category yet.</p>
        ) : (
          <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((skin) => (
              <SkinPreviewCard key={skin.id} skin={skin} username={username} mode={mode} />
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm text-muted-foreground">
          <span className="font-display text-xl text-foreground">GitSkin Studio</span>
          <span>Design it visually. Paste it once.</span>
        </div>
      </footer>
    </div>
  );
}
