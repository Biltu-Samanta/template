import { useId } from "react";
import {
  COMPUTER_VARIANTS,
  CONTRIBUTION_GAMES,
  type DividerVariant,
  type LangBarVariant,
  type RepoCardVariant,
  type SceneNode,
  type StatCardVariant,
} from "@/types/scene";
import { getTechLogo, renderTechLogoSvg } from "@/lib/tech-logos";
import { formatLinkHost, getLinkPlatform, renderLinkIconMarkup } from "@/lib/social-links";

const DIVIDER_LABELS: Record<DividerVariant, string> = {
  pcb: "PCB Trace",
  straight: "Solid Line",
  dashed: "Dashed",
  bus_4: "4-Lane Bus",
  zigzag_pulse: "Zigzag Pulse",
  double_rail: "Double Rail",
  circuit_nodes: "IC Bridge",
  waveform: "ECG Wave",
  fiber_optic: "Fiber Optic",
  hex_link: "Hex Link",
};

const STAT_LABELS: Record<StatCardVariant, string> = {
  classic: "Classic",
  gauge: "KPI Gauge",
  sparkline: "Sparkline",
  hud: "HUD Frame",
  pill_badge: "KPI Ribbon",
  gradient_banner: "Banner",
  terminal_kv: "Terminal KV",
};

const LANG_LABELS: Record<LangBarVariant, string> = {
  bar: "Stacked Bar",
  donut: "Donut Ring",
  bars_list: "Ranked Bars",
  pills: "Lang Pills",
  vertical_cols: "Vertical Cols",
  radar: "Hex Radar",
};

const REPO_LABELS: Record<RepoCardVariant, string> = {
  classic: "Classic Card",
  terminal: "Terminal",
  blueprint: "Blueprint",
  minimal: "Minimal",
  spotlight: "Spotlight",
  split_stats: "Split KPI",
};

const BG = "#121316";
const PANEL = "#1a1c20";
const LINE = "#2c3038";
const EMERALD = "#22a06b";
const CYAN = "#3b82f6";
const VIOLET = "#6366f1";
const AMBER = "#d97706";
const ROSE = "#e11d48";
const MUTED = "#71717a";
const LIGHT = "#f4f4f5";

function previewFrame(body: string, uid: string): string {
  const emId = `sp-em-${uid}`;
  const orbId = `sp-orb-${uid}`;
  const resolved = body
    .replaceAll("url(#sp-em)", `url(#${emId})`)
    .replaceAll("url(#sp-orb)", `url(#${orbId})`);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block">` +
    `<defs>` +
    `<linearGradient id="${emId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${LIGHT}"/><stop offset="100%" stop-color="#a1a1aa"/></linearGradient>` +
    `<radialGradient id="${orbId}" cx="40%" cy="35%" r="65%"><stop offset="0%" stop-color="#f4f4f5"/><stop offset="48%" stop-color="${CYAN}" stop-opacity="0.58"/><stop offset="100%" stop-color="${BG}" stop-opacity="0"/></radialGradient>` +
    `</defs>` +
    `<rect width="160" height="90" rx="6" fill="${BG}"/>` +
    `<path d="M0 30H160M0 60H160M40 0V90M80 0V90M120 0V90" stroke="#1e2025" stroke-width="0.6"/>` +
    resolved +
    `</svg>`
  );
}

/**
 * Pure SVG mini-preview for every GitSkin Studio element, variant, scene, computer, and game.
 * Returns static trusted SVG markup (no untrusted user input interpolated).
 */
