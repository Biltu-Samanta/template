import { describe, expect, it } from "vitest";
import {
  LINK_PLATFORMS,
  compileReadmeLinkBadges,
  compileSceneReadme,
  detectPlatformFromUrl,
  formatLinkHost,
  sanitizeLinkUrl,
} from "@/lib/social-links";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { compileBlockSvg, compileReadmeMarkdown } from "@/lib/svg-compiler";
import { withTemplateFont } from "@/components/builder/template-customization";
import { buildFallbackProfile } from "@/lib/github.server";
import { getSeedSkins } from "@/lib/seed-skins";
import {
  DEFAULT_ANIM,
  FONT_OPTIONS,
  LINK_STYLES,
  solidFill,
  type LinkNode,
  type SceneDocument,
} from "@/types/scene";

function makeLinkNode(overrides: Partial<LinkNode> = {}): LinkNode {
  return {
    id: overrides.id ?? "ln-1",
    name: overrides.name ?? "Portfolio Link",
    type: "link",
    x: 40,
    y: 40,
    width: 180,
    height: 40,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    borderRadius: 99,
    borderColor: "#10b981",
    borderWidth: 1,
    borderDashed: false,
    shadowGlow: 0,
    glowColor: "#10b981",
    fill: solidFill("#0b1516"),
    animation: { ...DEFAULT_ANIM },
    platform: "portfolio",
    label: "Portfolio",
    url: "https://alex.dev",
    subtitle: "alex.dev",
    linkStyle: "pill",
    iconColor: "#10b981",
    textColor: "#f8fafc",
    subTextColor: "#94a3b8",
    fontFamily: FONT_OPTIONS[0]!.value,
    fontSize: 12,
    showArrow: true,
    showSubtitle: false,
    ...overrides,
  };
}

