import {
  DEFAULT_ANIM,
  FONT_OPTIONS,
  solidFill,
  type DividerVariant,
  type LangBarVariant,
  type LinkPlatform,
  type RepoCardVariant,
  type SceneDocument,
  type SceneNode,
  type StatCardVariant,
} from "@/types/scene";

const MONO = FONT_OPTIONS[18]?.value ?? FONT_OPTIONS[0]?.value ?? "monospace"; // IBM Plex Mono
const SANS = FONT_OPTIONS[8]?.value ?? FONT_OPTIONS[1]?.value ?? "sans-serif"; // Geist
const GROTESK = FONT_OPTIONS[2]?.value ?? FONT_OPTIONS[1]?.value ?? "sans-serif"; // Space Grotesk
const SERIF_DISP = FONT_OPTIONS[16]?.value ?? FONT_OPTIONS[5]?.value ?? "serif"; // Playfair Display
const SERIF_EDIT = FONT_OPTIONS[15]?.value ?? FONT_OPTIONS[5]?.value ?? "serif"; // Instrument Serif

function base(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  opts: Partial<{
    borderRadius: number;
    borderColor: string;
    borderWidth: number;
    borderDashed: boolean;
    fill: SceneNode["fill"];
    opacity: number;
    rotation: number;
  }> = {},
) {
  return {
    id,
    name,
    x,
    y,
    width,
    height,
    rotation: opts.rotation ?? 0,
    opacity: opts.opacity ?? 1,
    visible: true,
    locked: false,
    borderRadius: opts.borderRadius ?? 0,
    borderColor: opts.borderColor ?? "#27272a",
    borderWidth: opts.borderWidth ?? 0,
    borderDashed: opts.borderDashed ?? false,
    shadowGlow: 0,
    glowColor: "#18181b",
    fill: opts.fill ?? { ...solidFill("transparent"), kind: "none" as const },
    animation: { ...DEFAULT_ANIM },
  };
}

function rect(
  id: string,
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  opts: { radius?: number; border?: string; bw?: number; circle?: boolean } = {},
): SceneNode {
  return {
    ...base(id, name, x, y, w, h, {
      fill: solidFill(color),
      borderRadius: opts.circle ? 999 : (opts.radius ?? 0),
      ...(opts.border ? { borderColor: opts.border, borderWidth: opts.bw ?? 1 } : {}),
    }),
    type: "shape",
    shapeKind: opts.circle ? "circle" : "rect",
  };
}

function text(
  id: string,
  name: string,
  value: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    font?: string;
    size?: number;
    weight?: number;
    color?: string;
    align?: "left" | "center" | "right";
    tracking?: number;
    lh?: number;
    fill?: SceneNode["fill"];
    border?: string;
    bw?: number;
    radius?: number;
  } = {},
): SceneNode {
  return {
    ...base(id, name, x, y, w, h, {
      ...(opts.fill ? { fill: opts.fill } : {}),
      borderColor: opts.border ?? "#27272a",
      borderWidth: opts.bw ?? 0,
      borderRadius: opts.radius ?? 0,
    }),
    type: "text",
    text: value,
    fontFamily: opts.font ?? SANS,
    fontSize: opts.size ?? 12,
    fontWeight: opts.weight ?? 500,
    letterSpacing: opts.tracking ?? 0,
    lineHeight: opts.lh ?? 1.35,
    textColor: opts.color ?? "#18181b",
    textGradient: null,
    align: opts.align ?? "left",
    paddingX: opts.bw ? 8 : 0,
  };
}

function stat(
  id: string,
  metric: "contributions" | "public_repos" | "stars" | "best_streak" | "followers" | "active_days",
  label: string,
  sublabel: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    variant?: StatCardVariant;
    bg: string;
    border?: string;
    bw?: number;
    accent: string;
    value: string;
    labelColor: string;
    font?: string;
    radius?: number;
    valueSize?: number;
  },
): SceneNode {
  return {
    ...base(id, label, x, y, w, h, {
      fill: solidFill(opts.bg),
      borderRadius: opts.radius ?? 0,
      borderColor: opts.border ?? opts.bg,
      borderWidth: opts.bw ?? 0,
    }),
    type: "stat_card",
    variant: opts.variant ?? "classic",
    metric,
    label,
    sublabel,
    accentColor: opts.accent,
    valueColor: opts.value,
    labelColor: opts.labelColor,
    fontFamily: opts.font ?? MONO,
    valueSize: opts.valueSize ?? 30,
  };
}

function repo(
  id: string,
  repoIndex: number,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    variant?: RepoCardVariant;
    bg: string;
    border: string;
    bw?: number;
    accent: string;
    title: string;
    desc: string;
    meta: string;
    font?: string;
    radius?: number;
  },
): SceneNode {
  return {
    ...base(id, `Repository ${repoIndex + 1}`, x, y, w, h, {
      fill: solidFill(opts.bg),
      borderColor: opts.border,
      borderWidth: opts.bw ?? 1,
      borderRadius: opts.radius ?? 0,
    }),
    type: "repo_card",
    variant: opts.variant ?? "minimal",
    repoIndex,
    accentColor: opts.accent,
    titleColor: opts.title,
    descColor: opts.desc,
    metaColor: opts.meta,
    showSprite: false,
    fontFamily: opts.font ?? MONO,
  };
}

