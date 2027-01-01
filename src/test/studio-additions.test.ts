import { describe, expect, it } from "vitest";
import {
  COMPUTER_LANGUAGES,
  COMPUTER_VARIANTS,
  CONTRIBUTION_GAMES,
  DEFAULT_ANIM,
  FONT_OPTIONS,
  LOGO_MOTIONS,
  LOGO_STYLES,
  solidFill,
  type SceneDocument,
} from "@/types/scene";
import { ANIMATED_GIF_ASSETS } from "@/lib/gif-assets";
import { TECH_LOGOS, TECH_LOGO_CATEGORIES, renderTechLogoSvg } from "@/lib/tech-logos";
import { renderCodeComputer } from "@/lib/code-computer";
import { renderContributionGame } from "@/lib/contribution-games";
import { fitImportedSize } from "@/lib/image-import";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { compileBlockSvg } from "@/lib/svg-compiler";
import { buildFallbackProfile } from "@/lib/github.server";
import { getSeedSkins } from "@/lib/seed-skins";
import { buildAtomicPreset } from "@/lib/scene-presets";
import { withTemplateFont } from "@/components/builder/template-customization";

const stats = buildFallbackProfile("arcade-dev");
const baseTheme = getSeedSkins()[0]!.theme;

describe("Studio additions", () => {
  it("provides 25 categorized fonts while keeping legacy font indices", () => {
    expect(FONT_OPTIONS.length).toBeGreaterThanOrEqual(24);
    const categories = new Set(FONT_OPTIONS.map((f) => f.category));
    expect([...categories].sort()).toEqual(["Display", "Mono", "Pixel", "Sans", "Script", "Serif"]);
    expect(FONT_OPTIONS[0]?.label).toBe("JetBrains Mono");
    expect(FONT_OPTIONS[1]?.label).toBe("Inter / Clean Sans");
    expect(FONT_OPTIONS[5]?.label).toBe("Editorial Serif");
    expect(FONT_OPTIONS[6]?.label).toBe("Geometric Impact");
  });

  it("renders all 6 contribution games in both scene and block compilers (flappy/tetris removed)", () => {
    const ids = CONTRIBUTION_GAMES.map((g) => g.id);
    expect(ids).toEqual(["snake", "fighter_jet", "space_invaders", "breakout", "pacman", "pong"]);
    expect(ids).not.toContain("flappy");
    expect(ids).not.toContain("tetris");
    for (const game of CONTRIBUTION_GAMES) {
      const scene: SceneDocument = {
        version: 2,
        canvas: {
          width: 860,
          height: 260,
          background: solidFill("#0b1516"),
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
            id: `game-${game.id}`,
            name: game.label,
            type: "snake",
            game: game.id,
            x: 40,
            y: 30,
            width: 780,
            height: 190,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            borderRadius: 10,
            borderColor: "#1b3a34",
            borderWidth: 1,
            borderDashed: false,
            shadowGlow: 0,
            glowColor: "#34d399",
            fill: solidFill("#0b1516"),
            animation: { ...DEFAULT_ANIM },
            title: game.defaultTitle,
            snakeColor: "#34d399",
            accentSecondary: "#38bdf8",
            accentTertiary: "#818cf8",
            emptyCellColor: "#132224",
            labelColor: "#9fb1ad",
            sweepSeconds: 18,
            fontFamily: FONT_OPTIONS[0]!.value,
          },
        ],
      };
      const sceneSvg = compileSceneSvg(scene, stats, { animate: true });
      expect(sceneSvg).toContain(`data-contribution-game="${game.id}"`);
      expect(sceneSvg).not.toMatch(/NaN|Infinity/);

      const blockSvg = compileBlockSvg(
        {
          id: `blk-${game.id}`,
          type: "snake",
          label: game.label,
          visible: true,
          x: 0,
          y: 0,
          width: 860,
          props: { title: game.defaultTitle, game: game.id },
        },
        baseTheme,
        stats,
        "dark",
      );
      expect(blockSvg).toContain(`data-contribution-game="${game.id}"`);
      expect(blockSvg).not.toMatch(/NaN|Infinity/);
    }
  });

  it("renders all 5 computer SVG variants across languages with seed-driven random code", () => {
    for (const variant of COMPUTER_VARIANTS) {
      for (const language of COMPUTER_LANGUAGES) {
        const defsA: string[] = [];
        const defsB: string[] = [];
        const a = renderCodeComputer(
          {
            id: `pc-${variant.id}-${language.id}`,
            width: 460,
            height: 230,
            variant: variant.id,
            language: language.id,
            seed: 101,
            title: "dev@gitskin:~/src",
            primary: "#34d399",
            secondary: "#38bdf8",
            accent: "#f59e0b",
            screen: "#061014",
            label: "#cbd5e1",
            fontFamily: FONT_OPTIONS[0]!.value,
            speedSeconds: 9,
            animate: true,
          },
          defsA,
        );
        const b = renderCodeComputer(
          {
            id: `pc-${variant.id}-${language.id}`,
            width: 460,
            height: 230,
            variant: variant.id,
            language: language.id,
            seed: 987654,
            title: "dev@gitskin:~/src",
            primary: "#34d399",
            secondary: "#38bdf8",
            accent: "#f59e0b",
            screen: "#061014",
            label: "#cbd5e1",
            fontFamily: FONT_OPTIONS[0]!.value,
            speedSeconds: 9,
            animate: true,
          },
          defsB,
        );
        expect(a).toContain(`data-code-computer="${variant.id}"`);
        expect(a).not.toMatch(/NaN|Infinity/);
        expect(defsA.length).toBeGreaterThan(0);
        expect(a).not.toBe(b);
      }
    }
  });

  it("collides strictly with real populated commit cells and emits collision effects", () => {
    const emptyWeek = () =>
      Array.from({ length: 7 }, (_, r) => ({
        date: `2026-01-0${r + 1}`,
        count: 0,
        level: 0 as 0 | 1 | 2 | 3 | 4,
      }));
    const sparse = Array.from({ length: 18 }, () => emptyWeek());
    sparse[2]![5] = { date: "2026-01-20", count: 14, level: 4 };
    sparse[8]![2] = { date: "2026-02-25", count: 5, level: 2 };
    sparse[14]![4] = { date: "2026-04-08", count: 9, level: 3 };

    const dense = Array.from({ length: 18 }, () =>
      Array.from({ length: 7 }, (_, r) => ({
        date: `2026-01-0${r + 1}`,
        count: 4,
        level: 2 as const,
      })),
    );

    const allowedKeys = new Set(["2,5", "8,2", "14,4"]);

    for (const game of CONTRIBUTION_GAMES) {
      const svgSparse = renderContributionGame({
        id: `sp-${game.id}`,
        game: game.id,
        width: 780,
        height: 190,
        weeks: sparse,
        primary: "#34d399",
        secondary: "#38bdf8",
        tertiary: "#818cf8",
        emptyCell: "#132224",
        label: "#9fb1ad",
        fontFamily: FONT_OPTIONS[0]!.value,
        duration: 16,
        animate: true,
        maxWeeks: 18,
      });
      const svgDense = renderContributionGame({
        id: `dn-${game.id}`,
        game: game.id,
        width: 780,
        height: 190,
        weeks: dense,
        primary: "#34d399",
        secondary: "#38bdf8",
        tertiary: "#818cf8",
        emptyCell: "#132224",
        label: "#9fb1ad",
        fontFamily: FONT_OPTIONS[0]!.value,
        duration: 16,
        animate: true,
        maxWeeks: 18,
      });

      const hitMatches = [...svgSparse.matchAll(/data-commit-cell="([^"]+)"[^>]*data-hit-time="/g)];
      expect(hitMatches.length).toBeGreaterThan(0);
      for (const m of hitMatches) {
        expect(allowedKeys.has(m[1]!)).toBe(true);
      }

      // Every keyTimes list must be strictly within [0, 1] and non-decreasing
      for (const km of svgSparse.matchAll(/keyTimes="([^"]+)"/g)) {
        const nums = km[1]!.split(";").map(Number);
        expect(nums[0]).toBe(0);
        expect(nums[nums.length - 1]).toBe(1);
        for (let i = 1; i < nums.length; i++) {
          expect(nums[i]!).toBeGreaterThanOrEqual(nums[i - 1]!);
        }
      }

      expect(svgSparse).not.toBe(svgDense);
      expect(svgSparse).not.toMatch(/NaN|Infinity/);
      if (game.id !== "snake") {
        expect(svgSparse).toContain('data-collision-flash="true"');
        expect(svgSparse).toContain('data-collision-burst="true"');
      }
      if (game.id === "fighter_jet" || game.id === "space_invaders") {
        expect(svgSparse).toContain('data-collision-shot="true"');
      }
    }
  });

  it("embeds 26 real looping GIF89a data URIs including Dino and arcade GIFs", () => {
    expect(ANIMATED_GIF_ASSETS.some((g) => g.id === "dino-game")).toBe(true);
    expect(ANIMATED_GIF_ASSETS.some((g) => g.id === "dino-night")).toBe(true);
    expect(ANIMATED_GIF_ASSETS.some((g) => g.id === "dino-desert")).toBe(true);
    expect(ANIMATED_GIF_ASSETS.some((g) => g.id === "snake-arcade")).toBe(true);
    expect(ANIMATED_GIF_ASSETS.some((g) => g.id === "ufo-beam")).toBe(true);
    expect(ANIMATED_GIF_ASSETS.some((g) => g.id === "audio-wave")).toBe(true);
    expect(ANIMATED_GIF_ASSETS.length).toBe(26);
    for (const gif of ANIMATED_GIF_ASSETS) {
      expect(gif.dataUri.startsWith("data:image/gif;base64,")).toBe(true);
      const raw = Buffer.from(gif.dataUri.split(",")[1] ?? "", "base64");
      expect(raw.subarray(0, 6).toString("ascii")).toBe("GIF89a");
      expect(raw.includes(Buffer.from("NETSCAPE2.0"))).toBe(true);
      expect(raw[raw.length - 1]).toBe(0x3b);
    }

    const dino = ANIMATED_GIF_ASSETS.find((g) => g.id === "dino-game")!;
    const scene: SceneDocument = {
      version: 2,
      canvas: {
        width: 400,
        height: 200,
        background: solidFill("#0d1117"),
        borderRadius: 12,
        borderColor: "#34d399",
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
          id: "img-dino",
          name: "Dino Runner GIF",
          type: "image",
          x: 40,
          y: 40,
          width: 288,
          height: 115,
          rotation: 0,
          opacity: 1,
          visible: true,
          locked: false,
          borderRadius: 8,
          borderColor: "#34d399",
          borderWidth: 1,
          borderDashed: false,
          shadowGlow: 0,
          glowColor: "#34d399",
          fill: solidFill("#0d1117"),
          animation: { ...DEFAULT_ANIM },
          sourceMode: "custom_data",
          customDataUri: dino.dataUri,
          objectFit: "contain",
          altText: "Dino Runner GIF",
          showReticles: false,
        },
      ],
    };
    const svg = compileSceneSvg(scene, stats);
    expect(svg).toContain('href="data:image/gif;base64,');
  });

  it("fits imported custom image dimensions proportionally inside bounds", () => {
    const wide = fitImportedSize(1600, 800, 320, 220);
    expect(wide).toEqual({ width: 320, height: 160 });
    const tall = fitImportedSize(500, 1000, 320, 220);
    expect(tall).toEqual({ width: 110, height: 220 });
  });

  it("provides 60 real categorized brand logos with style, motion, and custom logo support", () => {
    expect(TECH_LOGOS.length).toBeGreaterThanOrEqual(55);
    const legacy = ["python", "javascript", "typescript", "react", "nextjs", "nodejs", "docker", "git", "github", "cpp", "esp8266", "postgresql", "mongodb", "linux", "tailwind", "html5", "css3", "rust", "go", "java", "ai", "aws", "firebase", "arduino"];
    for (const id of legacy) {
      expect(TECH_LOGOS.some((l) => l.id === id)).toBe(true);
    }
    expect(new Set(TECH_LOGOS.map((l) => l.category))).toEqual(new Set(TECH_LOGO_CATEGORIES));

    const react = TECH_LOGOS.find((l) => l.id === "react")!;
    for (const style of LOGO_STYLES) {
      const rendered = renderTechLogoSvg(react, { style: style.id, uid: `test-${style.id}` });
      expect(rendered.markup.length).toBeGreaterThan(20);
      expect(rendered.markup).not.toMatch(/NaN|Infinity|undefined/);
      if (style.id === "neon") expect(rendered.filterAttr).toContain("lg-neon-");
      if (style.id === "outline") expect(rendered.markup).toContain('fill="none"');
    }

    for (const motion of LOGO_MOTIONS) {
      const scene: SceneDocument = {
        version: 2,
        canvas: {
          width: 260,
          height: 80,
          background: solidFill("#0d1117"),
          borderRadius: 10,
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
            id: `tb-${motion.id}`,
            name: "React",
            type: "tech_badge",
            x: 20,
            y: 20,
            width: 120,
            height: 36,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            borderRadius: 9,
            borderColor: "#61dafb",
            borderWidth: 1,
            borderDashed: false,
            shadowGlow: 0,
            glowColor: "#61dafb",
            fill: solidFill("#0b1516"),
            animation: { ...DEFAULT_ANIM },
            techId: "react",
            label: "React",
            displayMode: "both",
            logoStyle: "glossy",
            logoMotion: motion.id,
            customIconDataUri: motion.id === "static" ? ANIMATED_GIF_ASSETS[0]!.dataUri : null,
            iconColor: "#61dafb",
            iconSize: 18,
            fontFamily: FONT_OPTIONS[0]!.value,
            fontSize: 11,
            textColor: "#e6edf3",
            gap: 8,
          },
        ],
      };
      const svg = compileSceneSvg(scene, stats, { animate: true });
      expect(svg).not.toMatch(/NaN|Infinity|undefined/);
      if (motion.id === "static") expect(svg).toContain('href="data:image/gif;base64,');
      else if (motion.id === "shimmer") expect(svg).toContain("tb-sg-");
      else if (motion.id === "scan") expect(svg).toContain("tb-scbg-");
      else expect(svg).toContain(`@keyframes lga-tb-${motion.id}`);
    }
    expect(LOGO_STYLES.length).toBe(12);
    expect(LOGO_MOTIONS.length).toBe(10);
  });

  it("propagates chosen font to stat_card, repo_card, and city nodes without hardcoded overrides", () => {
    const chosen = FONT_OPTIONS.find((f) => f.label === "Caveat Script")!.value;
    const base = buildAtomicPreset("cyber-console");
    const updated = { ...base, nodes: withTemplateFont(base.nodes, chosen) };
    const svg = compileSceneSvg(
      updated,
      { ...stats, avatarDataUri: "data:image/png;base64,iVBORw0KGgo=" },
      { animate: false },
    );
    expect(svg).toContain("Caveat");
    expect(svg).not.toContain('font-family="Inter,Segoe UI,sans-serif"');
    expect(svg).not.toContain('font-family="monospace"');
  });
});
