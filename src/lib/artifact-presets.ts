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

function b(
  id: string,
  name: string,
  x: number,
  y: number,
  width: number,
  height: number,
  o: Partial<{
    groupId: string;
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
    ...(o.groupId ? {groupId:o.groupId} : {}),
    x,
    y,
    width,
    height,
    rotation: o.rotation ?? 0,
    opacity: o.opacity ?? 1,
    visible: true,
    locked: false,
    borderRadius: o.borderRadius ?? 8,
    borderColor: o.borderColor ?? "#1e293b",
    borderWidth: o.borderWidth ?? 0,
    borderDashed: o.borderDashed ?? false,
    shadowGlow: o.shadowGlow ?? 0,
    glowColor: o.glowColor ?? "#34d399",
    fill: o.fill ?? { ...solidFill("transparent"), kind: "none" as const },
    animation: o.animation ?? { ...DEFAULT_ANIM },
  };
}

function t(
  id: string,
  name: string,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  o: {
    groupId?: string;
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
    rotation?: number;
    grad?: { c1: string; c2: string; c3?: string };
    anim?: SceneNode["animation"];
  } = {}
): SceneNode {
  return {
    ...b(id, name, x, y, w, h, {
      ...(o.groupId ? {groupId:o.groupId} : {}),
      ...(o.fill ? {fill:o.fill} : {}),
      borderColor: o.border ?? "#1e293b",
      borderWidth: o.bw ?? 0,
      borderRadius: o.radius ?? 6,
      rotation: o.rotation ?? 0,
      ...(o.anim ? {animation:o.anim} : {}),
    }),
    type: "text",
    text,
    fontFamily: o.font ?? MONO,
    fontSize: o.size ?? 12,
    fontWeight: o.weight ?? 600,
    letterSpacing: o.tracking ?? 0,
    lineHeight: o.lh ?? 1.25,
    textColor: o.color ?? "#e6edf3",
    textGradient: o.grad
      ? {
          type: "linear",
          angle: 90,
          stops: o.grad.c3
            ? [
                { color: o.grad.c1, offset: 0 },
                { color: o.grad.c2, offset: 52 },
                { color: o.grad.c3, offset: 100 },
              ]
            : [
                { color: o.grad.c1, offset: 0 },
                { color: o.grad.c2, offset: 100 },
              ],
        }
      : null,
    align: o.align ?? "left",
    paddingX: o.bw ? 8 : 0,
  };
}