function lang(
  id: string,
  title: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: {
    variant?: LangBarVariant;
    bg: string;
    border: string;
    bw?: number;
    label: string;
    font?: string;
    radius?: number;
  },
): SceneNode {
  return {
    ...base(id, title, x, y, w, h, {
      fill: solidFill(opts.bg),
      borderColor: opts.border,
      borderWidth: opts.bw ?? 0,
      borderRadius: opts.radius ?? 0,
    }),
    type: "lang_bar",
    variant: opts.variant ?? "bars_list",
    title,
    barHeight: 8,
    showLegend: true,
    labelColor: opts.label,
    fontFamily: opts.font ?? MONO,
  };
}

function rule(
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  stroke: string,
  secondary: string,
  variant: DividerVariant = "straight",
): SceneNode {
  return {
    ...base(id, "Section Rule", x, y, w, h),
    type: "divider",
    strokeColor: stroke,
    secondaryColor: secondary,
    strokeWidth: 1,
    packetSpeed: 6,
    showPackets: false,
    variant,
  };
}

function linkChip(
  id: string,
  platform: LinkPlatform,
  label: string,
  url: string,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { bg: string; border: string; icon: string; text: string; sub: string; radius?: number },
): SceneNode {
  return {
    ...base(id, `${label} Link`, x, y, w, h, {
      fill: solidFill(opts.bg),
      borderColor: opts.border,
      borderWidth: 1,
      borderRadius: opts.radius ?? 6,
    }),
    type: "link",
    platform,
    label,
    url,
    linkStyle: "pill",
    iconColor: opts.icon,
    textColor: opts.text,
    subTextColor: opts.sub,
    fontFamily: SANS,
    fontSize: 11,
    showArrow: true,
    showSubtitle: false,
  };
}

function canvasDoc(bg: string, height: number, nodes: SceneNode[], border: string, radius = 0): SceneDocument {
  return {
    version: 2,
    canvas: {
      width: 860,
      height,
      background: solidFill(bg),
      borderRadius: radius,
      borderColor: border,
      borderWidth: 1,
      showGrid: false,
      gridColor: border,
      gridSize: 24,
      gridOpacity: 0.08,
      showScanlines: false,
      scanlineOpacity: 0,
      globalAnimationSpeed: 1,
    },
    nodes,
  };
}

/**
 * 1. Braun Spec Sheet — Dieter Rams / SK 4 industrial product sheet aesthetic.
 * Matte warm aluminum, strict hairline grid, single signal-orange accent.
 */