function makeScene(nodes: SceneDocument["nodes"]): SceneDocument {
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 220,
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

describe("Custom social & portfolio links", () => {
  it("normalizes safe URLs and blocks unsafe schemes", () => {
    expect(sanitizeLinkUrl("alex.dev")).toBe("https://alex.dev/");
    expect(sanitizeLinkUrl("https://instagram.com/alex")).toBe("https://instagram.com/alex");
    expect(sanitizeLinkUrl("hi@alex.dev")).toBe("mailto:hi@alex.dev");
    expect(sanitizeLinkUrl("mailto:hi@alex.dev")).toBe("mailto:hi@alex.dev");
    expect(sanitizeLinkUrl("http://localhost:3000/test")).toBe("http://localhost:3000/test");

    expect(sanitizeLinkUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeLinkUrl("data:text/html,<script>alert(1)</script>")).toBeNull();
    expect(sanitizeLinkUrl("vbscript:msgbox(1)")).toBeNull();
    expect(sanitizeLinkUrl("not a url")).toBeNull();
    expect(sanitizeLinkUrl("")).toBeNull();
  });

  it("auto-detects popular platforms from URLs", () => {
    expect(detectPlatformFromUrl("https://www.instagram.com/alex")).toBe("instagram");
    expect(detectPlatformFromUrl("https://linkedin.com/in/alex-dev")).toBe("linkedin");
    expect(detectPlatformFromUrl("https://x.com/alex")).toBe("x");
    expect(detectPlatformFromUrl("https://twitter.com/alex")).toBe("x");
    expect(detectPlatformFromUrl("https://youtube.com/@alex")).toBe("youtube");
    expect(detectPlatformFromUrl("https://github.com/alex")).toBe("github");
    expect(detectPlatformFromUrl("https://dev.to/alex")).toBe("devto");
    expect(detectPlatformFromUrl("hi@alex.dev")).toBe("email");
    expect(detectPlatformFromUrl("https://alex.dev")).toBe("portfolio");
    expect(detectPlatformFromUrl("https://alex.github.io")).toBe("portfolio");
    expect(formatLinkHost("https://www.linkedin.com/in/alex/")).toBe("linkedin.com/in/alex");
  });

  it("renders all platforms and all 5 link styles cleanly as clickable SVG links", () => {
    const stats = buildFallbackProfile("link-dev");
    const customFont = FONT_OPTIONS.find((f) => f.label === "Playfair Display")!.value;

    const nodes = LINK_PLATFORMS.map((pl, i) =>
      makeLinkNode({
        id: `ln-${pl.id}`,
        platform: pl.id,
        label: pl.label,
        url: pl.placeholder,
        iconColor: pl.brandColor,
        linkStyle: LINK_STYLES[i % LINK_STYLES.length]!.id,
      }),
    );

    const updated = withTemplateFont(nodes, customFont);
    const svg = compileSceneSvg(makeScene(updated), stats, { animate: true });

    expect(svg).toContain('data-link-node="true"');
    expect(svg).toContain('data-link-platform="portfolio"');
    expect(svg).toContain('data-link-platform="instagram"');
    expect(svg).toContain('data-link-platform="linkedin"');
    expect(svg).toContain('target="_blank"');
    expect(svg).toContain("Playfair Display");
    expect(svg.match(/<a href=/g)?.length).toBe(LINK_PLATFORMS.length);
    expect(svg).not.toMatch(/NaN|Infinity|undefined/);
  });

  it("omits unsafe href wrappers in SVG while keeping label visible", () => {
    const stats = buildFallbackProfile("safe-dev");
    const svg = compileSceneSvg(
      makeScene([
        makeLinkNode({
          id: "ln-bad",
          label: "Unsafe Test",
          url: "javascript:alert(1)",
        }),
      ]),
      stats,
    );
    expect(svg).toContain("Unsafe Test");
    expect(svg).not.toContain("<a href=");
    expect(svg).not.toContain("javascript:");
  });

  it("exports clickable GitHub README badges alongside the stable scene URL", () => {
    const scene = makeScene([
      makeLinkNode({ id: "l1", platform: "portfolio", label: "Portfolio", url: "https://alex.dev" }),
      makeLinkNode({ id: "l2", platform: "instagram", label: "Instagram", url: "https://instagram.com/alex", iconColor: "#e4405f" }),
      makeLinkNode({ id: "l3", platform: "linkedin", label: "LinkedIn", url: "https://linkedin.com/in/alex", iconColor: "#0a66c2" }),
      makeLinkNode({ id: "l4", platform: "x", label: "Hidden", url: "https://x.com/hidden", visible: false }),
      makeLinkNode({ id: "l5", platform: "custom", label: "Bad", url: "javascript:void(0)" }),
    ]);

    const md = compileSceneReadme(scene, "alex-dev", "https://gitskin.example", "My Skin", "my-skin");
    expect(md).toContain("https://gitskin.example/api/render?slug=my-skin&username=alex-dev&block=scene");
    expect(md).toContain('href="https://alex.dev/"');
    expect(md).toContain('href="https://instagram.com/alex"');
    expect(md).toContain('href="https://linkedin.com/in/alex"');
    expect(md).toContain("img.shields.io/badge/Instagram-E4405F");
    expect(md).not.toContain("https://x.com/hidden");
    expect(md).not.toContain("javascript:");

    const directBadges = compileReadmeLinkBadges([{ label: "Custom-Hub", url: "my-site.io" }]);
    expect(directBadges).toContain('href="https://my-site.io/"');
    expect(directBadges).toContain("Custom--Hub");
  });

  it("wires clickable links for legacy nav_pills blocks in SVG and README", () => {
    const stats = buildFallbackProfile("block-dev");
    const theme = getSeedSkins()[0]!.theme;
    const block = {
      id: "nav-1",
      type: "nav_pills" as const,
      label: "Nav",
      visible: true,
      x: 0,
      y: 0,
      width: 860,
      props: {
        links: [
          { label: "Portfolio", url: "https://alex.dev", primary: true },
          { label: "LinkedIn", url: "https://linkedin.com/in/alex" },
        ],
      },
    };
    const svg = compileBlockSvg(block, theme, stats, "dark");
    expect(svg).toContain('<a href="https://alex.dev/"');
    expect(svg).toContain('<a href="https://linkedin.com/in/alex"');

    const md = compileReadmeMarkdown(
      { slug: "cyber-console", name: "Cyber Console", blocks: [block] },
      "block-dev",
      "https://gitskin.example",
    );
    expect(md).toContain('href="https://alex.dev/"');
    expect(md).toContain('href="https://linkedin.com/in/alex"');
  });
});
