import {
  DEFAULT_ANIM,
  FONT_OPTIONS,
  gradientFill,
  solidFill,
  type SceneDocument,
  type SceneNode,
} from "@/types/scene";
import {
  buildMetroPass,
  buildPolaroidDeck,
  buildSecurityBadge,
  buildVintageCassette,
  buildVinylSleeve,
} from "./custom-presets";
import {
  buildComicCover,
  buildDevReceipt,
  buildTravelPassport,
  buildVintagePostcard,
} from "./artifact-presets";
import {
  buildContactSheet35,
  buildDieterBraun,
  buildGithubPaper,
  buildGraphiteReadme,
  buildMorningBroadsheet,
  buildYamanoteLine,
} from "./real-inspired-presets";

const MONO = (FONT_OPTIONS[0]?.value ?? "monospace");
const SANS = (FONT_OPTIONS[1]?.value ?? "monospace");
const SERIF = (FONT_OPTIONS[5]?.value ?? "monospace");
const IMPACT = (FONT_OPTIONS[6]?.value ?? "monospace");

export type PresetKey =
  | "dieter-braun"
  | "graphite-readme"
  | "morning-broadsheet"
  | "yamanote-line"
  | "contact-sheet-35"
  | "github-paper"
  | "cyber-console"
  | "aurora-studio"
  | "pcb-hardware"
  | "editorial-zine"
  | "boarding-pass"
  | "industrial-synth"
  | "pixel-rpg-hud"
  | "vintage-cassette"
  | "security-badge"
  | "vinyl-sleeve"
  | "polaroid-deck"
  | "metro-pass"
  | "passport-visa"
  | "dev-receipt"
  | "vintage-postcard"
  | "manga-issue"
  | "bauhaus-poster"
  | "architect-blueprint"
  | "botanical-journal"
  | "orbital-mission"
  | "swiss-portfolio"
  | "blank";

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
    borderColor: overrides.borderColor ?? "#1b3a34",
    borderWidth: overrides.borderWidth ?? 0,
    borderDashed: overrides.borderDashed ?? false,
    shadowGlow: overrides.shadowGlow ?? 0,
    glowColor: overrides.glowColor ?? "#34d399",
    fill: overrides.fill ?? { ...solidFill("transparent"), kind: "none" as const },
    animation: overrides.animation ?? { ...DEFAULT_ANIM },
  };
}