export function buildDieterBraun(): SceneDocument {
  const bg = "#eceae4";
  const panel = "#f5f3ee";
  const line = "#c9c4ba";
  const ink = "#1a1a18";
  const muted = "#5f5c55";
  const signal = "#d9480f";

  return canvasDoc(
    bg,
    1020,
    [
      rect("db-top-bar", "Top Spec Bar", 40, 32, 780, 2, ink),
      rect("db-dot", "Power Indicator", 40, 50, 10, 10, signal, { circle: true }),
      text("db-maker", "Manufacturer Label", "ENGINEER SPECIFICATION  ·  NO. 01", 60, 46, 420, 20, {
        font: MONO,
        size: 10,
        weight: 600,
        color: muted,
        tracking: 1.4,
      }),
      text("db-yr", "Year", "GITHUB  /  2027", 650, 46, 170, 20, {
        font: MONO,
        size: 10,
        weight: 600,
        color: muted,
        align: "right",
        tracking: 1,
      }),
      text("db-name", "Display Name", "{{displayName}}", 40, 92, 540, 62, {
        font: GROTESK,
        size: 48,
        weight: 700,
        color: ink,
        tracking: -1.8,
        lh: 1.05,
      }),
      text("db-handle", "Handle & Languages", "{{handle}}   —   {{langs}}", 40, 158, 540, 24, {
        font: MONO,
        size: 11,
        weight: 500,
        color: signal,
      }),
      text("db-bio", "Summary", "{{bio}}", 40, 198, 540, 58, {
        font: SANS,
        size: 14.5,
        weight: 400,
        color: muted,
        lh: 1.5,
      }),
      {
        ...base("db-av", "Portrait", 684, 92, 136, 136, {
          borderRadius: 4,
          borderColor: line,
          borderWidth: 1,
          fill: solidFill(panel),
        }),
        type: "image",
        sourceMode: "github_avatar",
        customDataUri: null,
        objectFit: "cover",
        altText: "Portrait",
        showReticles: false,
      },
      rect("db-div1", "Header Rule", 40, 278, 780, 1, line),
      // 4 crisp specification columns
      stat("db-s1", "contributions", "01 / COMMITS (1Y)", "{{activeDays}} active days", 40, 298, 190, 94, {
        variant: "classic",
        bg: panel,
        border: line,
        bw: 1,
        accent: signal,
        value: ink,
        labelColor: muted,
        valueSize: 28,
      }),
      stat("db-s2", "public_repos", "02 / REPOSITORIES", "{{ownRepos}} originals", 238, 298, 190, 94, {
        variant: "classic",
        bg: panel,
        border: line,
        bw: 1,
        accent: ink,
        value: ink,
        labelColor: muted,
        valueSize: 28,
      }),
      stat("db-s3", "best_streak", "03 / BEST STREAK", "current: {{currentStreak}}", 436, 298, 190, 94, {
        variant: "classic",
        bg: panel,
        border: line,
        bw: 1,
        accent: ink,
        value: ink,
        labelColor: muted,
        valueSize: 28,
      }),
      stat("db-s4", "stars", "04 / STARS", "{{forks}} forks", 634, 298, 186, 94, {
        variant: "classic",
        bg: panel,
        border: line,
        bw: 1,
        accent: ink,
        value: ink,
        labelColor: muted,
        valueSize: 28,
      }),
      text("db-work-lbl", "Projects Header", "SELECTED WORK", 40, 422, 400, 20, {
        font: MONO,
        size: 10.5,
        weight: 600,
        color: muted,
        tracking: 1.5,
      }),
      rect("db-div2", "Projects Rule", 40, 446, 780, 1, ink),
      repo("db-r0", 0, 40, 464, 380, 128, {
        variant: "minimal",
        bg: panel,
        border: line,
        accent: signal,
        title: ink,
        desc: muted,
        meta: muted,
      }),
      repo("db-r1", 1, 440, 464, 380, 128, {
        variant: "minimal",
        bg: panel,
        border: line,
        accent: ink,
        title: ink,
        desc: muted,
        meta: muted,
      }),
      repo("db-r2", 2, 40, 608, 380, 128, {
        variant: "minimal",
        bg: panel,
        border: line,
        accent: ink,
        title: ink,
        desc: muted,
        meta: muted,
      }),
      repo("db-r3", 3, 440, 608, 380, 128, {
        variant: "minimal",
        bg: panel,
        border: line,
        accent: ink,
        title: ink,
        desc: muted,
        meta: muted,
      }),
      lang("db-lang", "MATERIAL COMPOSITION / LANGUAGES", 40, 760, 780, 118, {
        variant: "bars_list",
        bg: panel,
        border: line,
        bw: 1,
        label: ink,
      }),
      // Minimal bottom architectural signature + link
      {
        ...base("db-rule-b", "Bottom Hairline", 40, 906, 780, 16),
        type: "divider",
        strokeColor: line,
        secondaryColor: signal,
        strokeWidth: 1,
        packetSpeed: 6,
        showPackets: false,
        variant: "dashed",
      },
      text("db-foot-l", "Footer Note", "LESS, BUT BETTER  ·  {{handle}}", 40, 938, 460, 22, {
        font: MONO,
        size: 10,
        weight: 500,
        color: muted,
        tracking: 1.2,
      }),
      linkChip("db-link", "github", "GitHub Profile", "https://github.com", 648, 930, 172, 34, {
        bg: ink,
        border: ink,
        icon: "#eceae4",
        text: "#eceae4",
        sub: "#c9c4ba",
        radius: 2,
      }),
    ],
    line,
    4,
  );
}

/**
 * 2. Graphite Issue — Linear / Vercel / Raycast real dark-mode restraint.
 * True neutral carbon, hairline zinc borders, zero neon orbs or glow spam.
 */
