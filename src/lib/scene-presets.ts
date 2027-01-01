import {
  DEFAULT_ANIM,
  FONT_OPTIONS,
  gradientFill,
  solidFill,
  type SceneDocument,
  type SceneNode,
} from "@/types/scene";

const MONO = FONT_OPTIONS[0].value;
const SANS = FONT_OPTIONS[1].value;

function base(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  overrides: Partial<{
    borderRadius: number;
    borderColor: string;
    borderWidth: number;
    borderDashed: boolean;
    fill: SceneNode["fill"];
    shadowGlow: number;
    glowColor: string;
    opacity: number;
    animation: SceneNode["animation"];
  }> = {}
) {
  return {
    id,
    name,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: overrides.opacity ?? 1,
    visible: true,
    locked: false,
    borderRadius: overrides.borderRadius ?? 10,
    borderColor: overrides.borderColor ?? "#1b3a34",
    borderWidth: overrides.borderWidth ?? 0,
    borderDashed: overrides.borderDashed ?? false,
    shadowGlow: overrides.shadowGlow ?? 0,
    glowColor: overrides.glowColor ?? "#34d399",
    fill: overrides.fill ?? { ...solidFill("transparent"), kind: "none" as const },
    animation: overrides.animation ?? { ...DEFAULT_ANIM },
  };
}

