import { describe, expect, it } from "vitest";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { buildFallbackProfile } from "@/lib/github.server";
import {
  DEFAULT_ANIM,
  DIVIDER_VARIANTS,
  FONT_OPTIONS,
  LANG_BAR_VARIANTS,
  REPO_CARD_VARIANTS,
  STAT_CARD_VARIANTS,
  solidFill,
  type SceneDocument,
} from "@/types/scene";

function makeScene(nodes: SceneDocument["nodes"]): SceneDocument {
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 400,
      background: solidFill("#07151a"),
      borderRadius: 12,
      borderColor: "#1b3a34",
      borderWidth: 1,
      showGrid: false,
      gridColor: "#ffffff",
      gridSize: 28,
      gridOpacity: 0.05,
      showScanlines: false,
      scanlineOpacity: 0.03,
      globalAnimationSpeed: 1,
    },
    nodes,
  };
}

describe("Unique PCB lines, repo cards, language charts, and data cards", () => {
  const stats = buildFallbackProfile("variant-dev");
  const customFont = FONT_OPTIONS.find((f) => f.label === "Playfair Display")!.value;
  const base = {
    x: 20,
    y: 20,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    borderRadius: 12,
    borderColor: "#1b3a34",
    borderWidth: 1,
    borderDashed: false,
    shadowGlow: 0,
    glowColor: "#34d399",
    fill: solidFill("#0b1516"),
    animation: { ...DEFAULT_ANIM },
  };

  it("renders all 10 PCB & divider line variants cleanly", () => {
    expect(DIVIDER_VARIANTS.length).toBe(10);
    for (const v of DIVIDER_VARIANTS) {
      const svg = compileSceneSvg(
        makeScene([
          {
            ...base,
            id: `div-${v.id}`,
            name: v.label,
            type: "divider",
            width: 780,
            height: 32,
            borderWidth: 0,
            fill: { ...solidFill("transparent"), kind: "none" },
            strokeColor: "#34d399",
            secondaryColor: "#38bdf8",
            strokeWidth: 1.8,
            packetSpeed: 3.2,
            showPackets: true,
            variant: v.id,
          },
        ]),
        stats,
      );
      expect(svg).toContain(`data-divider-variant="${v.id}"`);
      expect(svg).not.toMatch(/NaN|Infinity|undefined/);
    }
  });

  it("renders all 6 repo card variants with custom fonts", () => {
    expect(REPO_CARD_VARIANTS.length).toBe(6);
    for (const v of REPO_CARD_VARIANTS) {
      const svg = compileSceneSvg(
        makeScene([
          {
            ...base,
            id: `repo-${v.id}`,
            name: v.label,
            type: "repo_card",
            variant: v.id,
            width: 400,
            height: 132,
            repoIndex: 0,
            accentColor: "#34d399",
            titleColor: "#f8fafc",
            descColor: "#94a3b8",
            metaColor: "#64748b",
            showSprite: true,
            fontFamily: customFont,
          },
        ]),
        stats,
      );
      expect(svg).toContain(`data-repo-variant="${v.id}"`);
      expect(svg).toContain("Playfair Display");
      expect(svg).not.toMatch(/NaN|Infinity|undefined/);
    }
  });

  it("renders all 6 language chart variants cleanly including sparse language profiles", () => {
    expect(LANG_BAR_VARIANTS.length).toBe(6);
    const sparse = {
      ...stats,
      languages: [{ name: "Rust", count: 10, percentage: 100, color: "#f97316" }],
    };
    for (const v of LANG_BAR_VARIANTS) {
      const svg = compileSceneSvg(
        makeScene([
          {
            ...base,
            id: `lang-${v.id}`,
            name: v.label,
            type: "lang_bar",
            variant: v.id,
            width: 420,
            height: 140,
            title: "LANGUAGES",
            barHeight: 11,
            showLegend: true,
            labelColor: "#cbd5e1",
            fontFamily: customFont,
          },
        ]),
        sparse,
      );
      expect(svg).toContain(`data-lang-variant="${v.id}"`);
      expect(svg).toContain("Playfair Display");
      expect(svg).not.toMatch(/NaN|Infinity|undefined/);
    }
  });

  it("renders all 7 stat/data card variants cleanly", () => {
    expect(STAT_CARD_VARIANTS.length).toBe(7);
    for (const v of STAT_CARD_VARIANTS) {
      const svg = compileSceneSvg(
        makeScene([
          {
            ...base,
            id: `stat-${v.id}`,
            name: v.label,
            type: "stat_card",
            variant: v.id,
            width: 232,
            height: 96,
            metric: "contributions",
            label: "Contributions",
            sublabel: "{{activeDays}} active days",
            accentColor: "#34d399",
            valueColor: "#f8fafc",
            labelColor: "#94a3b8",
            fontFamily: customFont,
            valueSize: 28,
          },
        ]),
        stats,
      );
      expect(svg).toContain(`data-stat-variant="${v.id}"`);
      expect(svg).toContain("Playfair Display");
      expect(svg).not.toMatch(/NaN|Infinity|undefined/);
    }
  });
});