export function buildGraphiteReadme(): SceneDocument {
  const bg = "#09090b";
  const surface = "#111113";
  const border = "#27272a";
  const ink = "#fafafa";
  const muted = "#a1a1aa";
  const subtle = "#71717a";
  const accent = "#3b82f6";

  return canvasDoc(
    bg,
    1080,
    [
      {
        ...base("gr-av", "Profile Photo", 44, 48, 72, 72, {
          borderRadius: 12,
          borderColor: border,
          borderWidth: 1,
          fill: solidFill(surface),
        }),
        type: "image",
        sourceMode: "github_avatar",
        customDataUri: null,
        objectFit: "cover",
        altText: "Avatar",
        showReticles: false,
      },
      text("gr-name", "Display Name", "{{displayName}}", 134, 50, 480, 38, {
        font: SANS,
        size: 30,
        weight: 600,
        color: ink,
        tracking: -0.9,
      }),
      text("gr-sub", "Handle", "{{handle}}  ·  {{topLang}}  ·  {{repos}} repositories", 134, 92, 480, 22, {
        font: MONO,
        size: 11,
        weight: 400,
        color: muted,
      }),
      linkChip("gr-gh", "github", "Follow", "https://github.com", 688, 62, 128, 34, {
        bg: surface,
        border,
        icon: ink,
        text: ink,
        sub: muted,
        radius: 8,
      }),
      text("gr-bio", "Developer Bio", "{{bio}}", 44, 146, 680, 52, {
        font: SANS,
        size: 15,
        weight: 400,
        color: muted,
        lh: 1.55,
      }),
      rule("gr-div1", 44, 214, 772, 12, border, accent, "straight"),
      stat("gr-s1", "contributions", "Contributions", "Past 12 months", 44, 240, 184, 96, {
        variant: "sparkline",
        bg: surface,
        border,
        bw: 1,
        accent,
        value: ink,
        labelColor: subtle,
        radius: 10,
        valueSize: 28,
      }),
      stat("gr-s2", "public_repos", "Public repos", "{{ownRepos}} originals", 240, 240, 184, 96, {
        variant: "classic",
        bg: surface,
        border,
        bw: 1,
        accent: "#52525b",
        value: ink,
        labelColor: subtle,
        radius: 10,
        valueSize: 28,
      }),
      stat("gr-s3", "best_streak", "Longest streak", "Now {{currentStreak}}", 436, 240, 184, 96, {
        variant: "classic",
        bg: surface,
        border,
        bw: 1,
        accent: "#52525b",
        value: ink,
        labelColor: subtle,
        radius: 10,
        valueSize: 28,
      }),
      stat("gr-s4", "stars", "Stars earned", "{{forks}} forks", 632, 240, 184, 96, {
        variant: "classic",
        bg: surface,
        border,
        bw: 1,
        accent: "#52525b",
        value: ink,
        labelColor: subtle,
        radius: 10,
        valueSize: 28,
      }),
      text("gr-sec-p", "Projects Heading", "Pinned repositories", 44, 368, 300, 24, {
        font: SANS,
        size: 13.5,
        weight: 600,
        color: ink,
      }),
      repo("gr-r0", 0, 44, 400, 378, 128, {
        variant: "split_stats",
        bg: surface,
        border,
        accent,
        title: ink,
        desc: muted,
        meta: subtle,
        radius: 10,
      }),
      repo("gr-r1", 1, 438, 400, 378, 128, {
        variant: "split_stats",
        bg: surface,
        border,
        accent: "#71717a",
        title: ink,
        desc: muted,
        meta: subtle,
        radius: 10,
      }),
      repo("gr-r2", 2, 44, 542, 378, 128, {
        variant: "split_stats",
        bg: surface,
        border,
        accent: "#71717a",
        title: ink,
        desc: muted,
        meta: subtle,
        radius: 10,
      }),
      repo("gr-r3", 3, 438, 542, 378, 128, {
        variant: "split_stats",
        bg: surface,
        border,
        accent: "#71717a",
        title: ink,
        desc: muted,
        meta: subtle,
        radius: 10,
      }),
      lang("gr-lang", "Languages", 44, 694, 772, 118, {
        variant: "bars_list",
        bg: surface,
        border,
        bw: 1,
        label: ink,
        radius: 10,
      }),
      {
        ...base("gr-pond", "Contribution Pond", 44, 834, 772, 198, {
          borderRadius: 10,
          borderColor: border,
          borderWidth: 1,
          fill: solidFill("#0c1418"),
        }),
        type: "pond",
        title: "Activity pond  ·  scaled by daily commits",
        waterColor: "#0e303c",
        deepColor: "#071a22",
        fishPrimary: "#e2e8f0",
        fishSecondary: "#60a5fa",
        fishTertiary: "#f59e0b",
        labelColor: muted,
        speedSeconds: 20,
        fontFamily: MONO,
      },
      text("gr-foot", "Footer", "{{handle}}  ·  {{followers}} followers", 44, 1046, 772, 18, {
        font: MONO,
        size: 10,
        weight: 400,
        color: subtle,
        align: "center",
      }),
    ],
    border,
    12,
  );
}

/**
 * 3. Morning Edition — NYT / Monocle print broadsheet aesthetic.
 * Newsprint stock, crisp double-rule masthead, serif typography, zero box soup.
 */
