import {
  DEFAULT_ANIM,
  FONT_OPTIONS,
  gradientFill,
  solidFill,
  type SceneDocument,
  type SceneNode,
} from "@/types/scene";

const MONO = (FONT_OPTIONS[0]?.value ?? "monospace");
const SANS = (FONT_OPTIONS[1]?.value ?? "monospace");
const SERIF = (FONT_OPTIONS[5]?.value ?? "monospace");
const IMPACT = (FONT_OPTIONS[6]?.value ?? "monospace");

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
    rotation: number;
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
    rotation: overrides.rotation ?? 0,
    opacity: overrides.opacity ?? 1,
    visible: true,
    locked: false,
    borderRadius: overrides.borderRadius ?? 10,
    borderColor: overrides.borderColor ?? "#1e293b",
    borderWidth: overrides.borderWidth ?? 0,
    borderDashed: overrides.borderDashed ?? false,
    shadowGlow: overrides.shadowGlow ?? 0,
    glowColor: overrides.glowColor ?? "#34d399",
    fill: overrides.fill ?? { ...solidFill("transparent"), kind: "none" as const },
    animation: overrides.animation ?? { ...DEFAULT_ANIM },
  };
}

function txt(
  id: string,
  name: string,
  text: string,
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
    grad?: { c1: string; c2: string; c3?: string };
    rotation?: number;
    anim?: SceneNode["animation"];
  } = {}
): SceneNode {
  return {
    ...base(id, name, x, y, w, h, {
      ...(opts.fill ? {fill:opts.fill} : {}),
      borderColor: opts.border ?? "#1e293b",
      borderWidth: opts.bw ?? 0,
      borderRadius: opts.radius ?? 8,
      rotation: opts.rotation ?? 0,
      ...(opts.anim ? {animation:opts.anim} : {}),
    }),
    type: "text",
    text,
    fontFamily: opts.font ?? MONO,
    fontSize: opts.size ?? 12,
    fontWeight: opts.weight ?? 600,
    letterSpacing: opts.tracking ?? 0,
    lineHeight: opts.lh ?? 1.25,
    textColor: opts.color ?? "#e6edf3",
    textGradient: opts.grad
      ? {
          type: "linear",
          angle: 90,
          stops: opts.grad.c3
            ? [
                { color: opts.grad.c1, offset: 0 },
                { color: opts.grad.c2, offset: 52 },
                { color: opts.grad.c3, offset: 100 },
              ]
            : [
                { color: opts.grad.c1, offset: 0 },
                { color: opts.grad.c2, offset: 100 },
              ],
        }
      : null,
    align: opts.align ?? "left",
    paddingX: opts.bw ? 8 : 0,
  };
}

