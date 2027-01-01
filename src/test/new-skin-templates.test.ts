import { describe, expect, it } from "vitest";
import { buildAtomicPreset } from "@/lib/scene-presets";
import { getSeedSkins } from "@/lib/seed-skins";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { buildFallbackProfile } from "@/lib/github.server";

const keys = ["bauhaus-poster", "architect-blueprint", "botanical-journal", "orbital-mission", "swiss-portfolio"] as const;

describe("New skin compositions", () => {
  for (const key of keys) {
    it(`${key} is free, editable, and renders live data with the shared city`, () => {
      const scene = buildAtomicPreset(key);
      const record = getSeedSkins().find(skin => skin.slug === key);
      expect(record?.priceCents).toBe(0);
      expect(record?.status).toBe("published");
      expect(record?.scene).toEqual(scene);
      expect(new Set(scene.nodes.map(node => node.id)).size).toBe(scene.nodes.length);
      expect(scene.nodes.every(node => !node.locked && node.visible)).toBe(true);
      expect(scene.nodes.every(node => node.x >= 0 && node.y >= 0 && node.x + node.width <= scene.canvas.width && node.y + node.height <= scene.canvas.height)).toBe(true);
      const stats = { ...buildFallbackProfile("test-designer"), displayName: "Test Designer", totalContributions: 1234 };
      const svg = compileSceneSvg(scene, stats, { animate: false });
      expect(svg).toContain("Test Designer");
      expect(svg).toContain('data-contribution-city="architectural"');
      expect(svg).not.toMatch(/NaN|Infinity|\{\{displayName\}\}/);
      const name = scene.nodes.find(node => node.type === "text" && node.text === "{{displayName}}");
      if (!name || name.type !== "text") throw new Error("Missing editable name");
      const customized = { ...scene, nodes: scene.nodes.map(node => node.id === name.id ? { ...name, text: "My unique design" } : node) };
      expect(compileSceneSvg(customized, stats, { animate: false })).toContain("My unique design");
    });
  }
  it("provides distinct compositions rather than palette-only copies", () => {
    const layouts = keys.map(key => JSON.stringify(buildAtomicPreset(key).nodes.map(({ type, x, y, width, height }) => [type, x, y, width, height])));
    expect(new Set(layouts).size).toBe(keys.length);
  });
});