export function buildMorningBroadsheet(): SceneDocument {
  const paper = "#f4f0e6";
  const ink = "#141413";
  const muted = "#57534e";
  const crimson = "#991b1b";
  const ruleCol = "#c7c0b2";

  return canvasDoc(
    paper,
    1020,
    [
      rect("mb-top1", "Masthead Heavy Rule", 36, 28, 788, 4, ink),
      rect("mb-top2", "Masthead Fine Rule", 36, 36, 788, 1, ink),
      text("mb-kicker", "Section Kicker", "ENGINEERING  DISPATCH", 36, 48, 280, 18, {
        font: MONO,
        size: 9.5,
        weight: 700,
        color: crimson,
        tracking: 1.8,
      }),
      text("mb-dateline", "Dateline", "ANNUAL PROFILE  ·  {{repos}} REPOSITORIES  ·  {{activeDays}} ACTIVE DAYS", 330, 48, 494, 18, {
        font: MONO,
        size: 9.5,
        weight: 500,
        color: muted,
        align: "right",
        tracking: 0.8,
      }),
      text("mb-name", "Broadsheet Masthead", "{{displayName}}", 36, 76, 620, 74, {
        font: SERIF_DISP,
        size: 56,
        weight: 700,
        color: ink,
        tracking: -1.2,
        lh: 1.0,
      }),
      text("mb-deck", "Editorial Deck", "{{bio}}", 36, 158, 610, 56, {
        font: SERIF_EDIT,
        size: 20,
        weight: 400,
        color: muted,
        lh: 1.32,
      }),
      {
        ...base("mb-av", "Columnist Portrait", 688, 82, 136, 136, {
          borderRadius: 0,
          borderColor: ink,
          borderWidth: 1,
          fill: solidFill("#e7e1d4"),
        }),
        type: "image",
        sourceMode: "github_avatar",
        customDataUri: null,
        objectFit: "cover",
        altText: "Portrait",
        showReticles: false,
      },
      rect("mb-mid", "Mid Divider", 36, 236, 788, 1.5, ink),
      stat("mb-s1", "contributions", "ANNUAL COMMITS", "last 12 months", 36, 254, 186, 88, {
        bg: paper,
        accent: crimson,
        value: ink,
        labelColor: muted,
        font: MONO,
        valueSize: 32,
      }),
      rect("mb-vr1", "Col Rule 1", 230, 260, 1, 76, ruleCol),
      stat("mb-s2", "public_repos", "PUBLISHED WORKS", "{{ownRepos}} originals", 242, 254, 186, 88, {
        bg: paper,
        accent: ink,
        value: ink,
        labelColor: muted,
        font: MONO,
        valueSize: 32,
      }),
      rect("mb-vr2", "Col Rule 2", 436, 260, 1, 76, ruleCol),
      stat("mb-s3", "stars", "CITATIONS / STARS", "{{forks}} forks", 448, 254, 186, 88, {
        bg: paper,
        accent: ink,
        value: ink,
        labelColor: muted,
        font: MONO,
        valueSize: 32,
      }),
      rect("mb-vr3", "Col Rule 3", 642, 260, 1, 76, ruleCol),
      stat("mb-s4", "best_streak", "LONGEST RUN", "now {{currentStreak}}", 654, 254, 170, 88, {
        bg: paper,
        accent: ink,
        value: ink,
        labelColor: muted,
        font: MONO,
        valueSize: 32,
      }),
      rect("mb-mid2", "Section Rule", 36, 356, 788, 1, ink),
      text("mb-sh", "Index Heading", "SELECTED REPOSITORIES", 36, 376, 420, 24, {
        font: SERIF_DISP,
        size: 18,
        weight: 700,
        color: ink,
      }),
      repo("mb-r0", 0, 36, 412, 384, 128, {
        variant: "minimal",
        bg: "#faf7f0",
        border: ruleCol,
        accent: crimson,
        title: ink,
        desc: muted,
        meta: muted,
        font: SERIF_DISP,
      }),
      repo("mb-r1", 1, 440, 412, 384, 128, {
        variant: "minimal",
        bg: "#faf7f0",
        border: ruleCol,
        accent: ink,
        title: ink,
        desc: muted,
        meta: muted,
        font: SERIF_DISP,
      }),
      repo("mb-r2", 2, 36, 556, 384, 128, {
        variant: "minimal",
        bg: "#faf7f0",
        border: ruleCol,
        accent: ink,
        title: ink,
        desc: muted,
        meta: muted,
        font: SERIF_DISP,
      }),
      repo("mb-r3", 3, 440, 556, 384, 128, {
        variant: "minimal",
        bg: "#faf7f0",
        border: ruleCol,
        accent: ink,
        title: ink,
        desc: muted,
        meta: muted,
        font: SERIF_DISP,
      }),
      lang("mb-lang", "LANGUAGE INDEX", 36, 708, 788, 76, {
        variant: "bar",
        bg: "#faf7f0",
        border: ruleCol,
        bw: 1,
        label: ink,
        font: MONO,
      }),
      {
        ...base("mb-city", "Skyline Study", 36, 804, 788, 174, {
          borderRadius: 0,
          borderColor: ruleCol,
          borderWidth: 1,
          fill: solidFill("#ebe5d8"),
        }),
        type: "city",
        title: "ANNUAL ACTIVITY ARCHIVE",
        accentPrimary: crimson,
        accentSecondary: "#3f3f46",
        accentTertiary: "#78716c",
        baseColor: "#ded7c7",
        labelColor: ink,
        fontFamily: MONO,
      },
      text("mb-ft", "Colophon", "{{handle}}  ·  SET IN PLAYFAIR & IBM PLEX MONO", 36, 990, 788, 18, {
        font: MONO,
        size: 9,
        weight: 500,
        color: muted,
        align: "center",
        tracking: 1.4,
      }),
    ],
    ink,
    0,
  );
}

/**
 * 4. Tokyo Rail Sign — JR East Yamanote / Vignelli transit wayfinding.
 * Crisp ivory sign fascia, bold station banner, color-coded route dots & platform numbers.
 */
