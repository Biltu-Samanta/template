import { describe, expect, it } from "vitest";
import {
  COMPUTER_VARIANTS,
  CONTRIBUTION_GAMES,
  DEFAULT_ANIM,
  solidFill,
  type SceneNode,
} from "@/types/scene";
import {
  describeNodeSummary,
  getNodePreviewSpec,
  renderElementMiniSvg,
} from "@/components/builder/StudioElementPreview";

const ALL_PREVIEW_KEYS = [
  "heading",
  "text",
  "typing",
  "image",
  "rect",
  "circle",
  "pill",
  "link",
  "divider",
  "divider_bus",
  "divider_ic",
  "divider_ecg",
  "divider_hex",
  "straight",
  "dashed",
  "double_rail",
  "waveform",
  "fiber_optic",
  "stat",
  "stat_gauge",
  "stat_spark",
  "stat_hud",
  "stat_pill",
  "gradient_banner",
  "terminal_kv",
  "lang_bar",
  "lang_donut",
  "lang_list",
  "lang_cols",
  "lang_radar",
  "pills",
  "repo",
  "repo_term",
  "repo_bp",
  "repo_split",
  "minimal",
  "spotlight",
  "city",
  "pond",
  "computer",
  ...CONTRIBUTION_GAMES.map((g) => g.id),
];

const BASE = {
  id: "n-test",
  x: 0,
  y: 0,
  width: 240,
  height: 80,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
  borderRadius: 8,
  borderColor: "#1b3a34",
  borderWidth: 1,
  borderDashed: false,
  shadowGlow: 0,
  glowColor: "#34d399",
  fill: solidFill("#0b1516"),
  animation: { ...DEFAULT_ANIM },
};