export function renderElementMiniSvg(kind: string, variant?: string, uid?: string): string {
  const key = variant && kind === "computer" ? `computer:${variant}` : variant || kind;
  const safeUid = (uid ?? key).replace(/[^a-zA-Z0-9_-]/g, "_");
  const frame = (body: string) => previewFrame(body, safeUid);

  switch (key) {
    case "heading":
      return frame(
        `<rect x="14" y="24" width="112" height="14" rx="4" fill="url(#sp-em)"/>` +
        `<rect x="14" y="45" width="76" height="8" rx="3" fill="${LIGHT}" fill-opacity="0.55"/>` +
        `<rect x="14" y="59" width="44" height="5" rx="2.5" fill="${EMERALD}" fill-opacity="0.45"/>`,
      );
    case "text":
      return frame(
        `<rect x="16" y="18" width="96" height="7" rx="2.5" fill="${LIGHT}" fill-opacity="0.88"/>` +
        `<rect x="16" y="32" width="126" height="5.5" rx="2" fill="${MUTED}" fill-opacity="0.85"/>` +
        `<rect x="16" y="43" width="108" height="5.5" rx="2" fill="${MUTED}" fill-opacity="0.72"/>` +
        `<rect x="16" y="56" width="54" height="14" rx="4" fill="${EMERALD}" fill-opacity="0.18" stroke="${EMERALD}" stroke-opacity="0.6" stroke-width="1"/>` +
        `<text x="43" y="66" text-anchor="middle" fill="${EMERALD}" font-family="monospace" font-size="7.5" font-weight="700">{{vars}}</text>`,
      );
    case "typing":
      return frame(
        `<rect x="12" y="24" width="136" height="42" rx="7" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<text x="22" y="49" fill="${EMERALD}" font-family="monospace" font-size="11" font-weight="700">&gt; dev_</text>` +
        `<rect x="66" y="39" width="4" height="13" rx="1" fill="${CYAN}"/>` +
        `<rect x="22" y="55" width="60" height="3" rx="1.5" fill="${MUTED}" fill-opacity="0.5"/>`,
      );
    case "image":
      return frame(
        `<rect x="34" y="13" width="92" height="64" rx="8" fill="${PANEL}" stroke="${EMERALD}" stroke-opacity="0.65" stroke-width="1.2"/>` +
        `<circle cx="60" cy="34" r="8" fill="${AMBER}"/>` +
        `<path d="M40 69L66 43L84 58L98 46L120 69Z" fill="url(#sp-em)" fill-opacity="0.75"/>` +
        `<path d="M30 23V11H42M118 11H130V23M30 67V79H42M118 79H130V67" fill="none" stroke="${CYAN}" stroke-width="1.4" stroke-linecap="round"/>`,
      );
    case "rect":
      return frame(
        `<rect x="20" y="16" width="120" height="58" rx="9" fill="${PANEL}" stroke="${EMERALD}" stroke-opacity="0.7" stroke-width="1.3"/>` +
        `<rect x="28" y="24" width="104" height="16" rx="4" fill="url(#sp-em)" fill-opacity="0.16"/>` +
        `<circle cx="35" cy="32" r="2.2" fill="${EMERALD}"/>` +
        `<circle cx="43" cy="32" r="2.2" fill="${CYAN}"/>` +
        `<rect x="28" y="48" width="62" height="5" rx="2.5" fill="${LIGHT}" fill-opacity="0.5"/>` +
        `<rect x="28" y="58" width="42" height="4" rx="2" fill="${MUTED}" fill-opacity="0.65"/>`,
      );
    case "circle":
      return frame(
        `<circle cx="80" cy="45" r="34" fill="url(#sp-orb)"/>` +
        `<circle cx="80" cy="45" r="18" fill="${EMERALD}" fill-opacity="0.24" stroke="${EMERALD}" stroke-opacity="0.75" stroke-width="1.2"/>` +
        `<circle cx="74" cy="39" r="5" fill="#ffffff" fill-opacity="0.45"/>`,
      );
    case "pill":
      return frame(
        `<rect x="24" y="27" width="112" height="36" rx="18" fill="${EMERALD}" fill-opacity="0.18" stroke="${EMERALD}" stroke-width="1.5"/>` +
        `<circle cx="43" cy="45" r="6" fill="${EMERALD}"/>` +
        `<rect x="57" y="41" width="58" height="8" rx="4" fill="${LIGHT}" fill-opacity="0.85"/>`,
      );
    case "link":
      return frame(
        `<rect x="16" y="25" width="128" height="40" rx="20" fill="${PANEL}" stroke="${CYAN}" stroke-opacity="0.8" stroke-width="1.4"/>` +
        `<circle cx="36" cy="45" r="10" fill="${CYAN}" fill-opacity="0.2" stroke="${CYAN}" stroke-width="1.2"/>` +
        `<ellipse cx="36" cy="45" rx="4.5" ry="9.5" fill="none" stroke="${CYAN}" stroke-width="1"/>` +
        `<line x1="27" y1="45" x2="45" y2="45" stroke="${CYAN}" stroke-width="1"/>` +
        `<rect x="54" y="39" width="58" height="6" rx="3" fill="${LIGHT}" fill-opacity="0.9"/>` +
        `<rect x="54" y="49" width="38" height="4" rx="2" fill="${MUTED}"/>` +
        `<path d="M124 41L130 45L124 49" fill="none" stroke="${CYAN}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      );

    // ── PCB & Divider variants ──
    case "divider":
    case "pcb":
      return frame(
        `<path d="M10 56H44L56 34H104L116 56H150" fill="none" stroke="${EMERALD}" stroke-width="2.2" stroke-linejoin="round"/>` +
        `<path d="M10 64H52L62 46H98L108 64H150" fill="none" stroke="${CYAN}" stroke-opacity="0.55" stroke-width="1.2"/>` +
        `<circle cx="44" cy="56" r="3.2" fill="${BG}" stroke="${EMERALD}" stroke-width="1.6"/>` +
        `<circle cx="116" cy="56" r="3.2" fill="${BG}" stroke="${EMERALD}" stroke-width="1.6"/>` +
        `<circle cx="80" cy="34" r="4" fill="${CYAN}"/>`,
      );
    case "straight":
      return frame(
        `<line x1="14" y1="45" x2="146" y2="45" stroke="${EMERALD}" stroke-width="2.6" stroke-linecap="round"/>` +
        `<circle cx="14" cy="45" r="3" fill="${CYAN}"/><circle cx="146" cy="45" r="3" fill="${CYAN}"/>`,
      );
    case "dashed":
      return frame(
        `<line x1="14" y1="45" x2="146" y2="45" stroke="${EMERALD}" stroke-width="2.4" stroke-dasharray="10 7" stroke-linecap="round"/>`,
      );
    case "double_rail":
      return frame(
        `<line x1="12" y1="36" x2="148" y2="36" stroke="${EMERALD}" stroke-width="2"/>` +
        `<line x1="12" y1="54" x2="148" y2="54" stroke="${CYAN}" stroke-width="2"/>` +
        `<circle cx="46" cy="36" r="3.2" fill="${AMBER}"/><circle cx="112" cy="54" r="3.2" fill="${EMERALD}"/>`,
      );
    case "divider_bus":
    case "bus_4":
      return frame(
        `<path d="M10 27H42L50 35H150" fill="none" stroke="${EMERALD}" stroke-width="1.6"/>` +
        `<path d="M10 39H150" fill="none" stroke="${CYAN}" stroke-width="1.6"/>` +
        `<path d="M10 51H110L118 59H150" fill="none" stroke="${VIOLET}" stroke-width="1.6"/>` +
        `<path d="M10 63H150" fill="none" stroke="${EMERALD}" stroke-opacity="0.7" stroke-width="1.6"/>` +
        `<circle cx="72" cy="35" r="2.8" fill="${LIGHT}"/><circle cx="96" cy="39" r="2.8" fill="${CYAN}"/>` +
        `<circle cx="52" cy="51" r="2.8" fill="${VIOLET}"/><circle cx="128" cy="63" r="2.8" fill="${EMERALD}"/>`,
      );
    case "divider_ic":
    case "circuit_nodes":
      return frame(
        `<path d="M8 38H56M8 52H56M104 38H152M104 52H152" stroke="${EMERALD}" stroke-width="1.6"/>` +
        `<path d="M68 18V27M80 18V27M92 18V27M68 63V72M80 63V72M92 63V72" stroke="${CYAN}" stroke-width="1.5"/>` +
        `<rect x="56" y="27" width="48" height="36" rx="4" fill="${PANEL}" stroke="${EMERALD}" stroke-width="1.6"/>` +
        `<circle cx="66" cy="37" r="2.8" fill="${EMERALD}"/>` +
        `<rect x="64" y="47" width="32" height="5" rx="2" fill="${CYAN}" fill-opacity="0.7"/>`,
      );
    case "divider_ecg":
    case "zigzag_pulse":
    case "waveform":
      return frame(
        `<path d="M8 46H42L50 46L57 22L66 68L75 30L82 54L90 46H118L125 32L133 56L140 46H152" fill="none" stroke="${EMERALD}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/>` +
        `<circle cx="57" cy="22" r="2.6" fill="${CYAN}"/>`,
      );
    case "fiber_optic":
      return frame(
        `<path d="M8 45C42 20 68 70 100 45C120 30 136 45 152 45" fill="none" stroke="${CYAN}" stroke-opacity="0.35" stroke-width="6"/>` +
        `<path d="M8 45C42 20 68 70 100 45C120 30 136 45 152 45" fill="none" stroke="${EMERALD}" stroke-width="1.8"/>` +
        `<circle cx="56" cy="40" r="3" fill="${LIGHT}"/><circle cx="106" cy="41" r="3" fill="${CYAN}"/>`,
      );
    case "divider_hex":
    case "hex_link":
      return frame(
        `<line x1="12" y1="45" x2="148" y2="45" stroke="${CYAN}" stroke-opacity="0.55" stroke-width="1.4"/>` +
        `<polygon points="40,32 51,38.5 51,51.5 40,58 29,51.5 29,38.5" fill="${PANEL}" stroke="${EMERALD}" stroke-width="1.6"/>` +
        `<polygon points="80,28 94,36 94,54 80,62 66,54 66,36" fill="${PANEL}" stroke="${CYAN}" stroke-width="1.8"/>` +
        `<polygon points="120,32 131,38.5 131,51.5 120,58 109,51.5 109,38.5" fill="${PANEL}" stroke="${VIOLET}" stroke-width="1.6"/>` +
        `<circle cx="80" cy="45" r="4" fill="${EMERALD}"/>`,
      );

    // ── Stat Card variants ──
    case "stat":
    case "classic":
      return frame(
        `<rect x="20" y="13" width="120" height="64" rx="9" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<rect x="20" y="13" width="120" height="4" rx="2" fill="url(#sp-em)"/>` +
        `<text x="32" y="34" fill="${MUTED}" font-family="monospace" font-size="8.5" font-weight="700">COMMITS</text>` +
        `<text x="32" y="61" fill="${LIGHT}" font-family="sans-serif" font-size="23" font-weight="800">1.4k</text>` +
        `<text x="98" y="60" fill="${EMERALD}" font-family="monospace" font-size="9">+18%</text>`,
      );
    case "stat_gauge":
    case "gauge":
      return frame(
        `<rect x="20" y="11" width="120" height="68" rx="9" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<path d="M52 60 A28 28 0 1 1 108 60" fill="none" stroke="#183236" stroke-width="7" stroke-linecap="round"/>` +
        `<path d="M52 60 A28 28 0 1 1 99 30" fill="none" stroke="url(#sp-em)" stroke-width="7" stroke-linecap="round"/>` +
        `<text x="80" y="55" text-anchor="middle" fill="${LIGHT}" font-family="sans-serif" font-size="14" font-weight="800">82%</text>` +
        `<text x="80" y="69" text-anchor="middle" fill="${MUTED}" font-family="monospace" font-size="7">STREAK</text>`,
      );
    case "stat_spark":
    case "sparkline":
      return frame(
        `<rect x="16" y="13" width="128" height="64" rx="9" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<text x="26" y="31" fill="${LIGHT}" font-family="sans-serif" font-size="15" font-weight="800">842</text>` +
        `<text x="26" y="42" fill="${EMERALD}" font-family="monospace" font-size="7">30D TREND</text>` +
        `<path d="M24 68L42 57L58 61L76 45L94 49L114 31L136 37L136 69L24 69Z" fill="${EMERALD}" fill-opacity="0.22"/>` +
        `<path d="M24 68L42 57L58 61L76 45L94 49L114 31L136 37" fill="none" stroke="${EMERALD}" stroke-width="2" stroke-linejoin="round"/>`,
      );
    case "stat_hud":
    case "hud":
      return frame(
        `<path d="M18 28V16H34M126 16H142V28M18 62V74H34M126 74H142V62" fill="none" stroke="${CYAN}" stroke-width="2.1"/>` +
        `<rect x="26" y="22" width="108" height="46" fill="${CYAN}" fill-opacity="0.06"/>` +
        `<text x="80" y="36" text-anchor="middle" fill="${CYAN}" font-family="monospace" font-size="7.5" letter-spacing="1.2">SYS.METRIC</text>` +
        `<text x="80" y="57" text-anchor="middle" fill="${LIGHT}" font-family="monospace" font-size="19" font-weight="800">2,048</text>`,
      );
    case "stat_pill":
    case "pill_badge":
      return frame(
        `<rect x="14" y="28" width="132" height="34" rx="17" fill="${PANEL}" stroke="${EMERALD}" stroke-opacity="0.7" stroke-width="1.3"/>` +
        `<rect x="14" y="28" width="66" height="34" rx="17" fill="${EMERALD}" fill-opacity="0.2"/>` +
        `<text x="47" y="49" text-anchor="middle" fill="${EMERALD}" font-family="monospace" font-size="9" font-weight="700">STARS</text>` +
        `<text x="111" y="50" text-anchor="middle" fill="${LIGHT}" font-family="sans-serif" font-size="13" font-weight="800">412</text>`,
      );
    case "gradient_banner":
      return frame(
        `<rect x="12" y="18" width="136" height="54" rx="9" fill="url(#sp-em)" fill-opacity="0.85"/>` +
        `<text x="24" y="44" fill="${BG}" font-family="sans-serif" font-size="19" font-weight="900">1,920</text>` +
        `<text x="24" y="58" fill="${BG}" font-family="monospace" font-size="8" font-weight="700">CONTRIBUTIONS</text>`,
      );
    case "terminal_kv":
      return frame(
        `<rect x="14" y="16" width="132" height="58" rx="7" fill="#050b0d" stroke="${LINE}" stroke-width="1.2"/>` +
        `<text x="24" y="34" fill="${EMERALD}" font-family="monospace" font-size="8.5">$ stat --repos</text>` +
        `<text x="24" y="50" fill="${CYAN}" font-family="monospace" font-size="11" font-weight="700">key: 48</text>` +
        `<rect x="24" y="58" width="76" height="4" rx="2" fill="${EMERALD}" fill-opacity="0.5"/>`,
      );

    // ── Language Chart variants ──
    case "lang_bar":
    case "bar":
      return frame(
        `<rect x="14" y="16" width="132" height="58" rx="8" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<text x="24" y="32" fill="${LIGHT}" font-family="monospace" font-size="8.5" font-weight="700">LANGUAGES</text>` +
        `<rect x="24" y="40" width="54" height="10" rx="3" fill="${CYAN}"/>` +
        `<rect x="80" y="40" width="30" height="10" rx="2" fill="${EMERALD}"/>` +
        `<rect x="112" y="40" width="16" height="10" rx="2" fill="${AMBER}"/>` +
        `<rect x="130" y="40" width="8" height="10" rx="2" fill="${VIOLET}"/>` +
        `<circle cx="28" cy="62" r="3" fill="${CYAN}"/><rect x="34" y="60" width="22" height="4" rx="2" fill="${MUTED}"/>` +
        `<circle cx="68" cy="62" r="3" fill="${EMERALD}"/><rect x="74" y="60" width="20" height="4" rx="2" fill="${MUTED}"/>` +
        `<circle cx="106" cy="62" r="3" fill="${AMBER}"/><rect x="112" y="60" width="18" height="4" rx="2" fill="${MUTED}"/>`,
      );
    case "lang_donut":
    case "donut":
      return frame(
        `<rect x="16" y="10" width="128" height="70" rx="8" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<circle cx="56" cy="45" r="22" fill="none" stroke="${CYAN}" stroke-width="9" stroke-dasharray="60 79" stroke-dashoffset="0"/>` +
        `<circle cx="56" cy="45" r="22" fill="none" stroke="${EMERALD}" stroke-width="9" stroke-dasharray="38 101" stroke-dashoffset="-60"/>` +
        `<circle cx="56" cy="45" r="22" fill="none" stroke="${AMBER}" stroke-width="9" stroke-dasharray="25 114" stroke-dashoffset="-98"/>` +
        `<circle cx="56" cy="45" r="22" fill="none" stroke="${VIOLET}" stroke-width="9" stroke-dasharray="16 123" stroke-dashoffset="-123"/>` +
        `<rect x="92" y="28" width="38" height="5" rx="2.5" fill="${CYAN}"/>` +
        `<rect x="92" y="42" width="30" height="5" rx="2.5" fill="${EMERALD}"/>` +
        `<rect x="92" y="56" width="24" height="5" rx="2.5" fill="${AMBER}"/>`,
      );
    case "lang_list":
    case "bars_list":
      return frame(
        `<rect x="14" y="12" width="132" height="66" rx="8" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<text x="22" y="29" fill="${CYAN}" font-family="monospace" font-size="7.5">TS</text><rect x="38" y="23" width="90" height="7" rx="3.5" fill="#162d31"/><rect x="38" y="23" width="74" height="7" rx="3.5" fill="${CYAN}"/>` +
        `<text x="22" y="47" fill="${EMERALD}" font-family="monospace" font-size="7.5">PY</text><rect x="38" y="41" width="90" height="7" rx="3.5" fill="#162d31"/><rect x="38" y="41" width="52" height="7" rx="3.5" fill="${EMERALD}"/>` +
        `<text x="22" y="65" fill="${AMBER}" font-family="monospace" font-size="7.5">RS</text><rect x="38" y="59" width="90" height="7" rx="3.5" fill="#162d31"/><rect x="38" y="59" width="32" height="7" rx="3.5" fill="${AMBER}"/>`,
      );
    case "lang_cols":
    case "vertical_cols":
      return frame(
        `<rect x="14" y="10" width="132" height="70" rx="8" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<rect x="28" y="24" width="15" height="44" rx="3" fill="${CYAN}"/>` +
        `<rect x="50" y="34" width="15" height="34" rx="3" fill="${EMERALD}"/>` +
        `<rect x="72" y="42" width="15" height="26" rx="3" fill="${AMBER}"/>` +
        `<rect x="94" y="30" width="15" height="38" rx="3" fill="${VIOLET}"/>` +
        `<rect x="116" y="49" width="15" height="19" rx="3" fill="${ROSE}"/>`,
      );
    case "lang_radar":
    case "radar":
      return frame(
        `<polygon points="80,14 109,30 109,60 80,76 51,60 51,30" fill="none" stroke="${LINE}" stroke-width="1.2"/>` +
        `<polygon points="80,26 98,36 98,54 80,64 62,54 62,36" fill="none" stroke="${LINE}" stroke-width="0.9"/>` +
        `<polygon points="80,19 104,35 94,58 80,68 58,52 62,31" fill="${EMERALD}" fill-opacity="0.28" stroke="${EMERALD}" stroke-width="1.8"/>` +
        `<circle cx="80" cy="19" r="2.6" fill="${CYAN}"/><circle cx="104" cy="35" r="2.6" fill="${CYAN}"/>` +
        `<circle cx="94" cy="58" r="2.6" fill="${EMERALD}"/><circle cx="58" cy="52" r="2.6" fill="${VIOLET}"/>`,
      );
    case "pills":
      return frame(
        `<rect x="16" y="24" width="46" height="18" rx="9" fill="${CYAN}" fill-opacity="0.22" stroke="${CYAN}" stroke-width="1"/>` +
        `<rect x="68" y="24" width="42" height="18" rx="9" fill="${EMERALD}" fill-opacity="0.22" stroke="${EMERALD}" stroke-width="1"/>` +
        `<rect x="115" y="24" width="32" height="18" rx="9" fill="${AMBER}" fill-opacity="0.22" stroke="${AMBER}" stroke-width="1"/>` +
        `<rect x="30" y="49" width="48" height="18" rx="9" fill="${VIOLET}" fill-opacity="0.22" stroke="${VIOLET}" stroke-width="1"/>` +
        `<rect x="85" y="49" width="44" height="18" rx="9" fill="${ROSE}" fill-opacity="0.22" stroke="${ROSE}" stroke-width="1"/>`,
      );

    // ── Repo Card variants ──
    case "repo":
      return frame(
        `<rect x="14" y="13" width="132" height="64" rx="9" fill="${PANEL}" stroke="${LINE}" stroke-width="1.3"/>` +
        `<rect x="24" y="23" width="10" height="8" rx="1.5" fill="${EMERALD}"/>` +
        `<rect x="39" y="24" width="66" height="6" rx="2.5" fill="${LIGHT}" fill-opacity="0.9"/>` +
        `<rect x="24" y="40" width="104" height="4.5" rx="2" fill="${MUTED}" fill-opacity="0.8"/>` +
        `<rect x="24" y="49" width="76" height="4.5" rx="2" fill="${MUTED}" fill-opacity="0.55"/>` +
        `<circle cx="28" cy="64" r="3" fill="${CYAN}"/><rect x="35" y="62" width="22" height="4" rx="2" fill="${MUTED}"/>` +
        `<text x="118" y="67" fill="${AMBER}" font-family="monospace" font-size="9">★ 42</text>`,
      );
    case "repo_term":
    case "terminal":
      return frame(
        `<rect x="14" y="12" width="132" height="66" rx="7" fill="#050b0d" stroke="${EMERALD}" stroke-opacity="0.6" stroke-width="1.2"/>` +
        `<rect x="14" y="12" width="132" height="15" rx="7" fill="#102024"/>` +
        `<circle cx="25" cy="19.5" r="2.4" fill="${ROSE}"/><circle cx="33" cy="19.5" r="2.4" fill="${AMBER}"/><circle cx="41" cy="19.5" r="2.4" fill="${EMERALD}"/>` +
        `<text x="23" y="43" fill="${EMERALD}" font-family="monospace" font-size="8.5">$ git clone</text>` +
        `<rect x="23" y="51" width="90" height="4.5" rx="2" fill="${CYAN}" fill-opacity="0.65"/>` +
        `<rect x="23" y="61" width="54" height="4" rx="2" fill="${MUTED}"/>`,
      );
    case "repo_bp":
    case "blueprint":
      return frame(
        `<rect x="14" y="12" width="132" height="66" rx="3" fill="#0a2038" stroke="${CYAN}" stroke-opacity="0.8" stroke-width="1.3"/>` +
        `<path d="M14 28H146M14 44H146M14 60H146M46 12V78M78 12V78M110 12V78" stroke="${CYAN}" stroke-opacity="0.22" stroke-width="0.7"/>` +
        `<rect x="24" y="21" width="76" height="7" rx="1.5" fill="${LIGHT}" fill-opacity="0.9"/>` +
        `<rect x="24" y="36" width="98" height="4.5" rx="1" fill="${CYAN}" fill-opacity="0.7"/>` +
        `<text x="24" y="67" fill="${CYAN}" font-family="monospace" font-size="7.5">REV-02 // TS</text>`,
      );
    case "repo_split":
    case "split_stats":
      return frame(
        `<rect x="14" y="13" width="132" height="64" rx="8" fill="${PANEL}" stroke="${LINE}" stroke-width="1.2"/>` +
        `<line x1="98" y1="13" x2="98" y2="77" stroke="${LINE}" stroke-width="1.2"/>` +
        `<rect x="23" y="25" width="62" height="7" rx="2.5" fill="${LIGHT}" fill-opacity="0.9"/>` +
        `<rect x="23" y="40" width="66" height="4.5" rx="2" fill="${MUTED}"/>` +
        `<rect x="23" y="50" width="48" height="4.5" rx="2" fill="${MUTED}" fill-opacity="0.7"/>` +
        `<text x="122" y="40" text-anchor="middle" fill="${EMERALD}" font-family="sans-serif" font-size="14" font-weight="800">84</text>` +
        `<text x="122" y="52" text-anchor="middle" fill="${MUTED}" font-family="monospace" font-size="7">STARS</text>` +
        `<text x="122" y="67" text-anchor="middle" fill="${CYAN}" font-family="monospace" font-size="8">12f</text>`,
      );
    case "minimal":
      return frame(
        `<line x1="20" y1="20" x2="20" y2="70" stroke="${EMERALD}" stroke-width="3" stroke-linecap="round"/>` +
        `<rect x="31" y="24" width="76" height="8" rx="3" fill="${LIGHT}"/>` +
        `<rect x="31" y="40" width="104" height="5" rx="2" fill="${MUTED}"/>` +
        `<rect x="31" y="54" width="48" height="5" rx="2" fill="${CYAN}" fill-opacity="0.7"/>`,
      );
    case "spotlight":
      return frame(
        `<rect x="14" y="13" width="132" height="64" rx="9" fill="${PANEL}" stroke="${AMBER}" stroke-opacity="0.75" stroke-width="1.4"/>` +
        `<rect x="22" y="21" width="46" height="12" rx="6" fill="${AMBER}" fill-opacity="0.24"/>` +
        `<text x="45" y="30" text-anchor="middle" fill="${AMBER}" font-family="monospace" font-size="6.8" font-weight="700">FEATURED</text>` +
        `<rect x="22" y="41" width="84" height="8" rx="3" fill="${LIGHT}"/>` +
        `<rect x="22" y="56" width="110" height="5" rx="2" fill="${MUTED}"/>`,
      );

    // ── Contribution Scenes ──
    case "city":
      return frame(
        `<polygon points="80,76 144,48 80,22 16,48" fill="#0d2226" stroke="${LINE}" stroke-width="1"/>` +
        `<polygon points="36,52 50,46 50,24 36,30" fill="#0f766e"/><polygon points="50,46 64,52 64,30 50,24" fill="${EMERALD}"/>` +
        `<polygon points="62,48 78,41 78,10 62,17" fill="#0e7490"/><polygon points="78,41 94,48 94,17 78,10" fill="${CYAN}"/>` +
        `<polygon points="94,54 110,47 110,27 94,34" fill="#4338ca"/><polygon points="110,47 126,54 126,34 110,27" fill="${VIOLET}"/>` +
        `<rect x="70" y="22" width="3" height="3" fill="#fef08a"/><rect x="82" y="27" width="3" height="3" fill="#ffffff"/>` +
        `<rect x="42" y="34" width="2.5" height="2.5" fill="#fef08a"/><rect x="115" y="39" width="2.5" height="2.5" fill="#fef08a"/>` +
        `<circle cx="58" cy="65" r="2.2" fill="${AMBER}"/><circle cx="104" cy="62" r="2.2" fill="${CYAN}"/>`,
      );
    case "pond":
      return frame(
        `<ellipse cx="80" cy="48" rx="64" ry="32" fill="#0b3b49" stroke="#1d6d7c" stroke-width="2"/>` +
        `<ellipse cx="80" cy="48" rx="54" ry="25" fill="#0d4f60" fill-opacity="0.7"/>` +
        `<ellipse cx="44" cy="36" rx="11" ry="7" fill="#15803d"/>` +
        `<path d="M44 36L54 32" stroke="#0d4f60" stroke-width="2.5"/>` +
        `<circle cx="43" cy="34" r="3.5" fill="#f472b6"/>` +
        `<ellipse cx="116" cy="60" rx="10" ry="6" fill="#16a34a"/>` +
        `<path d="M74 44C84 37 96 42 99 47C94 52 82 54 74 48L63 54L65 45L61 38Z" fill="#fb923c"/>` +
        `<circle cx="91" cy="44" r="2" fill="#ffffff"/>` +
        `<path d="M56 59C62 55 69 57 72 60C68 63 61 64 56 61L50 64L51 59L49 55Z" fill="#fef3c7"/>` +
        `<circle cx="94" cy="32" r="7" fill="none" stroke="${CYAN}" stroke-opacity="0.35" stroke-width="0.9"/>`,
      );

    // ── Code Computer Variants ──
    case "computer":
    case "computer:terminal_desktop":
      return frame(
        `<rect x="34" y="13" width="92" height="54" rx="5" fill="#050b0e" stroke="${EMERALD}" stroke-width="1.5"/>` +
        `<rect x="42" y="22" width="40" height="4" rx="1.5" fill="${EMERALD}"/>` +
        `<rect x="42" y="31" width="66" height="4" rx="1.5" fill="${CYAN}"/>` +
        `<rect x="42" y="40" width="52" height="4" rx="1.5" fill="${VIOLET}"/>` +
        `<rect x="42" y="49" width="32" height="4" rx="1.5" fill="${AMBER}"/>` +
        `<rect x="72" y="67" width="16" height="7" fill="${LINE}"/>` +
        `<rect x="54" y="73" width="52" height="5" rx="2.5" fill="${EMERALD}" fill-opacity="0.5"/>`,
      );
    case "computer:macbook_dev":
      return frame(
        `<rect x="34" y="16" width="92" height="50" rx="5" fill="#091318" stroke="${CYAN}" stroke-width="1.4"/>` +
        `<rect x="42" y="25" width="34" height="4" rx="1.5" fill="${EMERALD}"/>` +
        `<rect x="42" y="34" width="62" height="4" rx="1.5" fill="${CYAN}"/>` +
        `<rect x="42" y="43" width="44" height="4" rx="1.5" fill="${LIGHT}" fill-opacity="0.6"/>` +
        `<polygon points="20,68 140,68 132,76 28,76" fill="#1e293b" stroke="${CYAN}" stroke-opacity="0.5" stroke-width="1"/>`,
      );
    case "computer:cyber_rig":
      return frame(
        `<rect x="18" y="20" width="56" height="40" rx="4" fill="#070a14" stroke="${CYAN}" stroke-width="1.4"/>` +
        `<rect x="86" y="20" width="56" height="40" rx="4" fill="#070a14" stroke="${VIOLET}" stroke-width="1.4"/>` +
        `<rect x="25" y="29" width="32" height="3.5" rx="1" fill="${CYAN}"/><rect x="25" y="38" width="42" height="3.5" rx="1" fill="${EMERALD}"/>` +
        `<rect x="93" y="29" width="36" height="3.5" rx="1" fill="${VIOLET}"/><rect x="93" y="38" width="28" height="3.5" rx="1" fill="${ROSE}"/>` +
        `<line x1="14" y1="68" x2="146" y2="68" stroke="${EMERALD}" stroke-width="2.5"/>`,
      );
    case "computer:retro_crt":
      return frame(
        `<rect x="36" y="12" width="88" height="62" rx="10" fill="#1e293b" stroke="${EMERALD}" stroke-opacity="0.7" stroke-width="1.5"/>` +
        `<rect x="45" y="21" width="70" height="40" rx="6" fill="#04150c" stroke="${EMERALD}" stroke-width="1.1"/>` +
        `<path d="M47 29H113M47 37H113M47 45H113M47 53H113" stroke="${EMERALD}" stroke-opacity="0.22" stroke-width="0.8"/>` +
        `<text x="51" y="45" fill="${EMERALD}" font-family="monospace" font-size="9" font-weight="700">C:\\&gt; _</text>` +
        `<circle cx="110" cy="67" r="2.2" fill="${AMBER}"/>`,
      );
    case "computer:server_rack":
      return frame(
        `<rect x="44" y="10" width="72" height="70" rx="4" fill="#0c1518" stroke="${LINE}" stroke-width="1.5"/>` +
        `<rect x="50" y="16" width="60" height="11" rx="2" fill="#16282d"/><circle cx="57" cy="21.5" r="2.1" fill="${EMERALD}"/><circle cx="64" cy="21.5" r="2.1" fill="${CYAN}"/>` +
        `<rect x="50" y="31" width="60" height="11" rx="2" fill="#16282d"/><circle cx="57" cy="36.5" r="2.1" fill="${EMERALD}"/><circle cx="64" cy="36.5" r="2.1" fill="${AMBER}"/>` +
        `<rect x="50" y="46" width="60" height="11" rx="2" fill="#16282d"/><circle cx="57" cy="51.5" r="2.1" fill="${CYAN}"/><circle cx="64" cy="51.5" r="2.1" fill="${EMERALD}"/>` +
        `<rect x="50" y="61" width="60" height="11" rx="2" fill="#16282d"/><circle cx="57" cy="66.5" r="2.1" fill="${EMERALD}"/><circle cx="64" cy="66.5" r="2.1" fill="${EMERALD}"/>`,
      );

    // ── Contribution Games (all 6) ──
    case "snake":
      return frame(
        `<g fill="#123033">` +
        `<rect x="20" y="20" width="10" height="10" rx="2"/><rect x="34" y="20" width="10" height="10" rx="2"/><rect x="48" y="20" width="10" height="10" rx="2"/>` +
        `<rect x="90" y="20" width="10" height="10" rx="2"/><rect x="118" y="48" width="10" height="10" rx="2"/><rect x="20" y="62" width="10" height="10" rx="2"/>` +
        `</g>` +
        `<rect x="20" y="34" width="10" height="10" rx="2" fill="#059669"/>` +
        `<rect x="34" y="34" width="10" height="10" rx="2" fill="#10b981"/>` +
        `<rect x="48" y="34" width="10" height="10" rx="2" fill="${EMERALD}"/>` +
        `<rect x="62" y="34" width="10" height="10" rx="2" fill="${EMERALD}"/>` +
        `<rect x="62" y="48" width="10" height="10" rx="2" fill="${EMERALD}"/>` +
        `<rect x="76" y="48" width="10" height="10" rx="2" fill="#6ee7b7"/>` +
        `<circle cx="109" cy="53" r="5" fill="${AMBER}"/>`,
      );
    case "fighter_jet":
      return frame(
        `<rect x="112" y="18" width="11" height="11" rx="2" fill="${EMERALD}"/>` +
        `<rect x="128" y="34" width="11" height="11" rx="2" fill="${CYAN}"/>` +
        `<rect x="112" y="54" width="11" height="11" rx="2" fill="${VIOLET}"/>` +
        `<line x1="54" y1="45" x2="106" y2="45" stroke="${CYAN}" stroke-width="2.4" stroke-dasharray="10 6"/>` +
        `<polygon points="24,45 50,33 44,45 50,57" fill="${EMERALD}"/>` +
        `<polygon points="20,45 26,41 26,49" fill="${AMBER}"/>` +
        `<circle cx="108" cy="45" r="5" fill="${AMBER}" fill-opacity="0.7"/>`,
      );
    case "space_invaders":
      return frame(
        `<g fill="${EMERALD}">` +
        `<rect x="30" y="18" width="14" height="9" rx="1.5"/><rect x="58" y="18" width="14" height="9" rx="1.5"/>` +
        `<rect x="86" y="18" width="14" height="9" rx="1.5"/><rect x="114" y="18" width="14" height="9" rx="1.5"/>` +
        `</g>` +
        `<g fill="${CYAN}">` +
        `<rect x="44" y="34" width="14" height="9" rx="1.5"/><rect x="72" y="34" width="14" height="9" rx="1.5"/>` +
        `<rect x="100" y="34" width="14" height="9" rx="1.5"/>` +
        `</g>` +
        `<line x1="79" y1="48" x2="79" y2="62" stroke="${AMBER}" stroke-width="2.5"/>` +
        `<path d="M66 72H92L88 64H70Z" fill="${LIGHT}"/>`,
      );
    case "breakout":
      return frame(
        `<rect x="20" y="14" width="22" height="9" rx="2" fill="${EMERALD}"/>` +
        `<rect x="46" y="14" width="22" height="9" rx="2" fill="${CYAN}"/>` +
        `<rect x="72" y="14" width="22" height="9" rx="2" fill="${AMBER}"/>` +
        `<rect x="98" y="14" width="22" height="9" rx="2" fill="${VIOLET}"/>` +
        `<rect x="124" y="14" width="18" height="9" rx="2" fill="${ROSE}"/>` +
        `<rect x="32" y="27" width="22" height="9" rx="2" fill="${CYAN}" fill-opacity="0.7"/>` +
        `<rect x="84" y="27" width="22" height="9" rx="2" fill="${EMERALD}" fill-opacity="0.7"/>` +
        `<circle cx="72" cy="51" r="4.5" fill="${LIGHT}"/>` +
        `<rect x="56" y="70" width="48" height="7" rx="3.5" fill="${EMERALD}"/>`,
      );
    case "pacman":
      return frame(
        `<line x1="16" y1="22" x2="144" y2="22" stroke="${VIOLET}" stroke-width="2"/>` +
        `<line x1="16" y1="68" x2="144" y2="68" stroke="${VIOLET}" stroke-width="2"/>` +
        `<path d="M52 45 L68 35 A18 18 0 1 0 68 55 Z" fill="${AMBER}"/>` +
        `<circle cx="84" cy="45" r="3" fill="${EMERALD}"/>` +
        `<circle cx="99" cy="45" r="3" fill="${CYAN}"/>` +
        `<path d="M116 56V40A10 10 0 0 1 136 40V56L131 52L126 56L121 52Z" fill="${ROSE}"/>` +
        `<circle cx="122" cy="41" r="2" fill="#fff"/><circle cx="130" cy="41" r="2" fill="#fff"/>`,
      );
    case "pong":
      return frame(
        `<line x1="80" y1="12" x2="80" y2="78" stroke="${LINE}" stroke-width="2" stroke-dasharray="6 5"/>` +
        `<rect x="20" y="24" width="8" height="32" rx="4" fill="${EMERALD}"/>` +
        `<rect x="132" y="38" width="8" height="32" rx="4" fill="${CYAN}"/>` +
        `<circle cx="92" cy="42" r="5" fill="${LIGHT}"/>` +
        `<rect x="56" y="26" width="9" height="9" rx="2" fill="${EMERALD}" fill-opacity="0.45"/>` +
        `<rect x="98" y="56" width="9" height="9" rx="2" fill="${VIOLET}" fill-opacity="0.45"/>`,
      );

    default:
      return frame(
        `<rect x="34" y="20" width="92" height="50" rx="8" fill="${PANEL}" stroke="${EMERALD}" stroke-opacity="0.55" stroke-width="1.2"/>` +
        `<circle cx="80" cy="45" r="10" fill="${EMERALD}" fill-opacity="0.28"/>`,
      );
  }
}