export function buildYamanoteLine(): SceneDocument {
  const ivory = "#fafaf7";
  const ink = "#111110";
  const muted = "#52524f";
  const lineCol = "#d4d4ce";
  const jrGreen = "#7cb342";
  const jrBlue = "#0277bd";
  const jrRed = "#d32f2f";
  const jrAmber = "#f59e0b";

  return canvasDoc(
    ivory,
    980,
    [
      // Bold railway header fascia
      rect("ym-hdr", "Station Header Band", 0, 0, 860, 128, ink),
      rect("ym-stripe-g", "Yamanote Line Stripe", 0, 128, 860, 10, jrGreen),
      rect("ym-stripe-b", "Transfer Blue", 0, 138, 286, 4, jrBlue),
      rect("ym-stripe-r", "Transfer Red", 286, 138, 287, 4, jrRed),
      rect("ym-stripe-y", "Transfer Amber", 573, 138, 287, 4, jrAmber),
      // Roundel code badge
      rect("ym-badge-ring", "Station Ring", 36, 30, 68, 68, jrGreen, { circle: true }),
      rect("ym-badge-in", "Station Inner", 43, 37, 54, 54, ivory, { circle: true }),
      text("ym-code", "Station Code", "GH\n01", 43, 44, 54, 42, {
        font: GROTESK,
        size: 16,
        weight: 800,
        color: ink,
        align: "center",
        lh: 1.05,
      }),
      text("ym-name", "Station Name", "{{displayName}}", 126, 28, 520, 48, {
        font: GROTESK,
        size: 38,
        weight: 700,
        color: ivory,
        tracking: -1,
      }),
      text("ym-sub", "Line Subheading", "{{handle}}   ·   {{topLang}} Line   ·   {{repos}} Stops", 126, 82, 520, 22, {
        font: MONO,
        size: 11,
        weight: 500,
        color: "#c8c8c0",
      }),
      {
        ...base("ym-av", "Driver Photo", 740, 22, 84, 84, {
          borderRadius: 6,
          borderColor: ivory,
          borderWidth: 2,
          fill: solidFill("#27272a"),
        }),
        type: "image",
        sourceMode: "github_avatar",
        customDataUri: null,
        objectFit: "cover",
        altText: "Avatar",
        showReticles: false,
      },
      // Route diagram strip
      stat("ym-s1", "contributions", "01  COMMITS", "{{activeDays}} active days", 36, 168, 190, 92, {
        bg: ivory,
        border: lineCol,
        bw: 1,
        accent: jrGreen,
        value: ink,
        labelColor: muted,
        font: GROTESK,
        valueSize: 30,
      }),
      stat("ym-s2", "public_repos", "02  REPOS", "{{ownRepos}} originals", 236, 168, 190, 92, {
        bg: ivory,
        border: lineCol,
        bw: 1,
        accent: jrBlue,
        value: ink,
        labelColor: muted,
        font: GROTESK,
        valueSize: 30,
      }),
      stat("ym-s3", "best_streak", "03  STREAK", "now {{currentStreak}}", 436, 168, 190, 92, {
        bg: ivory,
        border: lineCol,
        bw: 1,
        accent: jrRed,
        value: ink,
        labelColor: muted,
        font: GROTESK,
        valueSize: 30,
      }),
      stat("ym-s4", "stars", "04  STARS", "{{forks}} forks", 636, 168, 188, 92, {
        bg: ivory,
        border: lineCol,
        bw: 1,
        accent: jrAmber,
        value: ink,
        labelColor: muted,
        font: GROTESK,
        valueSize: 30,
      }),
      text("ym-dir", "Transfers Heading", "PLATFORMS  /  REPOSITORIES", 36, 288, 420, 22, {
        font: GROTESK,
        size: 13,
        weight: 700,
        color: ink,
        tracking: 0.8,
      }),
      repo("ym-r0", 0, 36, 318, 386, 128, {
        variant: "minimal",
        bg: "#f2f2ec",
        border: lineCol,
        accent: jrGreen,
        title: ink,
        desc: muted,
        meta: muted,
        font: GROTESK,
      }),
      repo("ym-r1", 1, 438, 318, 386, 128, {
        variant: "minimal",
        bg: "#f2f2ec",
        border: lineCol,
        accent: jrBlue,
        title: ink,
        desc: muted,
        meta: muted,
        font: GROTESK,
      }),
      repo("ym-r2", 2, 36, 462, 386, 128, {
        variant: "minimal",
        bg: "#f2f2ec",
        border: lineCol,
        accent: jrRed,
        title: ink,
        desc: muted,
        meta: muted,
        font: GROTESK,
      }),
      repo("ym-r3", 3, 438, 462, 386, 128, {
        variant: "minimal",
        bg: "#f2f2ec",
        border: lineCol,
        accent: jrAmber,
        title: ink,
        desc: muted,
        meta: muted,
        font: GROTESK,
      }),
      lang("ym-lang", "LINE CONNECTIONS / LANGUAGES", 36, 614, 788, 120, {
        variant: "bars_list",
        bg: "#f2f2ec",
        border: lineCol,
        bw: 1,
        label: ink,
        font: GROTESK,
      }),
      {
        ...base("ym-city", "System Map", 36, 756, 788, 176, {
          borderRadius: 0,
          borderColor: ink,
          borderWidth: 1.5,
          fill: solidFill("#eff0ea"),
        }),
        type: "city",
        title: "ANNUAL SERVICE VOLUME",
        accentPrimary: jrGreen,
        accentSecondary: jrBlue,
        accentTertiary: jrRed,
        baseColor: "#dedfd8",
        labelColor: ink,
        fontFamily: GROTESK,
      },
      text("ym-ft", "Wayfinding Footer", "EXIT A  ·  {{handle}}  ·  OPEN SOURCE TRANSIT", 36, 948, 788, 18, {
        font: MONO,
        size: 9.5,
        weight: 600,
        color: muted,
        align: "center",
        tracking: 1.4,
      }),
    ],
    ink,
    0,
  );
}

/**
 * 5. 35mm Contact Sheet — Darkroom archival Kodak / Ilford film strip contact sheet.
 */