export function buildVintageCassette(): SceneDocument {
  const shell = "#1f242d";
  const label = "#f7efe1";
  const coral = "#f43f5e";
  const teal = "#14b8a6";
  const amber = "#f59e0b";
  const ink = "#18181b";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 700,
      background: gradientFill("#13161d", "#0b0d12", 145),
      borderRadius: 20,
      borderColor: "#374151",
      borderWidth: 1.5,
      showGrid: true,
      gridColor: "#f43f5e",
      gridSize: 32,
      gridOpacity: 0.05,
      showScanlines: true,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Cassette outer shell
      { ...base("cas-body", "Cassette Shell", 34, 28, 792, 342, { borderRadius: 20, fill: gradientFill("#262c36", shell, 145), borderColor: "#4b5563", borderWidth: 2 }), type: "shape", shapeKind: "rect" },
      // 4 corner screws
      ...[[52, 46], [792, 46], [52, 336], [792, 336]].map(([x, y], i) => ({
        ...base(`cas-s-${i}`, `Screw ${i + 1}`, x ?? 0, y ?? 0, 16, 16, { borderRadius: 99, fill: solidFill("#4b5563"), borderColor: "#0f172a", borderWidth: 1.5 }),
        type: "shape" as const,
        shapeKind: "circle" as const,
      })),
      // Cream paper sticker label
      { ...base("cas-lbl", "Sticker Label", 82, 56, 696, 232, { borderRadius: 12, fill: solidFill(label), borderColor: "#d6cbb8", borderWidth: 1 }), type: "shape", shapeKind: "rect" },
      // Retro stripe bands
      { ...base("cas-b1", "Coral Stripe", 82, 56, 696, 14, { borderRadius: 0, fill: solidFill(coral) }), type: "shape", shapeKind: "rect" },
      { ...base("cas-b2", "Amber Stripe", 82, 70, 696, 10, { borderRadius: 0, fill: solidFill(amber) }), type: "shape", shapeKind: "rect" },
      { ...base("cas-b3", "Teal Stripe", 82, 80, 696, 8, { borderRadius: 0, fill: solidFill(teal) }), type: "shape", shapeKind: "rect" },
      // Side A & Title
      txt("cas-side", "Side Stamp", "SIDE A", 104, 100, 74, 24, { font: MONO, size: 11, weight: 800, color: "#fff", fill: solidFill(ink), align: "center", radius: 4, bw: 0 }),
      txt("cas-name", "Mixtape Title", "{{displayName}} — Dev Mix '27", 190, 96, 440, 32, { font: SERIF, size: 22, weight: 700, color: ink }),
      txt("cas-min", "Tape Length", "C-90 · {{repos}} TRACKS", 626, 102, 134, 20, { font: MONO, size: 9.5, weight: 800, color: coral, align: "right" }),
      // Dark center reel window
      { ...base("cas-win", "Reel Window", 196, 144, 468, 96, { borderRadius: 48, fill: solidFill("#0f1218"), borderColor: "#334155", borderWidth: 3 }), type: "shape", shapeKind: "pill" },
      // Two spinning tape reels!
      { ...base("cas-r1", "Left Tape Reel", 232, 154, 76, 76, { borderRadius: 99, fill: solidFill("#27272a"), borderColor: label, borderWidth: 3.5, borderDashed: true, animation: { preset: "spin", duration: 6, delay: 0, easing: "linear", alternate: false } }), type: "shape", shapeKind: "circle" },
      { ...base("cas-r2", "Right Tape Reel", 552, 154, 76, 76, { borderRadius: 99, fill: solidFill("#27272a"), borderColor: label, borderWidth: 3.5, borderDashed: true, animation: { preset: "spin", duration: 6, delay: 0, easing: "linear", alternate: false } }), type: "shape", shapeKind: "circle" },
      // Avatar peeking cleanly inside center window!
      { ...base("cas-av", "Window Portrait", 394, 154, 72, 72, { borderRadius: 99, borderColor: amber, borderWidth: 2.5, fill: solidFill("#111") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Artist", showReticles: false },
      // Bottom label tracklist
      txt("cas-meta", "Track Specs", "01. {{contributions}} COMMITS    ·    02. {{bestStreak}} STREAK    ·    03. {{stars}} STARS    ·    04. {{topLang}}", 100, 256, 660, 20, { font: MONO, size: 10.5, weight: 800, color: ink, align: "center" }),
      // Trapezoid head cutouts at bottom
      { ...base("cas-bot", "Tape Head Bay", 210, 304, 440, 56, { borderRadius: 10, fill: solidFill("#14171d"), borderColor: "#374151", borderWidth: 1.5 }), type: "shape", shapeKind: "rect" },
      txt("cas-handle", "Embossed Stamp", "TYPE II  ·  HIGH BIAS  ·  {{handle}}", 220, 322, 420, 20, { font: MONO, size: 10, weight: 700, color: "#94a3b8", align: "center", tracking: 1.2 }),
      // Equalizer / commit sweep below cassette
      { ...base("cas-eq", "Equalizer Sweep", 34, 390, 792, 198, { borderRadius: 16, fill: solidFill("#141821"), borderColor: "#2e3545", borderWidth: 1.2 }), type: "snake", title: "52-WEEK EQUALIZER  //  LIVE COMMIT TAPE", snakeColor: coral, accentSecondary: amber, accentTertiary: teal, emptyCellColor: "#1e2430", labelColor: "#9ca3af", sweepSeconds: 20, fontFamily: MONO },
      { ...base("cas-lang", "Frequency Mix", 34, 604, 792, 72, { borderRadius: 14, fill: solidFill("#141821"), borderColor: "#2e3545", borderWidth: 1.2 }), type: "lang_bar", title: "AUDIO SPECTRUM  //  TOP LANGUAGES", barHeight: 11, showLegend: true, labelColor: "#e5e7eb", fontFamily: MONO },
    ],
  };
}

export function buildSecurityBadge(): SceneDocument {
  const cyan = "#22d3ee";
  const indigo = "#6366f1";
  const card = "#0d1522";
  const ink = "#f8fafc";
  const muted = "#94a3b8";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 700,
      background: gradientFill("#060b14", "#0c1424", 135),
      borderRadius: 20,
      borderColor: "#1e293b",
      borderWidth: 1.5,
      showGrid: true,
      gridColor: cyan,
      gridSize: 28,
      gridOpacity: 0.08,
      showScanlines: true,
      scanlineOpacity: 0.03,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Badge card
      { ...base("id-card", "Access Badge Body", 34, 36, 792, 336, { borderRadius: 20, fill: gradientFill("#101b2d", card, 145), borderColor: "#334155", borderWidth: 1.5 }), type: "shape", shapeKind: "rect" },
      // Lanyard punch slot
      { ...base("id-slot", "Lanyard Slot", 386, 50, 88, 14, { borderRadius: 99, fill: solidFill("#060b14"), borderColor: "#475569", borderWidth: 1 }), type: "shape", shapeKind: "pill" },
      // Holographic ribbon stripe across left edge
      { ...base("id-holo", "Holo Security Ribbon", 34, 36, 20, 336, { borderRadius: 8, fill: gradientFill(cyan, indigo, 180, "#ec4899"), animation: { preset: "glow", duration: 2.8, delay: 0, easing: "ease-in-out", alternate: true } }), type: "shape", shapeKind: "rect" },
      // Header bar
      txt("id-org", "Issuing Authority", "GITSKIN SECURITY CLEARANCE  //  ENGINEERING DIVISION", 76, 80, 500, 20, { font: MONO, size: 10.5, weight: 800, color: cyan, tracking: 0.8 }),
      txt("id-ver", "Active Chip", "● VERIFIED", 690, 76, 112, 24, { font: MONO, size: 10, weight: 800, color: "#031510", fill: solidFill("#34d399"), align: "center", radius: 99, bw: 0, anim: { preset: "pulse", duration: 2, delay: 0, easing: "ease-in-out", alternate: true } }),
      // Portrait Photo
      { ...base("id-av", "Badge Portrait", 76, 118, 174, 174, { borderRadius: 14, borderColor: cyan, borderWidth: 2, fill: solidFill("#070d16"), shadowGlow: 26, glowColor: cyan }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Staff Photo", showReticles: true },
      txt("id-code", "Badge Number", "ID · GS-2027-01", 76, 304, 174, 22, { font: MONO, size: 10.5, weight: 700, color: muted, align: "center", tracking: 1 }),
      // Details
      txt("id-name", "Staff Name", "{{displayName}}", 278, 118, 410, 46, { font: SANS, size: 34, weight: 800, color: ink, grad: { c1: ink, c2: cyan, c3: "#818cf8" } }),
      txt("id-role", "Role Clearance", "ACCESS: FULL-STACK · BACKEND · IOT · AI", 278, 166, 420, 24, { font: MONO, size: 11.5, weight: 700, color: "#34d399" }),
      { ...base("id-rule", "Holo Rule", 278, 196, 380, 2, { fill: gradientFill(cyan, indigo, 90) }), type: "shape", shapeKind: "rect" },
      txt("id-fields", "Badge Metadata", "HANDLE     :  {{handle}}\nCLEARANCE  :  LEVEL 05  //  ADMIN\nPRIMARY    :  {{topLang}}  ({{repos}} REPOS)\nACTIVITY   :  {{contributions}} COMMITS / 1Y", 278, 214, 390, 96, { font: MONO, size: 11.5, weight: 600, color: "#cbd5e1", lh: 1.75 }),
      // Right QR-style SVG Matrix
      { ...base("id-qrbg", "QR Matrix Card", 686, 152, 114, 114, { borderRadius: 10, fill: solidFill("#ffffff"), borderColor: cyan, borderWidth: 2 }), type: "shape", shapeKind: "rect" },
      ...Array.from({ length: 25 }, (_, i) => {
        const r = Math.floor(i / 5);
        const c = i % 5;
        const on = (r * 7 + c * 3 + r * c) % 2 === 0 || (r === 0 && c < 2) || (r === 4 && c > 2);
        return on
          ? { ...base(`id-q-${i}`, `QR ${i}`, 700 + c * 17.5, 166 + r * 17.5, 14, 14, { borderRadius: 2, fill: solidFill("#0d1522") }), type: "shape" as const, shapeKind: "rect" as const }
          : null;
      }).filter((x): x is NonNullable<typeof x> => Boolean(x)),
      txt("id-qrlbl", "Scan Hint", "SCAN PROFILE", 686, 276, 114, 18, { font: MONO, size: 9, weight: 700, color: muted, align: "center", tracking: 0.8 }),
      // Bottom 4 KPI pills
      ...([
        ["contributions", "COMMITS", "{{activeDays}} active"],
        ["public_repos", "REPOS", "{{ownRepos}} own"],
        ["stars", "STARS", "{{forks}} forks"],
        ["best_streak", "STREAK", "cur {{currentStreak}}"],
      ] as const).map(([metric, label, sublabel], i) => ({
        ...base(`id-st-${i}`, `Stat ${label}`, 34 + i * 202, 394, 188, 92, { borderRadius: 14, borderColor: "#24354d", borderWidth: 1.2, fill: solidFill(card) }),
        type: "stat_card" as const,
        metric,
        label,
        sublabel,
        accentColor: ([cyan, "#34d399", indigo, "#f472b6"][i] ?? "#34d399"),
        valueColor: ink,
        labelColor: muted,
        fontFamily: MONO,
        valueSize: 26,
      })),
      // Repo access cards
      ...[0, 1].map((idx) => ({
        ...base(`id-repo-${idx}`, `Project ${idx + 1}`, 34 + idx * 404, 504, 388, 134, { borderRadius: 14, borderColor: "#24354d", borderWidth: 1.2, fill: solidFill(card) }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx === 0 ? cyan : "#34d399",
        titleColor: ink,
        descColor: muted,
        metaColor: "#64748b",
        showSprite: true,
        fontFamily: MONO,
      })),
      txt("id-foot", "Security Footer", "AUTHORIZED DEVELOPER PASS  ·  {{handle}}  ·  GITSKIN STUDIO", 34, 658, 792, 20, { font: MONO, size: 9.5, weight: 700, color: "#475569", align: "center", tracking: 1 }),
    ],
  };
}

export function buildVinylSleeve(): SceneDocument {
  const coral = "#fb7185";
  const gold = "#fbbf24";
  const ink = "#f8fafc";
  const muted = "#94a3b8";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 700,
      background: gradientFill("#120e16", "#0b0b0f", 145),
      borderRadius: 20,
      borderColor: "#2e2438",
      borderWidth: 1.5,
      showGrid: false,
      gridColor: coral,
      gridSize: 28,
      gridOpacity: 0.05,
      showScanlines: true,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Spinning vinyl record peeking out from behind sleeve!
      { ...base("vn-disc", "Spinning Vinyl LP", 468, 46, 336, 336, { borderRadius: 99, fill: gradientFill("#18181b", "#09090b", 135), borderColor: "#3f3f46", borderWidth: 2, animation: { preset: "spin", duration: 11, delay: 0, easing: "linear", alternate: false } }), type: "shape", shapeKind: "circle" },
      { ...base("vn-g1", "Groove Ring 1", 494, 72, 284, 284, { borderRadius: 99, fill: { ...solidFill("transparent"), kind: "none" }, borderColor: "#3f3f46", borderWidth: 1, opacity: 0.55 }), type: "shape", shapeKind: "circle" },
      { ...base("vn-g2", "Groove Ring 2", 522, 100, 228, 228, { borderRadius: 99, fill: { ...solidFill("transparent"), kind: "none" }, borderColor: "#52525b", borderWidth: 1, opacity: 0.45 }), type: "shape", shapeKind: "circle" },
      { ...base("vn-lbl", "Center Vinyl Label", 576, 154, 120, 120, { borderRadius: 99, fill: gradientFill(coral, "#e11d48", 135), borderColor: gold, borderWidth: 3 }), type: "shape", shapeKind: "circle" },
      { ...base("vn-hole", "Spindle Hole", 626, 204, 20, 20, { borderRadius: 99, fill: solidFill("#0b0b0f"), borderColor: "#fff", borderWidth: 1 }), type: "shape", shapeKind: "circle" },
      // Album Sleeve Card (sits on top of left half of disc!)
      { ...base("vn-sleeve", "Album Cover Sleeve", 36, 34, 540, 360, { borderRadius: 10, fill: gradientFill("#1f1627", "#14101a", 145), borderColor: "#40314f", borderWidth: 1.5, shadowGlow: 20, glowColor: coral }), type: "shape", shapeKind: "rect" },
      txt("vn-cat", "Catalog Tag", "LP-027  ·  33⅓ RPM  ·  STEREO", 62, 58, 300, 18, { font: MONO, size: 10, weight: 700, color: gold, tracking: 1 }),
      { ...base("vn-av", "Album Cover Photo", 62, 92, 174, 174, { borderRadius: 8, borderColor: coral, borderWidth: 2, fill: solidFill("#09090b") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Album Art", showReticles: false },
      txt("vn-title", "Album Title", "{{displayName}}", 256, 98, 296, 62, { font: SERIF, size: 36, weight: 700, color: ink, lh: 1.05, grad: { c1: ink, c2: coral, c3: gold } }),
      txt("vn-sub", "Artist Tagline", "THE {{topLang}} SESSIONS\n{{contributions}} commits · {{repos}} tracks", 256, 172, 290, 48, { font: MONO, size: 11.5, weight: 600, color: muted, lh: 1.55 }),
      txt("vn-pill", "Limited Edition", "● NOW SPINNING", 256, 232, 138, 26, { font: MONO, size: 9.5, weight: 800, color: "#ffffff", fill: solidFill("#be123c"), border: "#fb7185", bw: 1, align: "center", radius: 99, anim: { preset: "pulse", duration: 2.2, delay: 0, easing: "ease-in-out", alternate: true } }),
      txt("vn-foot-s", "Sleeve Liner", "PRODUCED BY {{handle}}  ·  BEST STREAK {{bestStreak}}  ·  {{stars}}★", 62, 344, 486, 22, { font: MONO, size: 10, weight: 700, color: "#cbd5e1", tracking: 0.4 }),
      // Tracklist (4 repo cards!)
      txt("vn-tl", "Tracklist Header", "♫  SIDE A TRACKLIST  //  TOP REPOSITORIES", 36, 418, 480, 22, { font: MONO, size: 11, weight: 800, color: gold, tracking: 0.7 }),
      ...[0, 1, 2, 3].map((idx) => ({
        ...base(`vn-r-${idx}`, `Track 0${idx + 1}`, 36 + (idx % 2) * 404, 448 + Math.floor(idx / 2) * 116, 386, 104, { borderRadius: 10, borderColor: "#32263f", borderWidth: 1.2, fill: solidFill("#18121f") }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx % 2 === 0 ? coral : gold,
        titleColor: ink,
        descColor: muted,
        metaColor: "#78716c",
        showSprite: true,
        fontFamily: MONO,
      })),
    ],
  };
}

export function buildPolaroidDeck(): SceneDocument {
  const cork = "#1a1816";
  const paper = "#fafaf9";
  const ink = "#1c1917";
  const tape = "#f59e0b";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 740,
      background: gradientFill("#1f1b18", cork, 145),
      borderRadius: 18,
      borderColor: "#3f3832",
      borderWidth: 1.5,
      showGrid: true,
      gridColor: "#f59e0b",
      gridSize: 36,
      gridOpacity: 0.05,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Pinned Polaroid Card (grouped so frame, tape, photo & caption move TOGETHER!)
      { ...base("pol-frame", "Polaroid Frame", 46, 48, 250, 304, { borderRadius: 4, fill: solidFill(paper), borderColor: "#e7e5e4", borderWidth: 1, rotation: -3 }), groupId: "grp-polaroid", type: "shape", shapeKind: "rect" },
      { ...base("pol-tape", "Masking Tape", 128, 34, 88, 22, { borderRadius: 2, fill: solidFill("#fde68a"), opacity: 0.78, rotation: -4 }), groupId: "grp-polaroid", type: "shape", shapeKind: "rect" },
      { ...base("pol-av", "Polaroid Photo", 62, 64, 218, 218, { borderRadius: 2, borderColor: "#d6d3d1", borderWidth: 1, fill: solidFill("#292524"), rotation: -3 }), groupId: "grp-polaroid", type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Snapshot", showReticles: false },
      { ...txt("pol-cap", "Handwritten Caption", "{{displayName}}  ·  2027", 58, 294, 226, 36, { font: SERIF, size: 17, weight: 700, color: ink, align: "center", rotation: -3 }), groupId: "grp-polaroid" },
      // Sticky Notes KPI Grid (each sticky note + text grouped together!)
      { ...base("pol-n1", "Yellow Sticky Note", 336, 54, 152, 134, { borderRadius: 4, fill: solidFill("#fef08a"), rotation: 2 }), groupId: "grp-note1", type: "shape", shapeKind: "rect" },
      { ...txt("pol-n1t", "Note 1 Text", "COMMITS\n{{contributions}}\n({{activeDays}} active)", 344, 72, 136, 98, { font: MONO, size: 14, weight: 800, color: "#422006", align: "center", lh: 1.5, rotation: 2 }), groupId: "grp-note1" },
      { ...base("pol-n2", "Mint Sticky Note", 506, 48, 152, 134, { borderRadius: 4, fill: solidFill("#a7f3d0"), rotation: -2 }), groupId: "grp-note2", type: "shape", shapeKind: "rect" },
      { ...txt("pol-n2t", "Note 2 Text", "REPOS\n{{repos}}\n({{ownRepos}} own)", 514, 66, 136, 98, { font: MONO, size: 14, weight: 800, color: "#064e3b", align: "center", lh: 1.5, rotation: -2 }), groupId: "grp-note2" },
      { ...base("pol-n3", "Pink Sticky Note", 676, 58, 146, 134, { borderRadius: 4, fill: solidFill("#fbcfe8"), rotation: 3 }), groupId: "grp-note3", type: "shape", shapeKind: "rect" },
      { ...txt("pol-n3t", "Note 3 Text", "STREAK\n{{bestStreak}}\n{{stars}}★ stars", 682, 76, 134, 98, { font: MONO, size: 14, weight: 800, color: "#831843", align: "center", lh: 1.5, rotation: 3 }), groupId: "grp-note3" },
      // Paper Bio Index Card (grouped!)
      { ...base("pol-bio-card", "Index Card", 336, 212, 486, 136, { borderRadius: 6, fill: solidFill("#fffbeb"), borderColor: "#e7e5e4", borderWidth: 1 }), groupId: "grp-bio", type: "shape", shapeKind: "rect" },
      { ...base("pol-bio-tape", "Tape Strip", 538, 200, 82, 18, { borderRadius: 2, fill: solidFill(tape), opacity: 0.72, rotation: 2 }), groupId: "grp-bio", type: "shape", shapeKind: "rect" },
      { ...txt("pol-bio-h", "Index Header", "DEVELOPER NOTE  ·  {{handle}}", 360, 232, 438, 20, { font: MONO, size: 10.5, weight: 800, color: "#b45309", tracking: 0.7 }), groupId: "grp-bio" },
      { ...txt("pol-bio-b", "Index Body", "{{bio}}\nBuilding with {{langs}}.", 360, 258, 438, 72, { font: SERIF, size: 15, weight: 400, color: ink, lh: 1.5 }), groupId: "grp-bio" },
      // Pinned projects
      txt("pol-ph", "Pinboard Header", "PINNED BUILDS  //  LATEST SNAPSHOTS", 46, 386, 420, 22, { font: MONO, size: 11, weight: 800, color: "#fde68a", tracking: 0.8 }),
      ...[0, 1].map((idx) => ({
        ...base(`pol-r-${idx}`, `Snapshot Repo ${idx + 1}`, 46 + idx * 394, 418, 380, 134, { borderRadius: 8, borderColor: "#44403c", borderWidth: 1.2, fill: solidFill("#292524") }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx === 0 ? "#fde68a" : "#6ee7b7",
        titleColor: "#fafaf9",
        descColor: "#d6d3d1",
        metaColor: "#a8a29e",
        showSprite: true,
        fontFamily: MONO,
      })),
      { ...base("pol-city", "Memory Skyline", 46, 570, 774, 146, { borderRadius: 10, borderColor: "#44403c", borderWidth: 1.2, fill: solidFill("#24201d") }), type: "city", title: "YEAR IN SNAPSHOTS  //  CONTRIBUTION MAP", accentPrimary: "#fde68a", accentSecondary: "#6ee7b7", accentTertiary: "#f472b6", baseColor: "#3a342f", labelColor: "#d6d3d1", fontFamily: MONO },
    ],
  };
}

export function buildMetroPass(): SceneDocument {
  const cobalt = "#38bdf8";
  const emerald = "#34d399";
  const amber = "#fbbf24";
  const pink = "#f472b6";
  const bg = "#0b1120";
  const card = "#10192b";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 690,
      background: gradientFill(bg, "#0f172a", 135),
      borderRadius: 20,
      borderColor: "#1e3a5f",
      borderWidth: 1.5,
      showGrid: true,
      gridColor: cobalt,
      gridSize: 32,
      gridOpacity: 0.06,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Transit Smart Card
      { ...base("mt-card", "Smart Card Body", 34, 30, 792, 310, { borderRadius: 22, fill: gradientFill("#0f2140", card, 135), borderColor: "#2563eb", borderWidth: 1.5, shadowGlow: 20, glowColor: "#3b82f6" }), type: "shape", shapeKind: "rect" },
      txt("mt-net", "Network Title", "METRO DEV TRANSIT  ·  EXPRESS PASS", 62, 54, 420, 22, { font: MONO, size: 12, weight: 800, color: cobalt, tracking: 1 }),
      txt("mt-tap", "Tap NFC", "))) TAP TO STAR", 666, 52, 136, 26, { font: MONO, size: 10, weight: 800, color: "#031510", fill: solidFill(emerald), align: "center", radius: 99, bw: 0, anim: { preset: "pulse", duration: 2, delay: 0, easing: "ease-in-out", alternate: true } }),
      // Subway Lines SVG Dividers!
      { ...base("mt-l1", "Emerald Line", 62, 108, 490, 22), type: "divider", strokeColor: emerald, secondaryColor: cobalt, strokeWidth: 3.5, packetSpeed: 2.8, showPackets: true, variant: "pcb" },
      { ...base("mt-l2", "Amber Line", 62, 146, 490, 22), type: "divider", strokeColor: amber, secondaryColor: pink, strokeWidth: 3, packetSpeed: 3.8, showPackets: true, variant: "straight" },
      // Passenger headline + balance
      txt("mt-name", "Cardholder Name", "{{displayName}}", 62, 188, 480, 46, { font: SANS, size: 34, weight: 800, color: "#f8fafc", grad: { c1: "#f8fafc", c2: cobalt, c3: emerald } }),
      txt("mt-zone", "Route Zones", "ZONES:  BACKEND  →  FULL-STACK  →  IOT  →  AI", 62, 240, 480, 22, { font: MONO, size: 11, weight: 700, color: amber }),
      txt("mt-bal", "Commit Balance", "BALANCE: {{contributions}} COMMITS  ·  {{repos}} STATIONS  ·  {{bestStreak}} STREAK", 62, 278, 520, 24, { font: MONO, size: 11, weight: 700, color: emerald }),
      // Right Smart Photo Chip
      { ...base("mt-av", "Passholder Photo", 626, 106, 166, 166, { borderRadius: 20, borderColor: cobalt, borderWidth: 3, fill: solidFill("#0b1120") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Passholder", showReticles: false },
      txt("mt-id", "Card ID", "{{handle}}", 626, 284, 166, 20, { font: MONO, size: 11, weight: 700, color: "#cbd5e1", align: "center" }),
      // Line map legend (Tech badges!)
      ...[
        ["mt-t1", "python", "Python", 34, emerald],
        ["mt-t2", "nodejs", "Node.js", 164, cobalt],
        ["mt-t3", "typescript", "TypeScript", 294, "#60a5fa"],
        ["mt-t4", "esp8266", "ESP8266", 434, amber],
        ["mt-t5", "docker", "Docker", 564, cobalt],
        ["mt-t6", "ai", "AI / RAG", 694, pink],
      ].map(([id, techId, label, x, col]) => ({
        ...base(String(id), `Line: ${label}`, Number(x), 362, 120, 36, { borderRadius: 99, borderColor: String(col), borderWidth: 1.5, fill: solidFill(card) }),
        type: "tech_badge" as const,
        techId: String(techId),
        label: String(label),
        displayMode: "both" as const,
        iconColor: String(col),
        iconSize: 15,
        fontFamily: MONO,
        fontSize: 10.5,
        textColor: "#f8fafc",
        gap: 6,
      })),
      // Station Stops (Language Bar + 2 Repo Cards)
      { ...base("mt-lang", "Transit Lines Bar", 34, 418, 792, 72, { borderRadius: 14, borderColor: "#1e3a5f", borderWidth: 1.2, fill: solidFill(card) }), type: "lang_bar", title: "ACTIVE TRANSIT LINES  //  LANGUAGES", barHeight: 11, showLegend: true, labelColor: "#cbd5e1", fontFamily: MONO },
      ...[0, 1].map((idx) => ({
        ...base(`mt-r-${idx}`, `Station #${idx + 1}`, 34 + idx * 404, 510, 388, 134, { borderRadius: 14, borderColor: "#1e3a5f", borderWidth: 1.2, fill: solidFill(card) }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx === 0 ? emerald : cobalt,
        titleColor: "#f8fafc",
        descColor: "#94a3b8",
        metaColor: "#64748b",
        showSprite: true,
        fontFamily: MONO,
      })),
      txt("mt-foot", "Transit Footer", "VALID ALL YEAR 2027  ·  {{handle}}  ·  GITSKIN METRO SYSTEM", 34, 658, 792, 18, { font: MONO, size: 9.5, weight: 700, color: "#64748b", align: "center", tracking: 1 }),
    ],
  };
}