export function ElementMiniPreview({
  kind,
  variant,
  className = "",
}: {
  kind: string;
  variant?: string | undefined;
  className?: string;
}) {
  const uid = useId();
  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden rounded-lg bg-[#121316] ${className}`}
      dangerouslySetInnerHTML={{ __html: renderElementMiniSvg(kind, variant, uid) }}
    />
  );
}

export type LayerFilterCategory = "text" | "media" | "data" | "scenes";

export interface NodeSummary {
  badge: string;
  preview: string;
  category: LayerFilterCategory;
}

function cleanSnippet(value: string | undefined | null, fallback: string, max = 38): string {
  const flat = (value ?? "").replace(/\s+/g, " ").trim();
  if (!flat) return fallback;
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`;
}

export function describeNodeSummary(node: SceneNode): NodeSummary {
  switch (node.type) {
    case "text":
      return {
        badge: node.fontSize >= 24 ? "Heading" : "Note",
        preview: cleanSnippet(node.text, "(empty text)"),
        category: "text",
      };
    case "typing_text":
      return {
        badge: "Typing",
        preview: cleanSnippet(
          `${node.prefix || ""}${node.roles.length ? node.roles.join(" · ") : ""}`,
          "Animated roles",
        ),
        category: "text",
      };
    case "image": {
      if (node.sourceMode === "github_avatar") {
        return { badge: "Avatar", preview: "GitHub profile photo", category: "media" };
      }
      const isGif =
        node.customDataUri?.startsWith("data:image/gif") ||
        node.altText.toLowerCase().endsWith(".gif") ||
        node.name.toLowerCase().includes("gif");
      return {
        badge: isGif ? "GIF" : "Photo",
        preview: cleanSnippet(node.altText || node.name, isGif ? "Animated GIF" : "Uploaded image"),
        category: "media",
      };
    }
    case "shape": {
      const label =
        node.shapeKind === "circle"
          ? "Orb"
          : node.shapeKind === "pill"
            ? "Pill"
            : node.shapeKind === "line"
              ? "Line"
              : "Card";
      const fillText = node.fill.kind === "gradient" ? "Gradient" : node.fill.kind === "none" ? "Outline" : node.fill.color;
      return {
        badge: label,
        preview: `${fillText} · ${Math.round(node.width)}×${Math.round(node.height)}`,
        category: "media",
      };
    }
    case "tech_badge": {
      const details = [node.label];
      if (node.logoStyle && node.logoStyle !== "brand") details.push(node.logoStyle);
      if (node.logoMotion && node.logoMotion !== "static") details.push(node.logoMotion);
      return {
        badge: "Logo",
        preview: cleanSnippet(details.join(" · "), node.techId),
        category: "media",
      };
    }
    case "link": {
      const host = formatLinkHost(node.url);
      return {
        badge: "Link",
        preview: cleanSnippet(host || node.url || node.label, node.platform),
        category: "text",
      };
    }
    case "divider":
      return {
        badge: "PCB",
        preview: DIVIDER_LABELS[node.variant] ?? node.variant,
        category: "data",
      };
    case "stat_card": {
      const v = node.variant ?? "classic";
      const metric = cleanSnippet(node.label || node.metric.replace(/_/g, " "), node.metric, 22);
      return {
        badge: "KPI",
        preview: v === "classic" ? metric : `${metric} · ${STAT_LABELS[v] ?? v}`,
        category: "data",
      };
    }
    case "lang_bar": {
      const v = node.variant ?? "bar";
      return {
        badge: "Chart",
        preview: LANG_LABELS[v] ?? v,
        category: "data",
      };
    }
    case "repo_card": {
      const v = node.variant ?? "classic";
      return {
        badge: "Repo",
        preview: `#${node.repoIndex + 1} · ${REPO_LABELS[v] ?? v}`,
        category: "data",
      };
    }
    case "city":
      return {
        badge: "City",
        preview: cleanSnippet(node.title, "3D Contribution City"),
        category: "scenes",
      };
    case "pond":
      return {
        badge: "Pond",
        preview: cleanSnippet(node.title, "Koi Pond"),
        category: "scenes",
      };
    case "computer": {
      const meta = COMPUTER_VARIANTS.find((c) => c.id === node.variant);
      return {
        badge: "PC",
        preview: `${meta?.label ?? node.variant} · ${node.language}`,
        category: "scenes",
      };
    }
    case "snake": {
      const meta = CONTRIBUTION_GAMES.find((g) => g.id === (node.game ?? "snake"));
      return {
        badge: "Game",
        preview: `${meta?.label ?? "Snake"}`,
        category: "scenes",
      };
    }
  }
}