describe("StudioElementPreview", () => {
  it("renders valid mini SVG markup for every studio element and computer variant", () => {
    for (const key of ALL_PREVIEW_KEYS) {
      const svg = renderElementMiniSvg(key, undefined, `t-${key}`);
      expect(svg).toContain("<svg");
      expect(svg).toContain("</svg>");
      expect(svg).not.toContain("NaN");
      expect(svg).not.toContain("undefined");
      expect(svg).toContain(`id="sp-em-t-${key}"`);
    }
    for (const v of COMPUTER_VARIANTS) {
      const svg = renderElementMiniSvg("computer", v.id, `pc-${v.id}`);
      expect(svg).toContain("<svg");
      expect(svg).not.toContain("NaN");
      expect(svg).not.toContain("undefined");
      if (v.id === "retro_crt") {
        expect(svg).toContain("C:\\&gt; _");
      }
    }
  });

  it("produces readable summaries and preview specs for every SceneNode type", () => {
    const sampleNodes: SceneNode[] = [
      {
        ...BASE,
        type: "text",
        name: "Title",
        text: "Hello World",
        fontFamily: "monospace",
        fontSize: 32,
        fontWeight: 800,
        letterSpacing: 0,
        lineHeight: 1.2,
        textColor: "#fff",
        align: "left",
        paddingX: 0,
      },
      {
        ...BASE,
        type: "text",
        name: "Bio",
        text: "Shipping clean TypeScript daily",
        fontFamily: "sans-serif",
        fontSize: 14,
        fontWeight: 400,
        letterSpacing: 0,
        lineHeight: 1.4,
        textColor: "#ccc",
        align: "left",
        paddingX: 0,
      },
      {
        ...BASE,
        type: "typing_text",
        name: "Role",
        prefix: "$ ",
        roles: ["Builder", "Designer"],
        fontFamily: "monospace",
        fontSize: 16,
        fontWeight: 700,
        textColor: "#34d399",
        cursorColor: "#38bdf8",
        cycleSeconds: 4,
      },
      {
        ...BASE,
        type: "image",
        name: "Avatar",
        sourceMode: "github_avatar",
        customDataUri: null,
        objectFit: "cover",
        altText: "Avatar",
        showReticles: false,
      },
      {
        ...BASE,
        type: "image",
        name: "Campfire GIF",
        sourceMode: "custom_data",
        customDataUri: "data:image/gif;base64,R0lGODlh",
        objectFit: "contain",
        altText: "campfire.gif",
        showReticles: false,
      },
      { ...BASE, type: "shape", name: "Orb", shapeKind: "circle" },
      {
        ...BASE,
        type: "tech_badge",
        name: "React",
        techId: "react",
        label: "React",
        displayMode: "both",
        logoStyle: "neon",
        logoMotion: "pulse",
        iconColor: "#61dafb",
        iconSize: 20,
        fontFamily: "monospace",
        fontSize: 12,
        textColor: "#fff",
        gap: 6,
      },
      {
        ...BASE,
        type: "link",
        name: "LinkedIn",
        platform: "linkedin",
        label: "LinkedIn",
        url: "https://linkedin.com/in/alex",
        linkStyle: "pill",
        iconColor: "#0a66c2",
        textColor: "#fff",
        subTextColor: "#999",
        fontFamily: "sans-serif",
        fontSize: 12,
        showArrow: true,
        showSubtitle: false,
      },
      {
        ...BASE,
        type: "divider",
        name: "Bus",
        strokeColor: "#34d399",
        secondaryColor: "#38bdf8",
        strokeWidth: 2,
        packetSpeed: 3,
        showPackets: true,
        variant: "bus_4",
      },
      {
        ...BASE,
        type: "stat_card",
        name: "KPI",
        variant: "gauge",
        metric: "contributions",
        label: "Commits",
        sublabel: "Last year",
        accentColor: "#34d399",
        valueColor: "#fff",
        labelColor: "#999",
        fontFamily: "monospace",
        valueSize: 24,
      },
      {
        ...BASE,
        type: "lang_bar",
        name: "Langs",
        variant: "radar",
        title: "Languages",
        barHeight: 10,
        showLegend: true,
        labelColor: "#ccc",
        fontFamily: "monospace",
      },
      {
        ...BASE,
        type: "repo_card",
        name: "Repo",
        variant: "blueprint",
        repoIndex: 0,
        accentColor: "#38bdf8",
        titleColor: "#fff",
        descColor: "#ccc",
        metaColor: "#999",
        showSprite: false,
        fontFamily: "monospace",
      },
      {
        ...BASE,
        type: "city",
        name: "City",
        title: "SKYLINE",
        accentPrimary: "#34d399",
        accentSecondary: "#38bdf8",
        accentTertiary: "#818cf8",
        baseColor: "#0b1516",
        labelColor: "#ccc",
        fontFamily: "monospace",
      },
      {
        ...BASE,
        type: "pond",
        name: "Pond",
        title: "KOI",
        waterColor: "#0e5868",
        deepColor: "#083340",
        fishPrimary: "#fb923c",
        fishSecondary: "#f472b6",
        fishTertiary: "#fef08a",
        labelColor: "#ccc",
        speedSeconds: 18,
        fontFamily: "monospace",
      },
      {
        ...BASE,
        type: "computer",
        name: "PC",
        title: "RIG",
        variant: "cyber_rig",
        language: "rust",
        seed: 7,
        primaryColor: "#34d399",
        secondaryColor: "#38bdf8",
        accentColor: "#818cf8",
        screenColor: "#050b0d",
        labelColor: "#ccc",
        speedSeconds: 12,
        fontFamily: "monospace",
      },
      {
        ...BASE,
        type: "snake",
        name: "Game",
        title: "BREAKOUT",
        game: "breakout",
        snakeColor: "#34d399",
        accentSecondary: "#38bdf8",
        accentTertiary: "#818cf8",
        emptyCellColor: "#132224",
        labelColor: "#ccc",
        sweepSeconds: 18,
        fontFamily: "monospace",
      },
    ];

    for (const node of sampleNodes) {
      const summary = describeNodeSummary(node);
      expect(summary.badge.length).toBeGreaterThan(0);
      expect(summary.preview.length).toBeGreaterThan(0);
      expect(["text", "media", "data", "scenes"]).toContain(summary.category);

      const spec = getNodePreviewSpec(node);
      const svg = renderElementMiniSvg(spec.kind, spec.variant, `node-${node.type}`);
      expect(svg).toContain("<svg");
      expect(svg).not.toContain("NaN");
    }

    expect(describeNodeSummary(sampleNodes[0]!).badge).toBe("Heading");
    expect(describeNodeSummary(sampleNodes[1]!).badge).toBe("Note");
    expect(describeNodeSummary(sampleNodes[4]!).badge).toBe("GIF");
    expect(describeNodeSummary(sampleNodes[6]!).preview).toContain("neon");
    expect(describeNodeSummary(sampleNodes[7]!).preview).toContain("linkedin.com");
    expect(describeNodeSummary(sampleNodes[14]!).preview).toContain("rust");
  });
});
