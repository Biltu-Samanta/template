import { describe, expect, it } from "vitest";
import { buildAtomicPreset } from "@/lib/scene-presets";
import { getSeedSkins } from "@/lib/seed-skins";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { buildFallbackProfile } from "@/lib/github.server";
import { deleteSkin, getSkin, listSkins } from "@/lib/store.server";

const REAL_KEYS = [
  "dieter-braun",
  "graphite-readme",
  "morning-broadsheet",
  "yamanote-line",
  "contact-sheet-35",
  "github-paper",
] as const;

describe("Real-world inspired templates", () => {
  it("leads the seed catalog with all six free, published, distinct designs", () => {
    const seeds = getSeedSkins();
    expect(seeds.slice(0, REAL_KEYS.length).map((s) => s.slug)).toEqual([...REAL_KEYS]);

    const layouts = new Set<string>();
    const stats = {
      ...buildFallbackProfile("maya-lin"),
      displayName: "Maya Lin",
      totalContributions: 912,
    };

    for (const key of REAL_KEYS) {
      const record = seeds.find((s) => s.slug === key);
      expect(record?.priceCents).toBe(0);
      expect(record?.status).toBe("published");

      const scene = buildAtomicPreset(key);
      expect(record?.scene).toEqual(scene);
      expect(new Set(scene.nodes.map((n) => n.id)).size).toBe(scene.nodes.length);

      for (const n of scene.nodes) {
        expect(n.visible).toBe(true);
        expect(n.locked).toBe(false);
        expect(n.shadowGlow).toBe(0);
        expect(n.x).toBeGreaterThanOrEqual(0);
        expect(n.y).toBeGreaterThanOrEqual(0);
        expect(n.x + n.width).toBeLessThanOrEqual(scene.canvas.width);
        expect(n.y + n.height).toBeLessThanOrEqual(scene.canvas.height);
      }

      expect(scene.canvas.showScanlines).toBe(false);
      const svg = compileSceneSvg(scene, stats, { animate: false });
      expect(svg).toContain("Maya Lin");
      expect(svg).toContain(`data-gitskin-node="${scene.nodes[0]!.id}"`);
      expect(svg).not.toMatch(/NaN|Infinity|\{\{displayName\}\}|\{\{handle\}\}/);

      layouts.add(
        JSON.stringify(scene.nodes.map(({ type, x, y, width, height }) => [type, x, y, width, height])),
      );
    }

    expect(layouts.size).toBe(REAL_KEYS.length);
  });

  it("syncs newly added seed skins into an already-initialized store without resurrecting deleted ones", async () => {
    const g = globalThis as typeof globalThis & {
      __gitskinStore?: {
        skins: ReturnType<typeof getSeedSkins>;
        orders: [];
        drafts: Map<string, unknown>;
        favorites: { folders: string[]; items: [] };
        knownSeedIds?: Set<string>;
      };
    };
    const oldSeeds = getSeedSkins().filter((s) => !REAL_KEYS.includes(s.slug as (typeof REAL_KEYS)[number]));
    g.__gitskinStore = {
      skins: [...oldSeeds],
      orders: [],
      drafts: new Map(),
      favorites: { folders: ["Favorites"], items: [] },
    };

    const synced = await listSkins();
    expect(synced.slice(0, REAL_KEYS.length).map((s) => s.slug)).toEqual([...REAL_KEYS]);
    expect((await getSkin("dieter-braun"))?.name).toBe("Braun Spec Sheet");

    expect(await deleteSkin("skin-github-paper")).toBe(true);
    expect(await getSkin("github-paper")).toBeNull();
  });
});