export function getNodePreviewSpec(node: SceneNode): { kind: string; variant?: string } {
  switch (node.type) {
    case "divider":
      return { kind: "divider", variant: node.variant };
    case "stat_card":
      return { kind: "stat", variant: node.variant ?? "classic" };
    case "lang_bar":
      return { kind: "lang_bar", variant: node.variant ?? "bar" };
    case "repo_card":
      return { kind: "repo", variant: node.variant ?? "classic" };
    case "city":
      return { kind: "city" };
    case "pond":
      return { kind: "pond" };
    case "computer":
      return { kind: "computer", variant: node.variant };
    case "snake":
      return { kind: node.game ?? "snake" };
    case "typing_text":
      return { kind: "typing" };
    case "text":
      return { kind: node.fontSize >= 24 ? "heading" : "text" };
    case "image":
      return { kind: "image" };
    case "shape":
      return { kind: node.shapeKind === "circle" ? "circle" : node.shapeKind === "pill" ? "pill" : "rect" };
    case "link":
      return { kind: "link" };
    case "tech_badge":
      return { kind: "rect" };
  }
}

export function LayerThumb({
  node,
  avatarUrl,
}: {
  node: SceneNode;
  avatarUrl?: string | undefined;
}) {
  if (node.type === "image") {
    const src =
      node.sourceMode === "custom_data" && node.customDataUri
        ? node.customDataUri
        : node.sourceMode === "github_avatar" && avatarUrl
          ? avatarUrl
          : null;
    if (src) {
      return (
        <img
          src={src}
          alt=""
          className="h-9 w-12 shrink-0 rounded-md border border-border/70 bg-[#081214] object-contain"
        />
      );
    }
    return <ElementMiniPreview kind="image" className="h-9 w-12 shrink-0 border border-border/70" />;
  }

  if (node.type === "tech_badge") {
    if (node.customIconDataUri) {
      return (
        <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border/70 bg-[#081214]">
          <img src={node.customIconDataUri} alt="" className="h-6 w-6 object-contain" />
        </span>
      );
    }
    const logo = getTechLogo(node.techId);
    const rendered = renderTechLogoSvg(logo, {
      style: node.logoStyle ?? "brand",
      color: node.iconColor || logo.defaultColor,
      uid: `lt-${node.id}`,
    });
    return (
      <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border/70 bg-[#081214]">
        <svg
          width="18"
          height="18"
          viewBox="-3 -3 30 30"
          dangerouslySetInnerHTML={{
            __html: `${rendered.defs ? `<defs>${rendered.defs}</defs>` : ""}<g${rendered.filterAttr}>${rendered.markup}</g>`,
          }}
        />
      </span>
    );
  }

  if (node.type === "link") {
    const meta = getLinkPlatform(node.platform);
    return (
      <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border/70 bg-[#081214]">
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          dangerouslySetInnerHTML={{ __html: renderLinkIconMarkup(meta, node.iconColor || meta.brandColor) }}
        />
      </span>
    );
  }

  if (node.type === "text") {
    return (
      <span
        className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border/70 bg-[#081214] text-xs font-extrabold tracking-tight"
        style={{
          color: node.textColor || "#e6edf3",
          fontFamily: node.fontFamily,
        }}
      >
        {node.fontSize >= 24 ? "H1" : "Aa"}
      </span>
    );
  }

  if (node.type === "typing_text") {
    return (
      <span
        className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border/70 bg-[#081214] font-mono text-[11px] font-bold"
        style={{ color: node.cursorColor || "#34d399" }}
      >
        &gt;_
      </span>
    );
  }

  if (node.type === "shape") {
    const fill =
      node.fill.kind === "gradient" && node.fill.gradient.stops.length >= 2
        ? `linear-gradient(${node.fill.gradient.angle}deg, ${node.fill.gradient.stops.map((s) => `${s.color} ${s.offset}%`).join(", ")})`
        : node.fill.kind === "none"
          ? "transparent"
          : node.fill.color;
    return (
      <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-md border border-border/70 bg-[#081214]">
        <span
          className="block"
          style={{
            width: node.shapeKind === "circle" ? 20 : 28,
            height: node.shapeKind === "circle" ? 20 : node.shapeKind === "line" ? 3 : 16,
            borderRadius:
              node.shapeKind === "circle" || node.shapeKind === "pill" ? 999 : 4,
            background: fill,
            border: `${Math.max(1, Math.min(2, node.borderWidth || 1))}px solid ${node.borderColor || "#34d399"}`,
          }}
        />
      </span>
    );
  }

  const spec = getNodePreviewSpec(node);
  return (
    <ElementMiniPreview
      kind={spec.kind}
      variant={spec.variant}
      className="h-9 w-12 shrink-0 border border-border/70"
    />
  );
}