export function buildAtomicPreset(
  presetKey: "cyber-console" | "aurora-studio" | "pcb-hardware" | "blank"
): SceneDocument {
  if (presetKey === "blank") {
    return {
      version: 2,
      canvas: {
        width: 860,
        height: 620,
        background: gradientFill("#091117", "#0d161f", 135),
        borderRadius: 16,
        borderColor: "#1f303c",
        borderWidth: 1.5,
        showGrid: true,
        gridColor: "#34d399",
        gridSize: 28,
        gridOpacity: 0.14,
        showScanlines: false,
        scanlineOpacity: 0.03,
        globalAnimationSpeed: 1,
      },
      nodes: [
        {
          ...base("n-heading", "Hero Title", 60, 70, 520, 62, {
            animation: { preset: "glow", duration: 3, delay: 0, easing: "ease-in-out", alternate: true },
          }),
          type: "text",
          text: "{{displayName}}",
          fontFamily: SANS,
          fontSize: 42,
          fontWeight: 800,
          letterSpacing: -0.6,
          lineHeight: 1.15,
          textColor: "#e6edf3",
          textGradient: {
            type: "linear",
            angle: 90,
            stops: [
              { color: "#e6edf3", offset: 0 },
              { color: "#34d399", offset: 55 },
              { color: "#38bdf8", offset: 100 },
            ],
          },
          align: "left",
          paddingX: 0,
        },
        {
          ...base("n-sub", "Subtitle", 60, 140, 520, 34),
          type: "text",
          text: "Start dragging, adding logos, gradients & animations freely.",
          fontFamily: MONO,
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0.2,
          lineHeight: 1.3,
          textColor: "#94a3b8",
          align: "left",
          paddingX: 0,
        },
      ],
    };
  }

  const p =
    presetKey === "aurora-studio"
      ? {
          bg1: "#111633",
          bg2: "#0a1622",
          bg3: "#0c131d",
          card: "#10172b",
          border: "#28355c",
          accent1: "#22d3ee",
          accent2: "#818cf8",
          accent3: "#c084fc",
          text: "#f1f5f9",
          muted: "#94a3b8",
          bar: "#0c1222",
          scan: false,
          headFont: SANS,
        }
      : presetKey === "pcb-hardware"
        ? {
            bg1: "#0c1d13",
            bg2: "#09150e",
            bg3: "#0a110d",
            card: "#0d1a12",
            border: "#244d33",
            accent1: "#fbbf24",
            accent2: "#34d399",
            accent3: "#f97316",
            text: "#ecfdf5",
            muted: "#9ec4ab",
            bar: "#08140d",
            scan: true,
            headFont: MONO,
          }
        : {
            bg1: "#0c1d19",
            bg2: "#071214",
            bg3: "#090f16",
            card: "#0b1516",
            border: "#1b3a34",
            accent1: "#34d399",
            accent2: "#38bdf8",
            accent3: "#818cf8",
            text: "#e6edf3",
            muted: "#9fb1ad",
            bar: "#081213",
            scan: true,
            headFont: SANS,
          };

  const nodes: SceneNode[] = [
    // Background hero card panel (editable shape!)
    {
      ...base("hero-panel", "Hero Container Card", 16, 16, 828, 304, {
        borderRadius: 14,
        borderColor: p.border,
        borderWidth: 1.2,
        fill: gradientFill(p.card, p.bg3, 145),
      }),
      type: "shape",
      shapeKind: "rect",
    },
    // Top window chrome bar
    {
      ...base("win-bar", "Window Header Bar", 17, 17, 826, 36, {
        borderRadius: 12,
        borderColor: p.border,
        borderWidth: 0,
        fill: solidFill(p.bar),
      }),
      type: "shape",
      shapeKind: "rect",
    },
    // Window macOS dots (each clickable!)
    {
      ...base("dot-r", "Dot Red", 34, 30, 10, 10, { borderRadius: 99, fill: solidFill("#ff5f56") }),
      type: "shape",
      shapeKind: "circle",
    },
    {
      ...base("dot-y", "Dot Yellow", 50, 30, 10, 10, { borderRadius: 99, fill: solidFill("#ffbd2e") }),
      type: "shape",
      shapeKind: "circle",
    },
    {
      ...base("dot-g", "Dot Green", 66, 30, 10, 10, { borderRadius: 99, fill: solidFill("#27c93f") }),
      type: "shape",
      shapeKind: "circle",
    },
    // Window title
    {
      ...base("win-title", "Terminal Title", 220, 23, 420, 24),
      type: "text",
      text: "{{username}}@github: ~/profile — zsh",
      fontFamily: MONO,
      fontSize: 11.5,
      fontWeight: 500,
      letterSpacing: 0.2,
      lineHeight: 1.2,
      textColor: p.muted,
      align: "center",
      paddingX: 0,
    },
    // Status pill
    {
      ...base("status-pill", "Status Badge", 698, 25, 130, 20, {
        borderRadius: 99,
        borderColor: p.accent1,
        borderWidth: 1,
        fill: solidFill(p.card),
        animation: { preset: "pulse", duration: 2.2, delay: 0, easing: "ease-in-out", alternate: true },
      }),
      type: "text",
      text: "● ONLINE · BUILD",
      fontFamily: MONO,
      fontSize: 9,
      fontWeight: 700,
      letterSpacing: 0.5,
      lineHeight: 1,
      textColor: p.accent1,
      align: "center",
      paddingX: 6,
    },
    // Ambient glow orb (customizable gradient + float!)
    {
      ...base("orb-1", "Ambient Glow Orb", 740, 72, 64, 64, {
        opacity: 0.22,
        fill: gradientFill(p.accent1, p.accent2, 135),
        shadowGlow: 60,
        glowColor: p.accent1,
        animation: { preset: "float", duration: 5.2, delay: 0, easing: "ease-in-out", alternate: true },
      }),
      type: "shape",
      shapeKind: "circle",
    },
    // Avatar Image (independently deletable, replaceable, resizable!)
    {
      ...base("hero-avatar", "Profile Photo / Avatar", 52, 74, 150, 150, {
        borderRadius: 12,
        borderColor: p.accent1,
        borderWidth: 1.5,
        fill: solidFill(p.bar),
        shadowGlow: 20,
        glowColor: p.accent1,
      }),
      type: "image",
      sourceMode: "github_avatar",
      customDataUri: null,
      objectFit: "cover",
      altText: "GitHub Avatar",
      showReticles: true,
    },
    // Handle under avatar
    {
      ...base("hero-handle", "Handle Label", 42, 236, 170, 24),
      type: "text",
      text: "$ whoami · {{handle}}",
      fontFamily: MONO,
      fontSize: 10.5,
      fontWeight: 700,
      letterSpacing: 0.1,
      lineHeight: 1.2,
      textColor: p.accent1,
      align: "center",
      paddingX: 0,
    },
    // Profile name pill
    {
      ...base("hero-role-pill", "Identity Pill", 54, 266, 146, 26, {
        borderRadius: 99,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.bar),
      }),
      type: "text",
      text: "CSE · FULL-STACK",
      fontFamily: MONO,
      fontSize: 9.5,
      fontWeight: 700,
      letterSpacing: 0.5,
      lineHeight: 1,
      textColor: p.muted,
      align: "center",
      paddingX: 6,
    },
    // Main Display Name with Gradient!
    {
      ...base("hero-name", "Display Name Heading", 248, 72, 480, 48),
      type: "text",
      text: "{{displayName}}",
      fontFamily: p.headFont,
      fontSize: 34,
      fontWeight: 800,
      letterSpacing: -0.5,
      lineHeight: 1.1,
      textColor: p.text,
      textGradient: {
        type: "linear",
        angle: 90,
        stops: [
          { color: p.text, offset: 0 },
          { color: p.accent1, offset: 58 },
          { color: p.accent2, offset: 100 },
        ],
      },
      align: "left",
      paddingX: 0,
    },
    // Animated Typing Role!
    {
      ...base("hero-typing", "Typing Role Loop", 248, 122, 460, 28),
      type: "typing_text",
      prefix: "> ",
      roles: [
        "Backend Engineer",
        "Full-Stack Developer",
        "IoT & Hardware Builder",
        "AI / RAG Explorer",
      ],
      fontFamily: MONO,
      fontSize: 14,
      fontWeight: 700,
      textColor: p.accent1,
      cursorColor: p.accent2,
      cycleSeconds: 3.6,
    },
    // Accent horizontal rule
    {
      ...base("hero-rule", "Accent Rule Line", 248, 156, 560, 4, {
        fill: gradientFill(p.accent1, p.accent2, 90, p.accent3),
        borderRadius: 99,
      }),
      type: "shape",
      shapeKind: "pill",
    },
    // Bio line
    {
      ...base("hero-bio", "Developer Bio Text", 248, 172, 560, 46),
      type: "text",
      text: "Building scalable systems from silicon to cloud.\nFocused on Backend APIs, Full-Stack Apps, ESP8266 IoT & Applied AI.",
      fontFamily: MONO,
      fontSize: 11.5,
      fontWeight: 500,
      letterSpacing: 0.1,
      lineHeight: 1.48,
      textColor: p.muted,
      align: "left",
      paddingX: 0,
    },
    // Quick tech logo badges inside hero (toggle logo / text / both!)
    ...[
      ["tb-py", "python", "Python", 248, "#38bdf8"],
      ["tb-node", "nodejs", "Node.js", 348, p.accent1],
      ["tb-ts", "typescript", "TypeScript", 452, "#60a5fa"],
      ["tb-iot", "esp8266", "ESP8266", 568, "#fbbf24"],
      ["tb-ai", "ai", "AI / RAG", 674, p.accent3],
    ].map(([id, techId, label, x, col]) => ({
      ...base(String(id), `Badge: ${label}`, Number(x), 236, label === "TypeScript" ? 108 : label === "ESP8266" ? 98 : 92, 30, {
        borderRadius: 8,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.bar),
      }),
      type: "tech_badge" as const,
      techId: String(techId),
      label: String(label),
      displayMode: "both" as const,
      iconColor: String(col),
      iconSize: 15,
      fontFamily: MONO,
      fontSize: 10.5,
      textColor: p.text,
      gap: 7,
    })),
    // Animated mini stat line inside hero
    {
      ...base("hero-meta", "Live Summary Line", 248, 276, 560, 22),
      type: "text",
      text: "⚡ {{contributions}} contribs (1y)  ·  📦 {{repos}} repos  ·  🔥 {{bestStreak}} best streak",
      fontFamily: MONO,
      fontSize: 10.5,
      fontWeight: 600,
      letterSpacing: 0.15,
      lineHeight: 1.2,
      textColor: p.accent2,
      align: "left",
      paddingX: 0,
    },
    // Animated PCB Circuit Divider
    {
      ...base("div-1", "PCB Circuit Divider", 16, 336, 828, 26),
      type: "divider",
      strokeColor: p.accent1,
      secondaryColor: p.accent2,
      strokeWidth: 1.6,
      packetSpeed: 3.8,
      showPackets: true,
      variant: "pcb",
    },
    // 4 Independent KPI Stat Cards!
    {
      ...base("stat-1", "Stat: Contributions", 16, 376, 198, 96, {
        borderRadius: 11,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.card),
      }),
      type: "stat_card",
      metric: "contributions",
      label: "Contributions (1Y)",
      sublabel: "{{activeDays}} active days",
      accentColor: p.accent1,
      valueColor: p.text,
      labelColor: p.muted,
      fontFamily: MONO,
      valueSize: 28,
    },
    {
      ...base("stat-2", "Stat: Public Repos", 226, 376, 198, 96, {
        borderRadius: 11,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.card),
      }),
      type: "stat_card",
      metric: "public_repos",
      label: "Public Repos",
      sublabel: "{{ownRepos}} original builds",
      accentColor: p.accent2,
      valueColor: p.text,
      labelColor: p.muted,
      fontFamily: MONO,
      valueSize: 28,
    },
    {
      ...base("stat-3", "Stat: Best Streak", 436, 376, 198, 96, {
        borderRadius: 11,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.card),
      }),
      type: "stat_card",
      metric: "best_streak",
      label: "Best Streak",
      sublabel: "current: {{currentStreak}}",
      accentColor: p.accent3,
      valueColor: p.text,
      labelColor: p.muted,
      fontFamily: MONO,
      valueSize: 28,
    },
    {
      ...base("stat-4", "Stat: Stars", 646, 376, 198, 96, {
        borderRadius: 11,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.card),
      }),
      type: "stat_card",
      metric: "stars",
      label: "Total Stars",
      sublabel: "{{forks}} forks · {{followers}} followers",
      accentColor: "#fbbf24",
      valueColor: p.text,
      labelColor: p.muted,
      fontFamily: MONO,
      valueSize: 28,
    },
    // Language Bar
    {
      ...base("lang-bar", "Language Distribution Bar", 16, 486, 828, 72, {
        borderRadius: 11,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.card),
      }),
      type: "lang_bar",
      title: "LANGUAGE DISTRIBUTION · LIVE REPOSITORIES",
      barHeight: 11,
      showLegend: true,
      labelColor: p.muted,
      fontFamily: MONO,
    },
    // Section Label
    {
      ...base("proj-heading", "Projects Label", 16, 574, 420, 24),
      type: "text",
      text: "> SELECTED_PROJECTS // LIVE METADATA",
      fontFamily: MONO,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: 0.7,
      lineHeight: 1.2,
      textColor: p.accent1,
      align: "left",
      paddingX: 2,
    },
    // 4 Independent Clickable/Movable Repo Cards
    ...[0, 1, 2, 3].map((idx) => ({
      ...base(
        `repo-${idx}`,
        `Repo Card #${idx + 1}`,
        16 + (idx % 2) * 420,
        604 + Math.floor(idx / 2) * 144,
        408,
        132,
        {
          borderRadius: 12,
          borderColor: p.border,
          borderWidth: 1,
          fill: solidFill(p.card),
        }
      ),
      type: "repo_card" as const,
      repoIndex: idx,
      accentColor: [p.accent1, p.accent2, p.accent3, "#fbbf24"][idx],
      titleColor: p.text,
      descColor: p.muted,
      metaColor: p.muted,
      showSprite: true,
      fontFamily: MONO,
    })),
    // 3D Contribution City
    {
      ...base("city-1", "3D Contribution City", 16, 908, 828, 300, {
        borderRadius: 12,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.card),
      }),
      type: "city",
      title: "CONTRIBUTION.CITY // 3D VOXEL SKYLINE",
      accentPrimary: p.accent1,
      accentSecondary: p.accent2,
      accentTertiary: p.accent3,
      baseColor: "#142124",
      labelColor: p.muted,
      fontFamily: MONO,
    },
    // Animated Contribution Snake
    {
      ...base("snake-1", "Contribution Snake", 16, 1222, 828, 198, {
        borderRadius: 12,
        borderColor: p.border,
        borderWidth: 1,
        fill: solidFill(p.card),
      }),
      type: "snake",
      title: "SNAKE.STREAM // LIVE COMMIT SWEEP",
      snakeColor: p.accent1,
      accentSecondary: p.accent2,
      accentTertiary: p.accent3,
      emptyCellColor: "#132224",
      labelColor: p.muted,
      sweepSeconds: 22,
      fontFamily: MONO,
    },
    // Footer Signature
    {
      ...base("footer-text", "Footer Signature", 16, 1438, 828, 30),
      type: "text",
      text: "{{username}} · Designed in GitSkin Pro Studio · 100% Free & Self-Owned",
      fontFamily: MONO,
      fontSize: 10,
      fontWeight: 600,
      letterSpacing: 0.4,
      lineHeight: 1.2,
      textColor: p.muted,
      align: "center",
      paddingX: 0,
    },
  ];

  return {
    version: 2,
    canvas: {
      width: 860,
      height: 1484,
      background: gradientFill(p.bg1, p.bg2, 135, p.bg3),
      borderRadius: 16,
      borderColor: p.border,
      borderWidth: 1.5,
      showGrid: true,
      gridColor: p.accent1,
      gridSize: 28,
      gridOpacity: 0.08,
      showScanlines: p.scan,
      scanlineOpacity: 0.035,
      globalAnimationSpeed: 1,
    },
    nodes,
  };
}