export function buildContactSheet35(): SceneDocument {
  const sheet = "#121212";
  const frame = "#191918";
  const line = "#2e2d2b";
  const cream = "#f0ede6";
  const muted = "#9a958b";
  const grease = "#e08a1e";

  const sprockets = (prefix: string, y: number): SceneNode[] =>
    Array.from({ length: 18 }, (_, i) =>
      rect(`${prefix}-${i}`, "Film Sprocket", 26 + i * 46, y, 22, 14, "#232220", { radius: 3 }),
    );

  return canvasDoc(
    sheet,
    980,
    [
      ...sprockets("cs-st", 16),
      text("cs-edge-l", "Film Stock", "KODAK 400TX   ·   SAFETY FILM   ·   {{username}}", 36, 46, 500, 18, {
        font: MONO,
        size: 9.5,
        weight: 600,
        color: grease,
        tracking: 1.6,
      }),
      text("cs-edge-r", "Sheet Number", "SHEET 01 / 2027", 660, 46, 164, 18, {
        font: MONO,
        size: 9.5,
        weight: 600,
        color: muted,
        align: "right",
        tracking: 1.2,
      }),
      // Contact frame #34A (portrait + name)
      rect("cs-f1", "Frame 34A", 36, 78, 788, 206, frame, { border: line, bw: 1 }),
      text("cs-n1", "Frame No 34A", "34A", 50, 88, 60, 16, {
        font: MONO,
        size: 9.5,
        weight: 700,
        color: grease,
      }),
      {
        ...base("cs-av", "Exposure Portrait", 56, 112, 150, 150, {
          borderRadius: 0,
          borderColor: "#403d39",
          borderWidth: 1,
          fill: solidFill("#0b0b0b"),
        }),
        type: "image",
        sourceMode: "github_avatar",
        customDataUri: null,
        objectFit: "cover",
        altText: "Portrait",
        showReticles: false,
      },
      text("cs-name", "Subject Name", "{{displayName}}", 232, 118, 560, 56, {
        font: SERIF_EDIT,
        size: 46,
        weight: 400,
        color: cream,
        lh: 1.05,
      }),
      text("cs-bio", "Contact Note", "{{bio}}", 232, 180, 556, 48, {
        font: SANS,
        size: 14,
        weight: 400,
        color: muted,
        lh: 1.45,
      }),
      text("cs-meta", "Exposure Data", "{{handle}}   ·   {{topLang}}   ·   f/2.8   ·   {{contributions}} EXPOSURES", 232, 238, 560, 20, {
        font: MONO,
        size: 10,
        weight: 500,
        color: grease,
        tracking: 0.6,
      }),
      // Frame row: 4 metrics
      text("cs-n2", "Row Label", "35A  ·  EXPOSURE METRICS", 36, 304, 340, 18, {
        font: MONO,
        size: 9.5,
        weight: 700,
        color: grease,
        tracking: 1.2,
      }),
      stat("cs-s1", "contributions", "COMMITS", "{{activeDays}} days", 36, 326, 186, 92, {
        bg: frame,
        border: line,
        bw: 1,
        accent: grease,
        value: cream,
        labelColor: muted,
        font: MONO,
        valueSize: 28,
      }),
      stat("cs-s2", "public_repos", "REPOS", "{{ownRepos}} originals", 236, 326, 186, 92, {
        bg: frame,
        border: line,
        bw: 1,
        accent: "#57534e",
        value: cream,
        labelColor: muted,
        font: MONO,
        valueSize: 28,
      }),
      stat("cs-s3", "best_streak", "STREAK", "now {{currentStreak}}", 436, 326, 186, 92, {
        bg: frame,
        border: line,
        bw: 1,
        accent: "#57534e",
        value: cream,
        labelColor: muted,
        font: MONO,
        valueSize: 28,
      }),
      stat("cs-s4", "stars", "STARS", "{{forks}} forks", 636, 326, 188, 92, {
        bg: frame,
        border: line,
        bw: 1,
        accent: "#57534e",
        value: cream,
        labelColor: muted,
        font: MONO,
        valueSize: 28,
      }),
      // Frame 36A: Selected Contact Prints (Repos)
      text("cs-n3", "Prints Label", "36A  ·  SELECTED PRINTS", 36, 440, 340, 18, {
        font: MONO,
        size: 9.5,
        weight: 700,
        color: grease,
        tracking: 1.2,
      }),
      repo("cs-r0", 0, 36, 464, 386, 128, {
        variant: "classic",
        bg: frame,
        border: line,
        accent: grease,
        title: cream,
        desc: muted,
        meta: muted,
      }),
      repo("cs-r1", 1, 438, 464, 386, 128, {
        variant: "classic",
        bg: frame,
        border: line,
        accent: cream,
        title: cream,
        desc: muted,
        meta: muted,
      }),
      repo("cs-r2", 2, 36, 608, 386, 128, {
        variant: "classic",
        bg: frame,
        border: line,
        accent: cream,
        title: cream,
        desc: muted,
        meta: muted,
      }),
      repo("cs-r3", 3, 438, 608, 386, 128, {
        variant: "classic",
        bg: frame,
        border: line,
        accent: cream,
        title: cream,
        desc: muted,
        meta: muted,
      }),
      // Frame 37A: Density curve (city + languages)
      {
        ...base("cs-city", "Frame 37A City", 36, 758, 788, 174, {
          borderRadius: 0,
          borderColor: line,
          borderWidth: 1,
          fill: solidFill("#161514"),
        }),
        type: "city",
        title: "37A  ·  ANNUAL DENSITY STUDY",
        accentPrimary: grease,
        accentSecondary: "#a8a29e",
        accentTertiary: "#f5efe4",
        baseColor: "#23211e",
        labelColor: cream,
        fontFamily: MONO,
      },
      ...sprockets("cs-sb", 950),
    ],
    line,
    0,
  );
}