function makeText(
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
    anim?: SceneNode["animation"];
  } = {}
): SceneNode {
  return {
    ...base(id, name, x, y, w, h, {
      ...(opts.fill ? {fill:opts.fill} : {}),
      borderColor: opts.border ?? "#1b3a34",
      borderWidth: opts.bw ?? 0,
      borderRadius: opts.radius ?? 8,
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

function buildEditorialZine(): SceneDocument {
  const paper = "#f6f1e7";
  const ink = "#18181b";
  const muted = "#52525b";
  const red = "#c81e1e";
  const rule = "#27272a";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 890,
      background: solidFill(paper),
      borderRadius: 6,
      borderColor: "#18181b",
      borderWidth: 2,
      showGrid: false,
      gridColor: "#d4d4d8",
      gridSize: 28,
      gridOpacity: 0.12,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      { ...base("ed-top-rule", "Top Masthead Rule", 32, 26, 796, 3, { fill: solidFill(ink), borderRadius: 0 }), type: "shape", shapeKind: "rect" },
      { ...base("ed-top-rule2", "Top Thin Rule", 32, 32, 796, 1, { fill: solidFill(ink), borderRadius: 0 }), type: "shape", shapeKind: "rect" },
      makeText("ed-vol", "Issue Vol", "VOL. XXVII  ·  DEVELOPER EDITION", 32, 42, 360, 18, { font: MONO, size: 9.5, weight: 700, color: muted, tracking: 1 }),
      makeText("ed-live", "Stamp Issue", "● LIVE DISPATCH", 686, 40, 142, 20, { font: MONO, size: 9, weight: 800, color: "#fff", fill: solidFill(red), align: "center", radius: 2, bw: 0, anim: { preset: "pulse", duration: 2.5, delay: 0, easing: "ease-in-out", alternate: true } }),
      makeText("ed-name", "Masthead Headline", "{{displayName}}.", 32, 66, 610, 74, { font: SERIF, size: 58, weight: 700, color: ink, tracking: -1.5, lh: 1.0 }),
      makeText("ed-handle", "Byline", "DISPATCH BY {{handle}}  ·  OPEN-SOURCE ENGINEERING  ·  {{repos}} PUBLIC EDITIONS", 32, 142, 610, 22, { font: MONO, size: 10, weight: 700, color: red, tracking: 0.4 }),
      { ...base("ed-avatar", "Editorial Portrait", 672, 72, 156, 156, { borderRadius: 2, borderColor: ink, borderWidth: 2, fill: solidFill("#e7e0d2") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Portrait", showReticles: false },
      { ...base("ed-rule-mid", "Mid Rule", 32, 174, 612, 1.5, { fill: solidFill(rule), borderRadius: 0 }), type: "shape", shapeKind: "rect" },
      makeText("ed-bio", "Editorial Lead Copy", "{{bio}}\nCommitted {{contributions}} times in the past year across {{langs}}.", 32, 186, 612, 48, { font: SERIF, size: 14.5, weight: 400, color: ink, lh: 1.45 }),
      { ...base("ed-rule-bot", "Full Rule", 32, 248, 796, 2, { fill: solidFill(ink), borderRadius: 0 }), type: "shape", shapeKind: "rect" },
      // 4 Broadsheet KPI columns
      ...([
        ["contributions", "ANNUAL OUTPUT", "{{activeDays}} active days"],
        ["public_repos", "PUBLISHED WORKS", "{{ownRepos}} originals"],
        ["stars", "READER ACCLAIM", "{{forks}} forks logged"],
        ["best_streak", "LONGEST RUN", "current: {{currentStreak}}"],
      ] as const).map(([metric, label, sub], i) => ({
        ...base(`ed-st-${i}`, `Column: ${label}`, 32 + i * 202, 266, 190, 88, {
          borderRadius: 0,
          borderColor: "#d6d0c4",
          borderWidth: 1,
          fill: solidFill("#fffdf8"),
        }),
        type: "stat_card" as const,
        metric,
        label,
        sublabel: sub,
        accentColor: i === 0 ? red : ink,
        valueColor: ink,
        labelColor: muted,
        fontFamily: MONO,
        valueSize: 28,
      })),
      makeText("ed-sec", "Section Header", "SELECTED STORIES & FEATURED REPOSITORIES", 32, 376, 520, 22, { font: SERIF, size: 15, weight: 700, color: ink, tracking: 0.4 }),
      { ...base("ed-sec-line", "Section Accent", 32, 402, 120, 3, { fill: solidFill(red), borderRadius: 0 }), type: "shape", shapeKind: "rect" },
      ...[0, 1, 2, 3].map((idx) => ({
        ...base(`ed-repo-${idx}`, `Story Card #${idx + 1}`, 32 + (idx % 2) * 408, 418 + Math.floor(idx / 2) * 144, 388, 128, {
          borderRadius: 0,
          borderColor: ink,
          borderWidth: 1.2,
          fill: solidFill("#fffdf8"),
        }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx === 0 ? red : ink,
        titleColor: ink,
        descColor: muted,
        metaColor: "#71717a",
        showSprite: false,
        fontFamily: MONO,
      })),
      { ...base("ed-lang", "Language Breakdown", 32, 718, 796, 68, { borderRadius: 0, borderColor: ink, borderWidth: 1, fill: solidFill("#fffdf8") }), type: "lang_bar", title: "TECH INDEX · BY REPOSITORY", barHeight: 10, showLegend: true, labelColor: ink, fontFamily: MONO },
      makeText("ed-foot", "Colophon", "PRINTED FROM GITSKIN STUDIO  ·  {{handle}}  ·  ALL EDITIONS LIVE", 32, 795, 796, 18, { font: MONO, size: 9, weight: 700, color: muted, align: "center", tracking: 1 }),
    ],
  };
}

function buildBoardingPass(): SceneDocument {
  const amber = "#f59e0b";
  const navy = "#0f172a";
  const card = "#ffffff";
  const ink = "#0f172a";
  const muted = "#64748b";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 700,
      background: gradientFill("#0f172a", "#1e293b", 135),
      borderRadius: 20,
      borderColor: "#334155",
      borderWidth: 1.5,
      showGrid: true,
      gridColor: "#f59e0b",
      gridSize: 32,
      gridOpacity: 0.06,
      showScanlines: false,
      scanlineOpacity: 0.02,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Main ticket white body
      { ...base("bp-body", "Ticket Body", 28, 30, 804, 340, { borderRadius: 18, fill: solidFill(card), borderColor: "#cbd5e1", borderWidth: 1 }), type: "shape", shapeKind: "rect" },
      // Amber airline header strip
      { ...base("bp-hdr", "Airline Header Strip", 28, 30, 804, 58, { borderRadius: 16, fill: gradientFill("#f59e0b", "#ea580c", 90) }), type: "shape", shapeKind: "rect" },
      makeText("bp-airline", "Carrier Title", "✈  GITHUB AIRWAYS  ·  FIRST CLASS", 50, 46, 400, 26, { font: MONO, size: 13, weight: 800, color: navy, tracking: 0.8 }),
      makeText("bp-gate", "Flight Code", "FLIGHT DEV-2027  ·  BOARDING", 560, 46, 250, 26, { font: MONO, size: 11, weight: 800, color: navy, align: "right", tracking: 0.5, anim: { preset: "pulse", duration: 2.2, delay: 0, easing: "ease-in-out", alternate: true } }),
      // Route codes
      makeText("bp-from", "Origin Code", "DEV", 54, 110, 140, 56, { font: IMPACT, size: 46, weight: 900, color: ink }),
      makeText("bp-arrow", "Flight Path", "──────── ✈ ────────", 184, 128, 220, 24, { font: MONO, size: 12, weight: 700, color: amber, align: "center" }),
      makeText("bp-to", "Destination Code", "PROD", 408, 110, 180, 56, { font: IMPACT, size: 46, weight: 900, color: ink }),
      makeText("bp-sub1", "Origin Sub", "LOCALHOST · IDEA", 54, 166, 150, 18, { font: MONO, size: 9.5, weight: 700, color: muted }),
      makeText("bp-sub2", "Dest Sub", "MAIN BRANCH · LIVE", 408, 166, 160, 18, { font: MONO, size: 9.5, weight: 700, color: muted }),
      // Dashed tear-off divider
      { ...base("bp-tear", "Tear-off Perforation", 594, 96, 2, 264, { fill: solidFill("#cbd5e1"), borderColor: "#94a3b8", borderWidth: 2, borderDashed: true }), type: "shape", shapeKind: "rect" },
      // Passenger info
      makeText("bp-plbl", "Passenger Label", "PASSENGER", 54, 206, 140, 16, { font: MONO, size: 9, weight: 700, color: muted, tracking: 1 }),
      makeText("bp-pname", "Passenger Name", "{{displayName}}", 54, 222, 320, 32, { font: SANS, size: 22, weight: 800, color: ink }),
      makeText("bp-handle", "Passenger Handle", "{{handle}}  ·  PRIMARY: {{topLang}}", 54, 256, 360, 20, { font: MONO, size: 11, weight: 700, color: "#ea580c" }),
      // Boarding stats strip
      makeText("bp-s1", "Metric 1", "COMMITS\n{{contributions}}", 54, 294, 140, 50, { font: MONO, size: 13, weight: 800, color: ink, lh: 1.35 }),
      makeText("bp-s2", "Metric 2", "REPOS\n{{repos}}", 206, 294, 120, 50, { font: MONO, size: 13, weight: 800, color: ink, lh: 1.35 }),
      makeText("bp-s3", "Metric 3", "STREAK\n{{bestStreak}}", 336, 294, 120, 50, { font: MONO, size: 13, weight: 800, color: ink, lh: 1.35 }),
      makeText("bp-s4", "Metric 4", "STARS\n{{stars}}", 460, 294, 110, 50, { font: MONO, size: 13, weight: 800, color: ink, lh: 1.35 }),
      // Right stub: Avatar + Barcode
      { ...base("bp-av", "Passport Photo", 648, 108, 130, 130, { borderRadius: 12, borderColor: amber, borderWidth: 3, fill: solidFill("#e2e8f0") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Passenger Photo", showReticles: false },
      makeText("bp-seat", "Seat Tag", "SEAT 01A · PRIORITY", 622, 248, 184, 20, { font: MONO, size: 10, weight: 800, color: ink, align: "center" }),
      // Crisp barcode bars
      ...Array.from({ length: 18 }, (_, i) => ({
        ...base(`bp-bar-${i}`, `Barcode ${i}`, 624 + i * 10, 278, i % 3 === 0 ? 5 : i % 2 === 0 ? 3 : 2, 46, { borderRadius: 0, fill: solidFill(ink) }),
        type: "shape" as const,
        shapeKind: "rect" as const,
      })),
      makeText("bp-code", "Serial Code", "GS-2027-BUILD-SHIP", 622, 330, 184, 18, { font: MONO, size: 9, weight: 700, color: muted, align: "center", tracking: 1.5 }),
      // Ticket notches
      { ...base("bp-notch-t", "Notch Top", 580, 16, 28, 28, { fill: solidFill("#0f172a"), borderRadius: 99 }), type: "shape", shapeKind: "circle" },
      { ...base("bp-notch-b", "Notch Bottom", 580, 356, 28, 28, { fill: solidFill("#1e293b"), borderRadius: 99 }), type: "shape", shapeKind: "circle" },
      // Bottom 2 Featured Destinations (Repo Cards!)
      makeText("bp-dest-lbl", "Destinations Heading", "✈  NEXT STOPS  //  FEATURED REPOSITORIES", 28, 396, 460, 22, { font: MONO, size: 11, weight: 700, color: amber, tracking: 0.6 }),
      ...[0, 1].map((idx) => ({
        ...base(`bp-repo-${idx}`, `Stop #${idx + 1}`, 28 + idx * 410, 426, 394, 134, {
          borderRadius: 14,
          borderColor: "#334155",
          borderWidth: 1.2,
          fill: solidFill("#111c2d"),
        }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: idx === 0 ? amber : "#38bdf8",
        titleColor: "#f8fafc",
        descColor: "#94a3b8",
        metaColor: "#64748b",
        showSprite: true,
        fontFamily: MONO,
      })),
      { ...base("bp-lang", "Fuel Mix", 28, 578, 804, 72, { borderRadius: 14, borderColor: "#334155", borderWidth: 1.2, fill: solidFill("#111c2d") }), type: "lang_bar", title: "LANGUAGE MIX  //  ACTIVE CARGO", barHeight: 11, showLegend: true, labelColor: "#cbd5e1", fontFamily: MONO },
      makeText("bp-foot", "Boarding Footer", "THANK YOU FOR FLYING WITH {{handle}}  ·  GITSKIN STUDIO", 28, 666, 804, 20, { font: MONO, size: 9.5, weight: 700, color: "#64748b", align: "center", tracking: 1 }),
    ],
  };
}

function buildIndustrialSynth(): SceneDocument {
  const plate = "#1c1f24";
  const oled = "#090e0c";
  const orange = "#ff5b2e";
  const green = "#34d399";
  const cyan = "#38bdf8";
  const yellow = "#fbbf24";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 760,
      background: gradientFill("#23272e", "#171a1f", 145),
      borderRadius: 22,
      borderColor: "#3f4652",
      borderWidth: 2,
      showGrid: false,
      gridColor: "#ffffff",
      gridSize: 28,
      gridOpacity: 0.04,
      showScanlines: true,
      scanlineOpacity: 0.025,
      globalAnimationSpeed: 1,
    },
    nodes: [
      // Chassis corner screws
      ...[
        [24, 24],
        [820, 24],
        [24, 720],
        [820, 720],
      ].map(([x, y], i) => ({
        ...base(`sy-screw-${i}`, `Screw ${i + 1}`, x ?? 0, y ?? 0, 16, 16, { borderRadius: 99, fill: solidFill("#353b45"), borderColor: "#0e1014", borderWidth: 1.5 }),
        type: "shape" as const,
        shapeKind: "circle" as const,
      })),
      makeText("sy-model", "Model Silkscreen", "GS-01  //  FIELD DEVELOPER SYNTH", 56, 26, 400, 20, { font: MONO, size: 11, weight: 800, color: "#d1d5db", tracking: 1.5 }),
      makeText("sy-pwr", "Power LED", "● REC · ON AIR", 666, 24, 134, 22, { font: MONO, size: 9.5, weight: 800, color: orange, fill: solidFill("#111317"), border: orange, bw: 1, radius: 99, align: "center", anim: { preset: "blink", duration: 1.6, delay: 0, easing: "steps(2, start)", alternate: true } }),
      // Main Recessed OLED Screen
      { ...base("sy-oled", "OLED Display Bezel", 44, 62, 540, 232, { borderRadius: 16, fill: solidFill(oled), borderColor: "#0a0c0e", borderWidth: 4, shadowGlow: 18, glowColor: green }), type: "shape", shapeKind: "rect" },
      { ...base("sy-av", "OLED Portrait", 66, 86, 128, 128, { borderRadius: 10, borderColor: green, borderWidth: 1.5, fill: solidFill("#101a16") }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Artist Avatar", showReticles: true },
      makeText("sy-name", "OLED Artist Name", "{{displayName}}", 214, 88, 350, 44, { font: SANS, size: 30, weight: 800, color: green, grad: { c1: green, c2: cyan } }),
      { ...base("sy-type", "OLED Signal Readout", 214, 136, 350, 26), type: "typing_text", prefix: "MOD> ", roles: ["Backend Audio/API", "Full-Stack Synth", "IoT ESP8266", "AI / RAG Engine"], fontFamily: MONO, fontSize: 12.5, fontWeight: 700, textColor: yellow, cursorColor: orange, cycleSeconds: 3.2 },
      makeText("sy-meta", "OLED Telemetry", "BPM {{contributions}}  ·  CH {{repos}}  ·  PEAK {{stars}}★\nSTREAK {{bestStreak}}  ·  MAIN {{topLang}}", 214, 174, 344, 46, { font: MONO, size: 11, weight: 600, color: "#9ce6c7", lh: 1.55 }),
      makeText("sy-oled-bar", "OLED Status", "OUT: MAIN   48kHz / 24-BIT   SYNC: GITHUB", 66, 256, 496, 18, { font: MONO, size: 9.5, weight: 700, color: "#4d7c69", tracking: 0.7 }),
      // 4 Iconic Colored Rotary Encoder Knobs!
      ...[
        ["sy-k1", "Knob: Orange", 618, 66, orange, "GAIN"],
        ["sy-k2", "Knob: Amber", 726, 66, yellow, "TONE"],
        ["sy-k3", "Knob: Cyan", 618, 178, cyan, "SYNC"],
        ["sy-k4", "Knob: Green", 726, 178, green, "FLOW"],
      ].map(([id, name, x, y, col]) => ({
        ...base(String(id), String(name), Number(x), Number(y), 84, 84, {
          borderRadius: 99,
          fill: gradientFill("#2b303a", "#14161a", 135),
          borderColor: String(col),
          borderWidth: 3.5,
          shadowGlow: 28,
          glowColor: String(col),
          animation: { preset: "spin" as const, duration: 10, delay: 0, easing: "linear" as const, alternate: false },
        }),
        type: "shape" as const,
        shapeKind: "circle" as const,
      })),
      // Knob labels
      makeText("sy-kl1", "Lbl Gain", "COMMITS {{contributions}}", 610, 152, 100, 16, { font: MONO, size: 8.5, weight: 700, color: orange, align: "center" }),
      makeText("sy-kl2", "Lbl Tone", "REPOS {{repos}}", 718, 152, 100, 16, { font: MONO, size: 8.5, weight: 700, color: yellow, align: "center" }),
      makeText("sy-kl3", "Lbl Sync", "STREAK {{bestStreak}}", 610, 264, 100, 16, { font: MONO, size: 8.5, weight: 700, color: cyan, align: "center" }),
      makeText("sy-kl4", "Lbl Flow", "STARS {{stars}}", 718, 264, 100, 16, { font: MONO, size: 8.5, weight: 700, color: green, align: "center" }),
      // Signal Trace Bus
      { ...base("sy-bus", "Patch Cable Trace", 44, 314, 772, 24), type: "divider", strokeColor: orange, secondaryColor: cyan, strokeWidth: 2, packetSpeed: 2.8, showPackets: true, variant: "pcb" },
      // Equalizer-style Snake Grid!
      { ...base("sy-seq", "52-Week Sequencer", 44, 354, 772, 198, { borderRadius: 14, borderColor: "#333945", borderWidth: 2, fill: solidFill(oled) }), type: "snake", title: "STEP.SEQUENCER  //  LIVE COMMIT PATTERN", snakeColor: orange, accentSecondary: yellow, accentTertiary: green, emptyCellColor: "#181d1c", labelColor: "#9ca3af", sweepSeconds: 18, fontFamily: MONO },
      // Language Fader Bank
      { ...base("sy-fader", "Language Fader Bank", 44, 570, 772, 72, { borderRadius: 12, borderColor: "#333945", borderWidth: 1.5, fill: solidFill(plate) }), type: "lang_bar", title: "MIXER  //  LANGUAGE CHANNELS", barHeight: 12, showLegend: true, labelColor: "#e5e7eb", fontFamily: MONO },
      // Patch Keys (Tech logos!)
      ...[
        ["sy-b1", "python", "Python", 44, green],
        ["sy-b2", "nodejs", "Node.js", 174, yellow],
        ["sy-b3", "typescript", "TypeScript", 304, cyan],
        ["sy-b4", "esp8266", "ESP8266", 434, orange],
        ["sy-b5", "docker", "Docker", 564, cyan],
        ["sy-b6", "ai", "AI / LLM", 694, "#c084fc"],
      ].map(([id, techId, label, x, col]) => ({
        ...base(String(id), `Key: ${label}`, Number(x), 660, 120, 40, { borderRadius: 10, borderColor: String(col), borderWidth: 1.4, fill: solidFill("#12151a") }),
        type: "tech_badge" as const,
        techId: String(techId),
        label: String(label),
        displayMode: "both" as const,
        iconColor: String(col),
        iconSize: 16,
        fontFamily: MONO,
        fontSize: 11,
        textColor: "#f3f4f6",
        gap: 7,
      })),
    ],
  };
}

function buildPixelRpgHud(): SceneDocument {
  const bg = "#140f24";
  const panel = "#1f1738";
  const gold = "#facc15";
  const pink = "#f472b6";
  const cyan = "#22d3ee";
  const green = "#4ade80";
  return {
    version: 2,
    canvas: {
      width: 860,
      height: 890,
      background: gradientFill("#140f24", "#1d1136", 145, "#0d172a"),
      borderRadius: 14,
      borderColor: gold,
      borderWidth: 3,
      showGrid: true,
      gridColor: "#8b5cf6",
      gridSize: 24,
      gridOpacity: 0.1,
      showScanlines: true,
      scanlineOpacity: 0.04,
      globalAnimationSpeed: 1,
    },
    nodes: [
      makeText("rpg-banner", "Arcade Header", "★  CHARACTER SHEET  ·  LVL 27 DEVELOPER  ★", 36, 26, 788, 28, { font: MONO, size: 13, weight: 800, color: gold, align: "center", tracking: 1.2, anim: { preset: "glow", duration: 2.4, delay: 0, easing: "ease-in-out", alternate: true } }),
      // Outer character card
      { ...base("rpg-card", "Status Window", 34, 66, 792, 224, { borderRadius: 10, fill: solidFill(panel), borderColor: cyan, borderWidth: 2 }), type: "shape", shapeKind: "rect" },
      // Portrait frame
      { ...base("rpg-av", "Hero Portrait", 58, 92, 168, 168, { borderRadius: 8, borderColor: gold, borderWidth: 3, fill: solidFill(bg), shadowGlow: 30, glowColor: gold }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "Hero", showReticles: false },
      makeText("rpg-name", "Player Name", "{{displayName}}", 252, 92, 420, 42, { font: IMPACT, size: 32, weight: 900, color: gold, grad: { c1: gold, c2: pink, c3: cyan } }),
      makeText("rpg-cls", "Player Class", "CLASS: FULL-STACK & AI MAGE  ·  GUILD: {{handle}}", 252, 136, 520, 22, { font: MONO, size: 11, weight: 700, color: cyan }),
      // HP / MP / XP Bars!
      makeText("rpg-hpl", "HP Label", "HP · COMMITS   {{contributions}}", 252, 174, 240, 18, { font: MONO, size: 10.5, weight: 800, color: green }),
      { ...base("rpg-hpbg", "HP Track", 498, 176, 290, 14, { borderRadius: 4, fill: solidFill(bg), borderColor: green, borderWidth: 1 }), type: "shape", shapeKind: "rect" },
      { ...base("rpg-hpbar", "HP Fill", 500, 178, 232, 10, { borderRadius: 3, fill: gradientFill("#22c55e", "#4ade80", 90), animation: { preset: "glow", duration: 2, delay: 0, easing: "ease-in-out", alternate: true } }), type: "shape", shapeKind: "rect" },
      makeText("rpg-mpl", "MP Label", "MP · REPOS     {{repos}}", 252, 206, 240, 18, { font: MONO, size: 10.5, weight: 800, color: cyan }),
      { ...base("rpg-mpbg", "MP Track", 498, 208, 290, 14, { borderRadius: 4, fill: solidFill(bg), borderColor: cyan, borderWidth: 1 }), type: "shape", shapeKind: "rect" },
      { ...base("rpg-mpbar", "MP Fill", 500, 210, 210, 10, { borderRadius: 3, fill: gradientFill("#06b6d4", "#38bdf8", 90) }), type: "shape", shapeKind: "rect" },
      makeText("rpg-xpl", "XP Label", "XP · STREAK    {{bestStreak}} / {{stars}}★", 252, 238, 240, 18, { font: MONO, size: 10.5, weight: 800, color: pink }),
      { ...base("rpg-xpbg", "XP Track", 498, 240, 290, 14, { borderRadius: 4, fill: solidFill(bg), borderColor: pink, borderWidth: 1 }), type: "shape", shapeKind: "rect" },
      { ...base("rpg-xpbar", "XP Fill", 500, 242, 176, 10, { borderRadius: 3, fill: gradientFill("#ec4899", "#facc15", 90) }), type: "shape", shapeKind: "rect" },
      // Active Quests (Repo Cards)
      makeText("rpg-ql", "Quest Header", "⚔  ACTIVE QUESTS  //  FEATURED BUILDS", 34, 314, 480, 24, { font: MONO, size: 12, weight: 800, color: pink, tracking: 0.7 }),
      ...[0, 1, 2, 3].map((idx) => ({
        ...base(`rpg-q-${idx}`, `Quest #${idx + 1}`, 34 + (idx % 2) * 404, 344 + Math.floor(idx / 2) * 142, 388, 128, {
          borderRadius: 10,
          borderColor: ([gold, cyan, pink, green][idx] ?? "#34d399"),
          borderWidth: 2,
          fill: solidFill(panel),
        }),
        type: "repo_card" as const,
        repoIndex: idx,
        accentColor: ([gold, cyan, pink, green][idx] ?? "#34d399"),
        titleColor: "#fefce8",
        descColor: "#cbd5e1",
        metaColor: "#94a3b8",
        showSprite: true,
        fontFamily: MONO,
      })),
      // Contribution World Map (3D City!)
      { ...base("rpg-city", "World Map Skyline", 34, 636, 792, 214, { borderRadius: 10, borderColor: "#8b5cf6", borderWidth: 2, fill: solidFill(panel) }), type: "city", title: "WORLD MAP  //  ACTIVITY TOWERS", accentPrimary: pink, accentSecondary: cyan, accentTertiary: gold, baseColor: "#241942", labelColor: "#e2e8f0", fontFamily: MONO },
      makeText("rpg-foot", "Press Start", "PRESS ENTER TO FORK  ·  {{handle}}  ·  GITSKIN ARCADE", 34, 860, 792, 20, { font: MONO, size: 9.5, weight: 800, color: gold, align: "center", tracking: 1, anim: { preset: "blink", duration: 1.4, delay: 0, easing: "steps(2, start)", alternate: true } }),
    ],
  };
}

// Each composition uses ordinary editable nodes, including live GitHub data.
function newCanvas(background: string, height: number, nodes: SceneNode[], border = background): SceneDocument {
  return { version: 2, canvas: { width: 860, height, background: solidFill(background), borderRadius: 0, borderColor: border, borderWidth: 1, showGrid: false, gridColor: border, gridSize: 24, gridOpacity: 0.12, showScanlines: false, scanlineOpacity: 0.02, globalAnimationSpeed: 1 }, nodes };
}

function tile(id: string, x: number, y: number, w: number, h: number, color: string, circle = false): SceneNode {
  return { ...base(id, id.replaceAll("-", " "), x, y, w, h, { fill: solidFill(color), borderRadius: 0 }), type: "shape", shapeKind: circle ? "circle" : "rect" };
}

function liveStat(id: string, metric: "contributions" | "public_repos" | "stars" | "best_streak", label: string, x: number, y: number, w: number, h: number, ink: string, accent: string, background: string): SceneNode {
  return { ...base(id, label, x, y, w, h, { fill: solidFill(background), borderRadius: 0 }), type: "stat_card", metric, label, sublabel: "LIVE GITHUB DATA", accentColor: accent, valueColor: ink, labelColor: ink, fontFamily: MONO, valueSize: 32 };
}

function project(id: string, index: number, x: number, y: number, w: number, h: number, ink: string, muted: string, accent: string, background: string): SceneNode {
  return { ...base(id, `Project ${index + 1}`, x, y, w, h, { fill: solidFill(background), borderRadius: 0, borderColor: accent, borderWidth: 1 }), type: "repo_card", repoIndex: index, accentColor: accent, titleColor: ink, descColor: muted, metaColor: muted, showSprite: false, fontFamily: MONO };
}

function skyline(id: string, x: number, y: number, w: number, h: number, title: string, primary: string, secondary: string, tertiary: string, background: string, label: string): SceneNode {
  return { ...base(id, "Contribution skyline", x, y, w, h, { fill: solidFill(background), borderRadius: 0 }), type: "city", title, accentPrimary: primary, accentSecondary: secondary, accentTertiary: tertiary, baseColor: background, labelColor: label, fontFamily: MONO };
}

function buildBauhausPoster(): SceneDocument {
  const paper = "#f2e8d5", ink = "#20201d", red = "#d63c27", blue = "#2547a0", yellow = "#edba37";
  return newCanvas(paper, 1060, [
    tile("bh-left-spine", 24, 24, 10, 1012, ink),
    makeText("bh-edition", "Edition", "FORM / FUNCTION / OPEN SOURCE", 54, 32, 720, 24, { size: 11, color: ink, tracking: 2 }),
    tile("bh-red-disc", 530, 92, 270, 270, red, true),
    tile("bh-blue-square", 648, 234, 154, 154, blue),
    tile("bh-yellow-bar", 484, 350, 170, 38, yellow),
    makeText("bh-title", "Poster title", "BUILD.\nSHARE.\nREPEAT.", 54, 94, 460, 244, { font: IMPACT, size: 70, weight: 900, color: ink, tracking: -2, lh: 1.08 }),
    makeText("bh-name", "Designer name", "{{displayName}}", 54, 370, 560, 46, { font: SANS, size: 32, weight: 800, color: ink }),
    makeText("bh-handle", "Handle", "{{handle}} / {{langs}}", 54, 424, 750, 26, { size: 12, color: blue }),
    tile("bh-rule", 54, 474, 748, 3, ink),
    liveStat("bh-output", "contributions", "01 / OUTPUT", 54, 496, 238, 100, ink, red, paper),
    liveStat("bh-works", "public_repos", "02 / WORKS", 308, 496, 238, 100, ink, blue, paper),
    liveStat("bh-stars", "stars", "03 / RECOGNITION", 562, 496, 240, 100, ink, red, yellow),
    skyline("bh-city", 54, 620, 748, 298, "A YEAR, BUILT DAY BY DAY", red, blue, yellow, "#e2d6be", ink),
    makeText("bh-footer", "Poster signature", "{{contributions}} CONTRIBUTIONS. ONE CONTINUOUS PRACTICE.", 54, 952, 748, 24, { size: 11, color: ink, tracking: 0.6 }),
    makeText("bh-number", "Edition number", "NO. 01 / {{username}}", 54, 998, 748, 18, { size: 10, color: blue }),
  ]);
}

function buildArchitectBlueprint(): SceneDocument {
  const paper = "#133d63", panel = "#17476e", ink = "#e4f4f6", cyan = "#79cfdd", muted = "#a0c6da";
  const nodes: SceneNode[] = [
    { ...base("bp-frame", "Drawing frame", 24, 24, 812, 986, { borderRadius: 0, borderColor: cyan, borderWidth: 1 }), type: "shape", shapeKind: "rect" },
    makeText("bp-sheet", "Drawing label", "OPEN SOURCE / ARCHITECTURAL RECORD", 46, 44, 710, 22, { size: 11, color: cyan, tracking: 1.5 }),
    makeText("bp-name", "Project architect", "{{displayName}}", 46, 94, 720, 54, { font: SANS, size: 38, color: ink, weight: 500 }),
    makeText("bp-meta", "Drawing metadata", "{{handle}}   ·   {{repos}} STRUCTURES   ·   {{langs}}", 46, 160, 748, 22, { size: 11, color: muted }),
    tile("bp-divider", 46, 208, 768, 1, cyan),
    skyline("bp-city", 46, 230, 768, 340, "FIG. 01 / CONTRIBUTION MASSING STUDY", cyan, "#a7b8e8", "#f1d38b", panel, ink),
    makeText("bp-scale", "Scale annotation", "N ↑     0 ───── 7 ───── 14 DAYS     /     ISOMETRIC PROJECTION", 46, 586, 760, 24, { size: 10, color: cyan }),
    project("bp-project-1", 0, 46, 638, 376, 144, ink, muted, cyan, paper),
    project("bp-project-2", 1, 438, 638, 376, 144, ink, muted, cyan, paper),
    tile("bp-title-rule", 24, 824, 812, 1, cyan),
    liveStat("bp-output", "contributions", "COMMIT COUNT", 46, 846, 246, 96, ink, cyan, paper),
    liveStat("bp-streak", "best_streak", "LONGEST RUN", 310, 846, 246, 96, ink, cyan, paper),
    makeText("bp-title-block", "Title block", "DRAWN BY {{username}}\nSHEET A–01\nLIVE / GITHUB", 588, 854, 220, 100, { size: 11, color: ink, lh: 1.8 }),
    makeText("bp-footer", "Drawing footer", "EVERY COMMIT IS A BUILDING BLOCK.", 46, 972, 700, 18, { size: 10, color: cyan }),
  ];
  const scene = newCanvas(paper, 1034, nodes, cyan);
  scene.canvas.showGrid = true;
  return scene;
}

function buildBotanicalJournal(): SceneDocument {
  const paper = "#f4f0e4", ink = "#274b37", muted = "#657565", sage = "#b8c8a4", rust = "#ad563c";
  const leaves: SceneNode[] = Array.from({ length: 6 }, (_, i) => ({ ...base(`bj-leaf-${i}`, `Botanical leaf ${i + 1}`, 670 + (i % 2) * 54, 100 + Math.floor(i / 2) * 72, 36, 78, { fill: solidFill(i % 2 ? sage : "#799467"), borderRadius: 99, rotation: i % 2 ? 38 : -38 }), type: "shape", shapeKind: "pill" }));
  return newCanvas(paper, 1020, [
    makeText("bj-label", "Journal label", "FIELD NOTES / THE OPEN-SOURCE GARDEN", 44, 36, 720, 22, { size: 10, color: muted, tracking: 1.8 }),
    tile("bj-stem", 722, 102, 2, 270, ink), ...leaves,
    makeText("bj-heading", "Journal heading", "A practice\nof growing.", 44, 94, 600, 160, { font: SERIF, size: 56, weight: 400, color: ink, lh: 1.15 }),
    makeText("bj-name", "Author name", "{{displayName}}", 44, 288, 600, 42, { font: SERIF, size: 30, weight: 400, color: ink }),
    makeText("bj-bio", "Field note", "{{bio}}", 44, 346, 570, 60, { font: SERIF, size: 16, weight: 400, color: muted, lh: 1.5 }),
    tile("bj-rule", 44, 424, 772, 1, sage),
    liveStat("bj-seeds", "public_repos", "SEEDS / REPOSITORIES", 44, 446, 248, 100, ink, rust, "#e8e8d7"),
    liveStat("bj-growth", "contributions", "GROWTH / COMMITS", 306, 446, 248, 100, ink, ink, "#e3e9dc"),
    liveStat("bj-season", "best_streak", "SEASON / BEST STREAK", 568, 446, 248, 100, ink, rust, "#eee1cc"),
    skyline("bj-city", 44, 568, 772, 290, "THE GARDEN / A YEAR OF DAILY GROWTH", "#527d4d", "#91ab70", rust, "#dce3cf", ink),
    { ...base("bj-languages", "Language species", 44, 878, 772, 68, { fill: solidFill(paper), borderRadius: 0 }), type: "lang_bar", title: "SPECIES INDEX / LANGUAGES", barHeight: 8, showLegend: true, labelColor: ink, fontFamily: MONO },
    makeText("bj-signature", "Journal signature", "{{handle}}  ·  CULTIVATED IN THE OPEN", 44, 980, 772, 20, { size: 10, color: muted, tracking: 1 }),
  ]);
}

function buildOrbitalMission(): SceneDocument {
  const paper = "#0b1424", panel = "#142238", ink = "#e9f0f5", muted = "#9aacbf", orange = "#f9a65a", cyan = "#71ced5";
  const rings: SceneNode[] = [0, 1, 2].map(i => ({ ...base(`om-orbit-${i}`, `Orbit ring ${i + 1}`, 514 - i * 22, 82 - i * 22, 230 + i * 44, 230 + i * 44, { borderRadius: 99, borderColor: i === 1 ? cyan : "#34485e", borderWidth: 1, rotation: 0 }), type: "shape", shapeKind: "circle" }));
  return newCanvas(paper, 1010, [
    makeText("om-id", "Mission identifier", "MISSION CONTROL / OPEN SOURCE EXPLORATION", 38, 32, 760, 22, { size: 10, color: cyan, tracking: 1.4 }),
    ...rings, tile("om-planet", 588, 156, 82, 82, orange, true), tile("om-satellite", 702, 97, 16, 16, cyan, true),
    makeText("om-title", "Mission heading", "NEXT\nFRONTIER.", 38, 98, 470, 156, { font: SANS, size: 58, weight: 800, color: ink, tracking: -1.5, lh: 1.15 }),
    makeText("om-name", "Crew name", "{{displayName}}", 38, 290, 750, 42, { font: SANS, size: 28, color: orange }),
    makeText("om-handle", "Crew callsign", "CALLSIGN: {{handle}} / {{langs}}", 38, 344, 770, 22, { size: 11, color: muted }),
    tile("om-rule", 38, 394, 784, 1, "#34485e"),
    liveStat("om-burn", "contributions", "TELEMETRY / COMMITS", 38, 416, 248, 100, ink, orange, panel),
    liveStat("om-fleet", "public_repos", "FLEET / REPOSITORIES", 306, 416, 248, 100, ink, cyan, panel),
    liveStat("om-stars", "stars", "SIGNAL / STARS", 574, 416, 248, 100, ink, orange, panel),
    skyline("om-city", 38, 538, 784, 282, "SURFACE SCAN / DAILY CONTRIBUTION COLONY", orange, cyan, "#96a4d9", panel, ink),
    project("om-project-1", 0, 38, 840, 384, 120, ink, muted, "#34485e", panel),
    project("om-project-2", 1, 438, 840, 384, 120, ink, muted, "#34485e", panel),
    makeText("om-footer", "Mission footer", "{{username}} / MISSION IN PROGRESS / KEEP EXPLORING", 38, 982, 784, 18, { size: 9, color: cyan, tracking: 1 }),
  ]);
}

function buildSwissPortfolio(): SceneDocument {
  const paper = "#f7f7f2", ink = "#191e21", muted = "#5f686d", blue = "#215bd9";
  return newCanvas(paper, 1050, [
    tile("sw-spine", 0, 0, 18, 1050, blue),
    makeText("sw-label", "Portfolio label", "INDEPENDENT DEVELOPER / SELECTED WORK", 50, 32, 746, 22, { font: SANS, size: 11, color: ink, tracking: 1.2 }),
    makeText("sw-number", "Section number", "01", 636, 80, 168, 140, { font: SANS, size: 112, weight: 800, color: blue, align: "right", tracking: -5 }),
    makeText("sw-name", "Portfolio name", "{{displayName}}", 50, 100, 570, 140, { font: SANS, size: 50, weight: 700, color: ink, tracking: -2, lh: 1.12 }),
    makeText("sw-bio", "Portfolio introduction", "{{bio}}", 50, 250, 600, 60, { font: SANS, size: 17, weight: 400, color: muted, lh: 1.4 }),
    makeText("sw-handle", "Profile address", "{{handle}}  /  {{langs}}", 50, 326, 748, 22, { size: 11, color: blue }),
    tile("sw-rule-1", 50, 374, 754, 2, ink),
    makeText("sw-project-label", "Work section", "02 / SELECTED REPOSITORIES", 50, 396, 754, 24, { font: SANS, size: 13, color: ink }),
    project("sw-project-1", 0, 50, 444, 370, 142, ink, muted, "#ced2d1", paper),
    project("sw-project-2", 1, 434, 444, 370, 142, ink, muted, "#ced2d1", paper),
    liveStat("sw-commits", "contributions", "COMMITS", 50, 610, 238, 100, ink, blue, paper),
    liveStat("sw-repos", "public_repos", "REPOSITORIES", 308, 610, 238, 100, ink, blue, paper),
    liveStat("sw-streak", "best_streak", "BEST STREAK", 566, 610, 238, 100, ink, blue, paper),
    skyline("sw-city", 50, 728, 754, 258, "03 / CONSISTENCY IN THREE DIMENSIONS", blue, "#7ba4cd", "#203f71", "#e4e8e9", ink),
    makeText("sw-footer", "Portfolio footer", "{{username}} / OPEN FOR COLLABORATION", 50, 1014, 754, 20, { size: 10, color: muted, tracking: 1 }),
  ]);
}

export function buildAtomicPreset(presetKey: PresetKey): SceneDocument {
  if (presetKey === "dieter-braun") return buildDieterBraun();
  if (presetKey === "graphite-readme") return buildGraphiteReadme();
  if (presetKey === "morning-broadsheet") return buildMorningBroadsheet();
  if (presetKey === "yamanote-line") return buildYamanoteLine();
  if (presetKey === "contact-sheet-35") return buildContactSheet35();
  if (presetKey === "github-paper") return buildGithubPaper();
  if (presetKey === "bauhaus-poster") return buildBauhausPoster();
  if (presetKey === "architect-blueprint") return buildArchitectBlueprint();
  if (presetKey === "botanical-journal") return buildBotanicalJournal();
  if (presetKey === "orbital-mission") return buildOrbitalMission();
  if (presetKey === "swiss-portfolio") return buildSwissPortfolio();
  if (presetKey === "editorial-zine") return buildEditorialZine();
  if (presetKey === "boarding-pass") return buildBoardingPass();
  if (presetKey === "industrial-synth") return buildIndustrialSynth();
  if (presetKey === "pixel-rpg-hud") return buildPixelRpgHud();
  if (presetKey === "vintage-cassette") return buildVintageCassette();
  if (presetKey === "security-badge") return buildSecurityBadge();
  if (presetKey === "vinyl-sleeve") return buildVinylSleeve();
  if (presetKey === "polaroid-deck") return buildPolaroidDeck();
  if (presetKey === "metro-pass") return buildMetroPass();
  if (presetKey === "passport-visa") return buildTravelPassport();
  if (presetKey === "dev-receipt") return buildDevReceipt();
  if (presetKey === "vintage-postcard") return buildVintagePostcard();
  if (presetKey === "manga-issue") return buildComicCover();

  if (presetKey === "blank") {
    return {
      version: 2,
      canvas: {
        width: 860,
        height: 620,
        background: solidFill("#ffffff"),
        borderRadius: 0,
        borderColor: "#ffffff",
        borderWidth: 0,
        showGrid: false,
        gridColor: "#d8d4cc",
        gridSize: 28,
        gridOpacity: 0.14,
        showScanlines: false,
        scanlineOpacity: 0.03,
        globalAnimationSpeed: 1,
      },
      nodes: [],
    };
  }

  const p =
    presetKey === "aurora-studio"
      ? { bg1: "#111633", bg2: "#0a1622", bg3: "#0c131d", card: "#10172b", border: "#28355c", accent1: "#22d3ee", accent2: "#818cf8", accent3: "#c084fc", text: "#f1f5f9", muted: "#94a3b8", bar: "#0c1222", scan: false, headFont: SANS }
      : presetKey === "pcb-hardware"
        ? { bg1: "#0c1d13", bg2: "#09150e", bg3: "#0a110d", card: "#0d1a12", border: "#244d33", accent1: "#fbbf24", accent2: "#34d399", accent3: "#f97316", text: "#ecfdf5", muted: "#9ec4ab", bar: "#08140d", scan: true, headFont: MONO }
        : { bg1: "#0c1d19", bg2: "#071214", bg3: "#090f16", card: "#0b1516", border: "#1b3a34", accent1: "#34d399", accent2: "#38bdf8", accent3: "#818cf8", text: "#e6edf3", muted: "#9fb1ad", bar: "#081213", scan: true, headFont: SANS };

  const nodes: SceneNode[] = [
    { ...base("hero-panel", "Hero Container Card", 16, 16, 828, 304, { borderRadius: 14, borderColor: p.border, borderWidth: 1.2, fill: gradientFill(p.card, p.bg3, 145) }), type: "shape", shapeKind: "rect" },
    { ...base("win-bar", "Window Header Bar", 17, 17, 826, 36, { borderRadius: 12, fill: solidFill(p.bar) }), type: "shape", shapeKind: "rect" },
    { ...base("dot-r", "Dot Red", 34, 30, 10, 10, { borderRadius: 99, fill: solidFill("#ff5f56") }), type: "shape", shapeKind: "circle" },
    { ...base("dot-y", "Dot Yellow", 50, 30, 10, 10, { borderRadius: 99, fill: solidFill("#ffbd2e") }), type: "shape", shapeKind: "circle" },
    { ...base("dot-g", "Dot Green", 66, 30, 10, 10, { borderRadius: 99, fill: solidFill("#27c93f") }), type: "shape", shapeKind: "circle" },
    makeText("win-title", "Terminal Title", "{{username}}@github: ~/profile — zsh", 220, 23, 420, 24, { font: MONO, size: 11.5, weight: 500, color: p.muted, align: "center" }),
    makeText("status-pill", "Status Badge", "● ONLINE · BUILD", 698, 25, 130, 20, { font: MONO, size: 9, weight: 700, color: p.accent1, fill: solidFill(p.card), border: p.accent1, bw: 1, radius: 99, align: "center", anim: { preset: "pulse", duration: 2.2, delay: 0, easing: "ease-in-out", alternate: true } }),
    { ...base("orb-1", "Ambient Glow Orb", 740, 72, 64, 64, { opacity: 0.22, fill: gradientFill(p.accent1, p.accent2, 135), shadowGlow: 60, glowColor: p.accent1, animation: { preset: "float", duration: 5.2, delay: 0, easing: "ease-in-out", alternate: true } }), type: "shape", shapeKind: "circle" },
    { ...base("hero-avatar", "Profile Photo / Avatar", 52, 74, 150, 150, { borderRadius: presetKey === "aurora-studio" ? 75 : 12, borderColor: p.accent1, borderWidth: 1.5, fill: solidFill(p.bar), shadowGlow: 20, glowColor: p.accent1 }), type: "image", sourceMode: "github_avatar", customDataUri: null, objectFit: "cover", altText: "GitHub Avatar", showReticles: presetKey !== "aurora-studio" },
    makeText("hero-handle", "Handle Label", "$ whoami · {{handle}}", 42, 236, 170, 24, { font: MONO, size: 10.5, weight: 700, color: p.accent1, align: "center" }),
    makeText("hero-role-pill", "Identity Pill", "CSE · FULL-STACK", 54, 266, 146, 26, { font: MONO, size: 9.5, weight: 700, color: p.muted, fill: solidFill(p.bar), border: p.border, bw: 1, radius: 99, align: "center" }),
    makeText("hero-name", "Display Name Heading", "{{displayName}}", 248, 72, 480, 48, { font: p.headFont, size: 34, weight: 800, tracking: -0.5, color: p.text, grad: { c1: p.text, c2: p.accent1, c3: p.accent2 } }),
    { ...base("hero-typing", "Typing Role Loop", 248, 122, 460, 28), type: "typing_text", prefix: "> ", roles: ["Backend Engineer", "Full-Stack Developer", "IoT & Hardware Builder", "AI / RAG Explorer"], fontFamily: MONO, fontSize: 14, fontWeight: 700, textColor: p.accent1, cursorColor: p.accent2, cycleSeconds: 3.6 },
    { ...base("hero-rule", "Accent Rule Line", 248, 156, 560, 4, { fill: gradientFill(p.accent1, p.accent2, 90, p.accent3), borderRadius: 99 }), type: "shape", shapeKind: "pill" },
    makeText("hero-bio", "Developer Bio Text", "Building scalable systems from silicon to cloud.\nFocused on Backend APIs, Full-Stack Apps, ESP8266 IoT & Applied AI.", 248, 172, 560, 46, { font: MONO, size: 11.5, weight: 500, color: p.muted, lh: 1.48 }),
    ...[
      ["tb-py", "python", "Python", 248, "#38bdf8"],
      ["tb-node", "nodejs", "Node.js", 348, p.accent1],
      ["tb-ts", "typescript", "TypeScript", 452, "#60a5fa"],
      ["tb-iot", "esp8266", "ESP8266", 568, "#fbbf24"],
      ["tb-ai", "ai", "AI / RAG", 674, p.accent3],
    ].map(([id, techId, label, x, col]) => ({
      ...base(String(id), `Badge: ${label}`, Number(x), 236, label === "TypeScript" ? 108 : label === "ESP8266" ? 98 : 92, 30, { borderRadius: 8, borderColor: p.border, borderWidth: 1, fill: solidFill(p.bar) }),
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
    makeText("hero-meta", "Live Summary Line", "⚡ {{contributions}} contribs (1y)  ·  📦 {{repos}} repos  ·  🔥 {{bestStreak}} best streak", 248, 276, 560, 22, { font: MONO, size: 10.5, weight: 600, color: p.accent2 }),
    { ...base("div-1", "PCB Circuit Divider", 16, 336, 828, 26), type: "divider", strokeColor: p.accent1, secondaryColor: p.accent2, strokeWidth: 1.6, packetSpeed: 3.8, showPackets: true, variant: "pcb" },
    ...([
      ["contributions", "Contributions (1Y)", "{{activeDays}} active days", p.accent1],
      ["public_repos", "Public Repos", "{{ownRepos}} original builds", p.accent2],
      ["best_streak", "Best Streak", "current: {{currentStreak}}", p.accent3],
      ["stars", "Total Stars", "{{forks}} forks · {{followers}} followers", "#fbbf24"],
    ] as const).map(([metric, label, sublabel, ac], i) => ({
      ...base(`stat-${i + 1}`, `Stat: ${label}`, 16 + i * 210, 376, 198, 96, { borderRadius: 11, borderColor: p.border, borderWidth: 1, fill: solidFill(p.card) }),
      type: "stat_card" as const,
      metric,
      label,
      sublabel,
      accentColor: ac,
      valueColor: p.text,
      labelColor: p.muted,
      fontFamily: MONO,
      valueSize: 28,
    })),
    { ...base("lang-bar", "Language Distribution Bar", 16, 486, 828, 72, { borderRadius: 11, borderColor: p.border, borderWidth: 1, fill: solidFill(p.card) }), type: "lang_bar", title: "LANGUAGE DISTRIBUTION · LIVE REPOSITORIES", barHeight: 11, showLegend: true, labelColor: p.muted, fontFamily: MONO },
    makeText("proj-heading", "Projects Label", "> SELECTED_PROJECTS // LIVE METADATA", 16, 574, 420, 24, { font: MONO, size: 11, weight: 700, color: p.accent1, tracking: 0.7 }),
    ...[0, 1, 2, 3].map((idx) => ({
      ...base(`repo-${idx}`, `Repo Card #${idx + 1}`, 16 + (idx % 2) * 420, 604 + Math.floor(idx / 2) * 144, 408, 132, { borderRadius: 12, borderColor: p.border, borderWidth: 1, fill: solidFill(p.card) }),
      type: "repo_card" as const,
      repoIndex: idx,
      accentColor: ([p.accent1, p.accent2, p.accent3, "#fbbf24"][idx] ?? p.accent1),
      titleColor: p.text,
      descColor: p.muted,
      metaColor: p.muted,
      showSprite: true,
      fontFamily: MONO,
    })),
    { ...base("city-1", "3D Contribution City", 16, 908, 828, 300, { borderRadius: 12, borderColor: p.border, borderWidth: 1, fill: solidFill(p.card) }), type: "city", title: "CONTRIBUTION.CITY // 3D VOXEL SKYLINE", accentPrimary: p.accent1, accentSecondary: p.accent2, accentTertiary: p.accent3, baseColor: "#142124", labelColor: p.muted, fontFamily: MONO },
    { ...base("snake-1", "Contribution Snake", 16, 1222, 828, 198, { borderRadius: 12, borderColor: p.border, borderWidth: 1, fill: solidFill(p.card) }), type: "snake", title: "SNAKE.STREAM // LIVE COMMIT SWEEP", snakeColor: p.accent1, accentSecondary: p.accent2, accentTertiary: p.accent3, emptyCellColor: "#132224", labelColor: p.muted, sweepSeconds: 22, fontFamily: MONO },
    makeText("footer-text", "Footer Signature", "{{username}} · Designed in GitSkin Studio · 100% Free & Self-Owned", 16, 1438, 828, 30, { font: MONO, size: 10, weight: 600, color: p.muted, align: "center", tracking: 0.4 }),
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