export function buildTravelPassport(): SceneDocument {
  const navy = "#111c33";
  const gold = "#d4af37";
  const cream = "#f7f3e8";
  const ink = "#1e293b";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 690,
      background: gradientFill("#0b1220", "#131c30", 145),
      borderRadius: 18,
      borderColor: gold,
      borderWidth: 1.5,
      showGrid: false,
      gridColor: gold,
      gridSize: 28,
      gridOpacity: 0.05,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Left leather passport cover
      { ...b("pp-cov", "Navy Passport Cover", 28, 30, 396, 360, { groupId: "grp-cover", borderRadius: 14, fill: gradientFill("#172542", navy, 145), borderColor: gold, borderWidth: 2 }), type: "shape", shapeKind: "rect" },
      t("pp-rep", "Passport Title", "REPUBLIC OF OPEN SOURCE", 46, 56, 360, 22, { groupId: "grp-cover", font: SERIF, size: 12.5, weight: 700, color: gold, align: "center", tracking: 1.8 }),
      t("pp-lbl", "Passport Word", "PASSPORT", 46, 84, 360, 34, { groupId: "grp-cover", font: SERIF, size: 28, weight: 700, color: gold, align: "center", tracking: 3.5 }),
      { ...b("pp-av", "Passport Emblem Photo", 148, 134, 156, 156, { groupId: "grp-cover", borderRadius: 99, borderColor: gold, borderWidth: 3, fill: solidFill("#0f172a"), shadowGlow: 25, glowColor: gold }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Passport Photo", showReticles: false },
      t("pp-name", "Holder Name", "{{displayName}}", 46, 306, 360, 30, { groupId: "grp-cover", font: SERIF, size: 22, weight: 700, color: "#fef3c7", align: "center" }),
      t("pp-sub", "Holder Handle", "{{handle}}  ·  {{repos}} REPOS", 46, 340, 360, 20, { groupId: "grp-cover", font: MONO, size: 10.5, weight: 700, color: gold, align: "center", tracking: 1 }),
      // Right cream visa stamps page
      { ...b("pp-page", "Visa Ink Page", 436, 30, 396, 360, { groupId: "grp-visa", borderRadius: 12, fill: solidFill(cream), borderColor: "#d6ceb8", borderWidth: 1.5 }), type: "shape", shapeKind: "rect" },
      t("pp-vtitle", "Visa Header", "VISAS & ENTRY STAMPS  //  2027", 458, 52, 352, 18, { groupId: "grp-visa", font: MONO, size: 10, weight: 800, color: "#64748b", tracking: 1 }),
      // 4 circular visa ink stamps!
      ...([
        ["pp-s1", "BACKEND\nAPPROVED", 462, 92, "#b91c1c", -8],
        ["pp-s2", "FULL-STACK\nVERIFIED", 648, 86, "#1d4ed8", 7],
        ["pp-s3", "IOT · ESP\nENTRY OK", 470, 202, "#047857", 6],
        ["pp-s4", "AI / RAG\nVISA '27", 650, 206, "#7e22ce", -7],
      ] as const).map(([id, text, x, y, col, rot]) => ({
        ...b(id, `Stamp: ${id}`, x, y, 146, 86, {
          groupId: `grp-${id}`,
          borderRadius: 14,
          borderColor: col,
          borderWidth: 2.5,
          borderDashed: true,
          rotation: rot,
          fill: solidFill("rgba(255,255,255,0.01)"),
        }),
        type: "shape" as const,
        shapeKind: "rect" as const,
      })),
      t("pp-st1", "Stamp Text 1", "BACKEND\nAPPROVED", 468, 108, 134, 54, { groupId: "grp-pp-s1", font: MONO, size: 13, weight: 800, color: "#b91c1c", align: "center", rotation: -8, lh: 1.3 }),
      t("pp-st2", "Stamp Text 2", "FULL-STACK\nVERIFIED", 654, 102, 134, 54, { groupId: "grp-pp-s2", font: MONO, size: 13, weight: 800, color: "#1d4ed8", align: "center", rotation: 7, lh: 1.3 }),
      t("pp-st3", "Stamp Text 3", "IOT · ESP\nENTRY OK", 476, 218, 134, 54, { groupId: "grp-pp-s3", font: MONO, size: 13, weight: 800, color: "#047857", align: "center", rotation: 6, lh: 1.3 }),
      t("pp-st4", "Stamp Text 4", "AI / RAG\nVISA '27", 656, 222, 134, 54, { groupId: "grp-pp-s4", font: MONO, size: 13, weight: 800, color: "#7e22ce", align: "center", rotation: -7, lh: 1.3 }),
      // Machine-Readable Zone (MRZ)
      t("pp-mrz", "MRZ Code", "P<GIT{{username}}<<<<<<<<<<<<<<<<<\n{{contributions}}CMT<{{repos}}REP<{{bestStreak}}STRK<{{stars}}STR", 456, 326, 356, 48, { groupId: "grp-visa", font: MONO, size: 10.5, weight: 700, color: ink, lh: 1.6, tracking: 0.6 }),
      // Bottom 4 Stats + Repos
      ...([
        ["contributions", "COMMITS", "{{activeDays}} active"],
        ["public_repos", "REPOS", "{{ownRepos}} own"],
        ["best_streak", "STREAK", "cur {{currentStreak}}"],
        ["stars", "STARS", "{{forks}} forks"],
      ] as const).map(([metric, label, sublabel], i) => ({
        ...b(`pp-k-${i}`, `Stat ${label}`, 28 + i * 204, 412, 192, 92, { borderRadius: 12, fill: solidFill("#162138"), borderColor: "#334155", borderWidth: 1 }),
        type: "stat_card" as const,
        metric,
        label,
        sublabel,
        accentColor: gold,
        valueColor: "#fef3c7",
        labelColor: "#94a3b8",
        fontFamily: MONO,
        valueSize: 26,
      })),
      ...[0, 1].map((idx) => ({
        ...b(`pp-r-${idx}`, `Destination #${idx + 1}`, 28 + idx * 408, 522, 396, 134, { borderRadius: 12, fill: solidFill("#162138"), borderColor: "#334155", borderWidth: 1 }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx === 0 ? gold : "#38bdf8",
        titleColor: "#f8fafc",
        descColor: "#cbd5e1",
        metaColor: "#94a3b8",
        showSprite: true,
        fontFamily: MONO,
      })),
      t("pp-ft", "Passport Footer", "VALID GLOBALLY ON GITHUB  ·  {{handle}}  ·  GITSKIN PASSPORT", 28, 666, 804, 18, { font: MONO, size: 9.5, weight: 700, color: "#64748b", align: "center", tracking: 1 }),
    ],
  };
}

export function buildDevReceipt(): SceneDocument {
  const paper = "#fbfaf6";
  const ink = "#18181b";
  const muted = "#52525b";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 760,
      background: gradientFill("#14181e", "#0c0f13", 145),
      borderRadius: 18,
      borderColor: "#2e3640",
      borderWidth: 1.5,
      showGrid: true,
      gridColor: "#94a3b8",
      gridSize: 28,
      gridOpacity: 0.06,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Thermal Receipt Sheet (left-center)
      { ...b("rc-sheet", "Thermal Receipt", 44, 28, 412, 680, { groupId: "grp-rc", borderRadius: 4, fill: solidFill(paper), borderColor: "#d4d4d8", borderWidth: 1 }), type: "shape", shapeKind: "rect" },
      // Jagged teeth along bottom of receipt
      ...Array.from({ length: 17 }, (_, i) => ({
        ...b(`rc-z-${i}`, `Tear Tooth ${i}`, 44 + i * 24.2, 698, 16, 16, { groupId: "grp-rc", borderRadius: 2, fill: solidFill("#0f1217"), rotation: 45 }),
        type: "shape" as const,
        shapeKind: "rect" as const,
      })),
      t("rc-shop", "Store Name", "GITHUB CAFE & LAB", 64, 52, 372, 28, { groupId: "grp-rc", font: MONO, size: 19, weight: 800, color: ink, align: "center", tracking: 1.2 }),
      t("rc-addr", "Store Sub", "ORDER #2027 · {{handle}}\nTERM: MAIN BRANCH · 24/7", 64, 84, 372, 34, { groupId: "grp-rc", font: MONO, size: 10.5, weight: 600, color: muted, align: "center", lh: 1.45 }),
      { ...b("rc-sep1", "Dashed Rule 1", 66, 128, 368, 2, { groupId: "grp-rc", fill: solidFill("transparent"), borderColor: "#a1a1aa", borderWidth: 1.5, borderDashed: true }), type: "shape", shapeKind: "line" },
      { ...b("rc-av", "Customer Photo", 190, 146, 120, 120, { groupId: "grp-rc", borderRadius: 99, borderColor: ink, borderWidth: 2, fill: solidFill("#e4e4e7") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Customer", showReticles: false },
      t("rc-cust", "Customer Name", "{{displayName}}", 64, 278, 372, 28, { groupId: "grp-rc", font: SERIF, size: 22, weight: 700, color: ink, align: "center" }),
      { ...b("rc-sep2", "Dashed Rule 2", 66, 314, 368, 2, { groupId: "grp-rc", fill: solidFill("transparent"), borderColor: "#a1a1aa", borderWidth: 1.5, borderDashed: true }), type: "shape", shapeKind: "line" },
      // Itemized rows (2 separate flush-left / flush-right text layers so SVG never collapses spaces!)
      t("rc-items-h", "Receipt Header L", "ITEM", 68, 326, 200, 20, { groupId: "grp-rc", font: MONO, size: 11, weight: 800, color: muted }),
      t("rc-items-hr", "Receipt Header R", "QTY", 268, 326, 164, 20, { groupId: "grp-rc", font: MONO, size: 11, weight: 800, color: muted, align: "right" }),
      t("rc-items-l", "Itemized Labels", "Annual Commits\nPublic Repositories\nOriginal Builds\nBest Commit Streak\nActive Days\nStars Collected\nForks Earned", 68, 350, 240, 166, { groupId: "grp-rc", font: MONO, size: 11.5, weight: 700, color: ink, lh: 1.92 }),
      t("rc-items-r", "Itemized Values", "{{contributions}}\n{{repos}}\n{{ownRepos}}\n{{bestStreak}}\n{{activeDays}}\n{{stars}}\n{{forks}}", 308, 350, 124, 166, { groupId: "grp-rc", font: MONO, size: 11.5, weight: 800, color: ink, align: "right", lh: 1.92 }),
      { ...b("rc-sep3", "Dashed Rule 3", 66, 522, 368, 2, { groupId: "grp-rc", fill: solidFill("transparent"), borderColor: "#18181b", borderWidth: 2, borderDashed: false }), type: "shape", shapeKind: "line" },
      t("rc-tot", "Total Line", "PRIMARY STACK:  {{topLang}}", 68, 536, 364, 26, { groupId: "grp-rc", font: MONO, size: 12.5, weight: 800, color: ink, align: "center" }),
      t("rc-thx", "Thanks Note", "THANK YOU FOR SHIPPING!\n★  STAR A REPO TO TIP  ★", 68, 570, 364, 38, { groupId: "grp-rc", font: MONO, size: 10.5, weight: 700, color: muted, align: "center", lh: 1.45 }),
      // Receipt Barcode
      ...Array.from({ length: 24 }, (_, i) => ({
        ...b(`rc-b-${i}`, `Bar ${i}`, 96 + i * 13, 622, i % 4 === 0 ? 5 : i % 2 === 0 ? 3 : 2, 48, { groupId: "grp-rc", borderRadius: 0, fill: solidFill(ink) }),
        type: "shape" as const,
        shapeKind: "rect" as const,
      })),
      // Right Column: Order Items (Featured Repos + Language Bar)
      t("rc-rh", "Right Heading", "TODAY'S MENU  //  FEATURED BUILDS", 484, 36, 340, 22, { font: MONO, size: 11, weight: 800, color: "#34d399", tracking: 0.7 }),
      ...[0, 1, 2].map((idx) => ({
        ...b(`rc-repo-${idx}`, `Order Item #${idx + 1}`, 484, 70 + idx * 144, 336, 128, { borderRadius: 12, fill: solidFill("#161c24"), borderColor: "#2c3644", borderWidth: 1.2 }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: (["#34d399", "#fbbf24", "#38bdf8"][idx] ?? "#34d399"),
        titleColor: "#f8fafc",
        descColor: "#cbd5e1",
        metaColor: "#94a3b8",
        showSprite: true,
        fontFamily: MONO,
      })),
      { ...b("rc-lang", "Ingredients Bar", 484, 508, 336, 98, { borderRadius: 12, fill: solidFill("#161c24"), borderColor: "#2c3644", borderWidth: 1.2 }), type: "lang_bar", title: "INGREDIENTS  //  LANGUAGES", barHeight: 10, showLegend: true, labelColor: "#e2e8f0", fontFamily: MONO },
      { ...b("rc-snake", "Steam Loop", 484, 620, 336, 92, { borderRadius: 12, fill: solidFill("#161c24"), borderColor: "#2c3644", borderWidth: 1.2 }), type: "snake", title: "LIVE BREW", snakeColor: "#34d399", accentSecondary: "#fbbf24", accentTertiary: "#38bdf8", emptyCellColor: "#1f2733", labelColor: "#94a3b8", sweepSeconds: 18, fontFamily: MONO },
    ],
  };
}

export function buildVintagePostcard(): SceneDocument {
  const paper = "#fdf6e7";
  const ink = "#1e293b";
  const red = "#dc2626";
  const blue = "#2563eb";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 700,
      background: gradientFill("#1c1a18", "#121110", 145),
      borderRadius: 18,
      borderColor: "#44403c",
      borderWidth: 1.5,
      showGrid: false,
      gridColor: "#f59e0b",
      gridSize: 28,
      gridOpacity: 0.05,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Postcard Base
      { ...b("pc-base", "Postcard Paper", 32, 30, 796, 386, { groupId: "grp-pc", borderRadius: 6, fill: solidFill(paper), borderColor: "#d6cbb3", borderWidth: 2 }), type: "shape", shapeKind: "rect" },
      // Airmail Red/Blue stripes along top & bottom!
      ...Array.from({ length: 16 }, (_, i) => ({
        ...b(`pc-st-${i}`, `Stripe Top ${i}`, 40 + i * 49, 36, 30, 8, { groupId: "grp-pc", borderRadius: 1, fill: solidFill(i % 2 === 0 ? red : blue), rotation: -12 }),
        type: "shape" as const,
        shapeKind: "rect" as const,
      })),
      ...Array.from({ length: 16 }, (_, i) => ({
        ...b(`pc-sb-${i}`, `Stripe Bot ${i}`, 40 + i * 49, 402, 30, 8, { groupId: "grp-pc", borderRadius: 1, fill: solidFill(i % 2 === 0 ? blue : red), rotation: -12 }),
        type: "shape" as const,
        shapeKind: "rect" as const,
      })),
      // Vertical Center Rule
      { ...b("pc-div", "Center Fold Line", 448, 72, 1.5, 306, { groupId: "grp-pc", fill: solidFill("#b8ab92"), borderRadius: 0 }), type: "shape", shapeKind: "rect" },
      // Left Message Side
      t("pc-air", "Airmail Stamp", "PAR AVION  ·  BY AIR MAIL", 60, 66, 200, 22, { groupId: "grp-pc", font: MONO, size: 10, weight: 800, color: "#fff", fill: solidFill(blue), align: "center", radius: 3, bw: 0 }),
      t("pc-hi", "Greeting", "Greetings from\n{{displayName}}!", 60, 108, 362, 86, { groupId: "grp-pc", font: SERIF, size: 34, weight: 700, color: ink, lh: 1.12 }),
      t("pc-msg", "Postcard Note", "Shipped {{contributions}} commits across {{repos}} public repos this year.\nCurrently exploring Backend APIs, Full-Stack, IoT & AI.\nWish you were building here!\n\n— {{handle}}", 60, 206, 362, 128, { groupId: "grp-pc", font: SERIF, size: 15, weight: 400, color: "#334155", lh: 1.55 }),
      // Right Address Side: Postage Stamp w/ Portrait + Circular Postmark!
      { ...b("pc-stamp-bg", "Postage Stamp Frame", 664, 72, 134, 152, { groupId: "grp-stamp", borderRadius: 3, fill: solidFill("#fffdf7"), borderColor: red, borderWidth: 3, borderDashed: true }), type: "shape", shapeKind: "rect" },
      { ...b("pc-av", "Stamp Portrait", 676, 84, 110, 104, { groupId: "grp-stamp", borderRadius: 2, borderColor: ink, borderWidth: 1, fill: solidFill("#e7e5e4") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Stamp", showReticles: false },
      t("pc-sv", "Stamp Value", "OPEN SOURCE · 27¢", 672, 194, 118, 22, { groupId: "grp-stamp", font: MONO, size: 8.5, weight: 800, color: red, align: "center" }),
      // Circular Postmark Ink Ring
      { ...b("pc-pm", "Postmark Ring", 590, 96, 86, 86, { groupId: "grp-pc", borderRadius: 99, fill: { ...solidFill("transparent"), kind: "none" }, borderColor: "#475569", borderWidth: 2, borderDashed: true, rotation: -12, opacity: 0.72 }), type: "shape", shapeKind: "circle" },
      t("pc-pmt", "Postmark Date", "LIVE\n2027\nGITHUB", 598, 114, 70, 50, { groupId: "grp-pc", font: MONO, size: 9, weight: 800, color: "#475569", align: "center", lh: 1.25, rotation: -12 }),
      // Address Lines
      t("pc-to", "To Address", "TO:  DEVELOPERS & RECRUITERS\n       github.com/{{username}}\n       STACK: {{topLang}} · {{bestStreak}} STREAK\n       STARS: {{stars}}  ·  FORKS: {{forks}}", 478, 250, 326, 116, { groupId: "grp-pc", font: MONO, size: 11.5, weight: 700, color: ink, lh: 2.0 }),
      // Bottom 2 Repo Cards
      ...[0, 1].map((idx) => ({
        ...b(`pc-r-${idx}`, `Postcard Repo ${idx + 1}`, 32 + idx * 404, 438, 392, 134, { borderRadius: 10, fill: solidFill("#27221d"), borderColor: "#57534e", borderWidth: 1.2 }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx === 0 ? red : blue,
        titleColor: "#fafaf9",
        descColor: "#d6d3d1",
        metaColor: "#a8a29e",
        showSprite: true,
        fontFamily: MONO,
      })),
      { ...b("pc-lang", "Airmail Stats", 32, 592, 796, 72, { borderRadius: 10, fill: solidFill("#27221d"), borderColor: "#57534e", borderWidth: 1.2 }), type: "lang_bar", title: "LANGUAGES ON BOARD", barHeight: 11, showLegend: true, labelColor: "#f5f5f4", fontFamily: MONO },
    ],
  };
}

export function buildComicCover(): SceneDocument {
  const yellow = "#facc15";
  const red = "#ef4444";
  const ink = "#0f172a";
  const blue = "#2563eb";
  const paper = "#fef9c3";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 760,
      background: gradientFill(blue, "#1e3a8a", 145),
      borderRadius: 10,
      borderColor: ink,
      borderWidth: 4,
      showGrid: true,
      gridColor: "#ffffff",
      gridSize: 22,
      gridOpacity: 0.08,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Top Comic Masthead Box
      { ...b("cm-top", "Issue Banner", 28, 24, 804, 114, { groupId: "grp-mast", borderRadius: 6, fill: gradientFill(yellow, "#fb923c", 90), borderColor: ink, borderWidth: 4 }), type: "shape", shapeKind: "rect" },
      t("cm-iss", "Issue Badge", "ISSUE #027", 48, 38, 120, 26, { groupId: "grp-mast", font: IMPACT, size: 14, weight: 900, color: "#fff", fill: solidFill(red), border: ink, bw: 2.5, radius: 4, align: "center", rotation: -4 }),
      t("cm-title", "Comic Masthead", "{{displayName}}!", 182, 34, 520, 68, { groupId: "grp-mast", font: IMPACT, size: 46, weight: 900, color: ink, align: "center", tracking: -1 }),
      t("cm-sub", "Comic Tagline", "THE FULL-STACK · IOT · AI CHRONICLES", 182, 98, 520, 24, { groupId: "grp-mast", font: MONO, size: 11.5, weight: 800, color: ink, align: "center", tracking: 1.5 }),
      // Starburst Price Tag!
      { ...b("cm-star", "Price Badge", 726, 40, 82, 82, { groupId: "grp-mast", borderRadius: 99, fill: solidFill(red), borderColor: ink, borderWidth: 3, rotation: 8, animation: { preset: "bounce", duration: 2.6, delay: 0, easing: "ease-in-out", alternate: true } }), type: "shape", shapeKind: "circle" },
      t("cm-stxt", "Price Label", "OPEN\nSOURCE\nFREE!", 730, 56, 74, 50, { groupId: "grp-mast", font: MONO, size: 9.5, weight: 800, color: yellow, align: "center", lh: 1.2, rotation: 8 }),
      // Panel 1: Hero Portrait Frame
      { ...b("cm-p1", "Panel 1 Box", 28, 154, 300, 286, { groupId: "grp-p1", borderRadius: 6, fill: solidFill(paper), borderColor: ink, borderWidth: 4 }), type: "shape", shapeKind: "rect" },
      { ...b("cm-av", "Hero Action Photo", 46, 172, 264, 214, { groupId: "grp-p1", borderRadius: 4, borderColor: ink, borderWidth: 3, fill: solidFill(ink) }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Hero", showReticles: false },
      t("cm-cap", "Caption Bubble", "{{handle}}  ·  {{topLang}} HERO", 46, 396, 264, 28, { groupId: "grp-p1", font: MONO, size: 10.5, weight: 800, color: ink, fill: solidFill(yellow), border: ink, bw: 2, radius: 4, align: "center" }),
      // Panel 2: Pow Stats!
      { ...b("cm-p2", "Panel 2 Box", 344, 154, 488, 286, { borderRadius: 6, fill: solidFill("#ffffff"), borderColor: ink, borderWidth: 4 }), type: "shape", shapeKind: "rect" },
      t("cm-pow", "Action Callout", "POW!!  LIVE STATS INSIDE!", 368, 174, 440, 34, { font: IMPACT, size: 22, weight: 900, color: red, tracking: 0.5 }),
      ...([
        ["contributions", "COMMITS", "{{activeDays}} active"],
        ["public_repos", "REPOS", "{{ownRepos}} own"],
        ["best_streak", "STREAK", "cur {{currentStreak}}"],
        ["stars", "STARS", "{{forks}} forks"],
      ] as const).map(([metric, label, sublabel], i) => ({
        ...b(`cm-s-${i}`, `Comic Stat ${label}`, 366 + (i % 2) * 228, 224 + Math.floor(i / 2) * 102, 214, 90, { borderRadius: 6, fill: solidFill(([yellow, "#a7f3d0", "#bae6fd", "#fbcfe8"][i] ?? "#34d399")), borderColor: ink, borderWidth: 3 }),
        type: "stat_card" as const,
        metric,
        label,
        sublabel,
        accentColor: ink,
        valueColor: ink,
        labelColor: "#1e293b",
        fontFamily: MONO,
        valueSize: 28,
      })),
      // Panel 3: Featured Chapters (Repo Cards!)
      t("cm-ch", "Chapters Header", "IN THIS ISSUE  //  FEATURED CHAPTERS", 28, 456, 480, 24, { font: IMPACT, size: 16, weight: 900, color: yellow, tracking: 0.8 }),
      ...[0, 1, 2, 3].map((idx) => ({
        ...b(`cm-r-${idx}`, `Chapter #${idx + 1}`, 28 + (idx % 2) * 410, 488 + Math.floor(idx / 2) * 124, 394, 112, { borderRadius: 6, fill: solidFill(paper), borderColor: ink, borderWidth: 3 }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: ([red, blue, "#059669", "#9333ea"][idx] ?? "#34d399"),
        titleColor: ink,
        descColor: "#334155",
        metaColor: "#475569",
        showSprite: true,
        fontFamily: MONO,
      })),
    ],
  };
}
