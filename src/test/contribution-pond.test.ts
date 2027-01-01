import { describe, expect, it } from "vitest";
import { renderContributionPond } from "@/lib/contribution-pond";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { compileBlockSvg } from "@/lib/svg-compiler";
import { buildFallbackProfile } from "@/lib/github.server";
import { getSeedSkins } from "@/lib/seed-skins";
import { DEFAULT_ANIM, FONT_OPTIONS, solidFill, type SceneDocument } from "@/types/scene";
import type { ContributionDay } from "@/types/skin";

const baseOptions = {
  id: "pond-test",
  width: 780,
  height: 290,
  waterColor: "#0e4d5a",
  deepColor: "#041b22",
  fishPrimary: "#34d399",
  fishSecondary: "#38bdf8",
  fishTertiary: "#fb923c",
  labelColor: "#cbd5e1",
  fontFamily: FONT_OPTIONS[0]!.value,
};

describe("Contribution pond", () => {
  it("maps every active contribution day to a fish sized strictly by contribution count", () => {
    const weeks: ContributionDay[][] = [
      [
        { date: "2026-03-01", count: 0, level: 0 },
        { date: "2026-03-02", count: 1, level: 1 },
        { date: "2026-03-03", count: 8, level: 2 },
        { date: "2026-03-04", count: 32, level: 4 },
      ],
    ];
    const svg = renderContributionPond({ ...baseOptions, weeks, animate: true });
    expect(svg).toContain('data-contribution-pond="koi"');
    expect(svg.match(/data-pond-day=/g)).toHaveLength(3);
    expect(svg).not.toContain('data-pond-day="2026-03-01"');

    const small = Number(svg.match(/data-pond-day="2026-03-02"[^>]*data-fish-scale="([^"]+)"/)?.[1]);
    const mid = Number(svg.match(/data-pond-day="2026-03-03"[^>]*data-fish-scale="([^"]+)"/)?.[1]);
    const big = Number(svg.match(/data-pond-day="2026-03-04"[^>]*data-fish-scale="([^"]+)"/)?.[1]);

    expect(small).toBeGreaterThan(0);
    expect(mid).toBeGreaterThan(small);
    expect(big).toBeGreaterThan(mid * 1.5);
    expect(svg).toContain('calcMode="paced"');
    expect(svg).toContain('rotate="auto"');
    expect(svg).toContain('data-pond-spout="bamboo"');
    expect(svg).toContain('data-pond-fish-layer="true"');
    // Left and right pectoral fin rays should stay separated (no duplicated opposite-side rays)
    expect(svg.match(/M 2\.6 -2\.2 L -1\.2 -6/g)?.length).toBe(
      svg.match(/M 2\.6 2\.2 L -1\.2 6/g)?.length,
    );
    expect(svg).toContain("M 2.6 -2.2 L -1.2 -6");
    expect(svg).not.toContain("M 2.6 -2.2 L -1.2 -6 M 2 -2.4 L -2.4 -4.5 M 2.6 2.2 L -1.2 6");
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  });

  it("renders an empty pond cleanly when there are no contributions", () => {
    const svg = renderContributionPond({ ...baseOptions, weeks: [], animate: true });
    expect(svg).toContain('data-contribution-pond="koi"');
    expect(svg).not.toContain("data-pond-day=");
    expect(svg).toContain("0 fish");
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  });

  it("compiles cleanly through both scene and block SVG compilers", () => {
    const stats = buildFallbackProfile("koi-dev");
    const theme = getSeedSkins()[0]!.theme;
    const customFont = FONT_OPTIONS.find((f) => f.label === "Playfair Display")!.value;

    const scene: SceneDocument = {
      version: 2,
      canvas: {
        width: 860,
        height: 360,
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
      nodes: [
        {
          id: "pond-node-1",
          name: "Koi Pond",
          type: "pond",
          x: 40,
          y: 30,
          width: 780,
          height: 290,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          borderRadius: 12,
          borderColor: "#34d399",
          borderWidth: 1,
          borderDashed: false,
          shadowGlow: 0,
          glowColor: "#34d399",
          fill: solidFill("#041b22"),
          animation: { ...DEFAULT_ANIM },
          title: "MY.KOI.POND",
          waterColor: "#0e4d5a",
          deepColor: "#041b22",
          fishPrimary: "#34d399",
          fishSecondary: "#38bdf8",
          fishTertiary: "#fb923c",
          labelColor: "#cbd5e1",
          speedSeconds: 18,
          fontFamily: customFont,
        },
      ],
    };

    const sceneSvg = compileSceneSvg(scene, stats, { animate: true });
    expect(sceneSvg).toContain('data-contribution-pond="koi"');
    expect(sceneSvg).toContain("MY.KOI.POND");
    expect(sceneSvg).toContain("Playfair Display");
    expect(sceneSvg).not.toMatch(/NaN|Infinity|undefined/);

    const blockSvg = compileBlockSvg(
      {
        id: "blk-pond",
        type: "pond",
        label: "Koi Pond",
        visible: true,
        x: 0,
        y: 0,
        width: 860,
        props: { title: "BLOCK.POND" },
      },
      theme,
      stats,
      "dark",
    );
    expect(blockSvg).toContain('data-contribution-pond="koi"');
    expect(blockSvg).toContain("BLOCK.POND");
    expect(blockSvg).not.toMatch(/NaN|Infinity|undefined/);
  });
});