/**
 * 6. README Classic — Native GitHub Light aesthetic inspired by real top-starred maintainers.
 */
export function buildGithubPaper(): SceneDocument {
  const bg = "#ffffff";
  const subtleBg = "#f6f8fa";
  const border = "#d0d7de";
  const ink = "#1f2328";
  const muted = "#656d76";
  const blue = "#0969da";

  return canvasDoc(
    bg,
    980,
    [
      {
        ...base("gp-av", "Profile Photo", 40, 44, 88, 88, {
          borderRadius: 99,
          borderColor: border,
          borderWidth: 1,
          fill: solidFill(subtleBg),
        }),
        type: "image",
        sourceMode: "github_avatar",
        customDataUri: null,
        objectFit: "cover",
        altText: "Avatar",
        showReticles: false,
      },
      text("gp-name", "Display Name", "{{displayName}}", 150, 48, 490, 40, {
        font: SANS,
        size: 32,
        weight: 600,
        color: ink,
        tracking: -0.8,
      }),
      text("gp-handle", "Username", "{{handle}}  ·  {{followers}} followers  ·  {{repos}} public repos", 150, 92, 500, 22, {
        font: SANS,
        size: 13.5,
        weight: 400,
        color: muted,
      }),
      linkChip("gp-web", "portfolio", "Website", "https://github.com", 688, 66, 132, 34, {
        bg: subtleBg,
        border,
        icon: blue,
        text: ink,
        sub: muted,
        radius: 6,
      }),
      text("gp-bio", "Bio", "{{bio}}", 40, 152, 720, 48, {
        font: SANS,
        size: 15,
        weight: 400,
        color: ink,
        lh: 1.5,
      }),
      rule("gp-div", 40, 212, 780, 10, border, blue, "straight"),
      stat("gp-s1", "contributions", "Contributions", "Past year", 40, 236, 186, 88, {
        bg: subtleBg,
        border,
        bw: 1,
        accent: "#1a7f37",
        value: ink,
        labelColor: muted,
        font: SANS,
        radius: 6,
        valueSize: 28,
      }),
      stat("gp-s2", "public_repos", "Repositories", "{{ownRepos}} originals", 238, 236, 186, 88, {
        bg: subtleBg,
        border,
        bw: 1,
        accent: blue,
        value: ink,
        labelColor: muted,
        font: SANS,
        radius: 6,
        valueSize: 28,
      }),
      stat("gp-s3", "stars", "Total stars", "{{forks}} forks", 436, 236, 186, 88, {
        bg: subtleBg,
        border,
        bw: 1,
        accent: "#9a6700",
        value: ink,
        labelColor: muted,
        font: SANS,
        radius: 6,
        valueSize: 28,
      }),
      stat("gp-s4", "best_streak", "Best streak", "Current {{currentStreak}}", 634, 236, 186, 88, {
        bg: subtleBg,
        border,
        bw: 1,
        accent: blue,
        value: ink,
        labelColor: muted,
        font: SANS,
        radius: 6,
        valueSize: 28,
      }),
      text("gp-p-hdr", "Section Header", "Popular repositories", 40, 352, 320, 24, {
        font: SANS,
        size: 15,
        weight: 600,
        color: ink,
      }),
      repo("gp-r0", 0, 40, 384, 382, 128, {
        variant: "classic",
        bg,
        border,
        accent: blue,
        title: blue,
        desc: muted,
        meta: muted,
        font: SANS,
        radius: 6,
      }),
      repo("gp-r1", 1, 438, 384, 382, 128, {
        variant: "classic",
        bg,
        border,
        accent: blue,
        title: blue,
        desc: muted,
        meta: muted,
        font: SANS,
        radius: 6,
      }),
      repo("gp-r2", 2, 40, 528, 382, 128, {
        variant: "classic",
        bg,
        border,
        accent: blue,
        title: blue,
        desc: muted,
        meta: muted,
        font: SANS,
        radius: 6,
      }),
      repo("gp-r3", 3, 438, 528, 382, 128, {
        variant: "classic",
        bg,
        border,
        accent: blue,
        title: blue,
        desc: muted,
        meta: muted,
        font: SANS,
        radius: 6,
      }),
      lang("gp-lang", "Top languages", 40, 680, 780, 124, {
        variant: "donut",
        bg: subtleBg,
        border,
        bw: 1,
        label: ink,
        font: SANS,
        radius: 6,
      }),
      {
        ...base("gp-pond", "Activity Pond", 40, 824, 780, 122, {
          borderRadius: 6,
          borderColor: border,
          borderWidth: 1,
          fill: solidFill("#eef6fb"),
        }),
        type: "pond",
        title: "Daily activity pond",
        waterColor: "#7dd3fc",
        deepColor: "#0284c7",
        fishPrimary: "#ea580c",
        fishSecondary: "#0969da",
        fishTertiary: "#16a34a",
        labelColor: ink,
        speedSeconds: 22,
        fontFamily: SANS,
      },
      text("gp-ft", "Footer", "{{handle}}  ·  Updated from GitHub activity", 40, 956, 780, 16, {
        font: SANS,
        size: 11,
        weight: 400,
        color: muted,
        align: "center",
      }),
    ],
    border,
    6,
  );
}
