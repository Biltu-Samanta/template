import type { ContributionDay } from "@/types/skin";

export interface PondOptions {
  id: string;
  width: number;
  height: number;
  weeks: ContributionDay[][];
  waterColor: string;
  deepColor: string;
  fishPrimary: string;
  fishSecondary: string;
  fishTertiary: string;
  labelColor: string;
  title?: string;
  fontFamily?: string;
  speedSeconds?: number;
  animate?: boolean;
}

const ESC_RE = /[&<>"']/;
const esc = (v: unknown) => {
  const s = String(v ?? "");
  if (!ESC_RE.test(s)) return s;
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRng(seed: number): () => number {
  let s = (seed || 1) % 2147483647;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function f(n: number): string {
  return Number.isFinite(n) ? n.toFixed(1) : "0";
}

interface KoiVariety {
  body: string;
  bodyShade: string;
  spot1: string;
  spot2?: string;
  fin: string;
}

/**
 * Authentic Japanese Koi & pond fish color varieties:
 * Kohaku, Sanke, Showa, Yamabuki Ogon, Platinum Ogon, Asagi, and natural fry/minnows.
 */
function fishVariety(
  level: number,
  seed: number,
  primary: string,
  secondary: string,
  tertiary: string,
): KoiVariety {
  const v = seed % 6;
  if (level >= 4) {
    if (v === 0) return { body: "#fff7ed", bodyShade: "#fed7aa", spot1: "#dc2626", spot2: "#18181b", fin: "#fef3c7" }; // Sanke
    if (v === 1) return { body: "#fffaf5", bodyShade: "#ffe4e6", spot1: "#ea580c", fin: "#ffedd5" }; // Kohaku
    if (v === 2) return { body: "#fde047", bodyShade: "#eab308", spot1: "#fef9c3", fin: "#fef08a" }; // Yamabuki Ogon
    if (v === 3) return { body: "#1f2937", bodyShade: "#0f172a", spot1: "#f97316", spot2: "#f8fafc", fin: "#cbd5e1" }; // Showa
    if (v === 4) return { body: "#fff7ed", bodyShade: "#f1f5f9", spot1: tertiary, spot2: "#ea580c", fin: "#e0f2fe" };
    return { body: "#f8fafc", bodyShade: "#cbd5e1", spot1: "#38bdf8", spot2: "#fb923c", fin: "#e2e8f0" }; // Asagi
  }
  if (level === 3) {
    if (v % 3 === 0) return { body: "#fff1f2", bodyShade: "#fecdd3", spot1: "#e11d48", fin: "#ffe4e6" };
    if (v % 3 === 1) return { body: "#fb923c", bodyShade: "#c2410c", spot1: "#fff7ed", spot2: "#1f2937", fin: "#fed7aa" };
    return { body: secondary, bodyShade: "#0369a1", spot1: "#f8fafc", fin: "#bae6fd" };
  }
  if (level === 2) {
    if (v % 3 === 0) return { body: primary, bodyShade: "#047857", spot1: "#ecfdf5", fin: "#a7f3d0" };
    if (v % 3 === 1) return { body: "#f59e0b", bodyShade: "#b45309", spot1: "#fef3c7", fin: "#fde68a" };
    return { body: "#fb7185", bodyShade: "#be123c", spot1: "#fff1f2", fin: "#fecdd3" };
  }
  return v % 2 === 0
    ? { body: primary, bodyShade: "#065f46", spot1: "#d1fae5", fin: "#a7f3d0" }
    : { body: "#93c5fd", bodyShade: "#1d4ed8", spot1: "#eff6ff", fin: "#dbeafe" };
}

function buildSwimPath(
  rand: () => number,
  left: number,
  right: number,
  top: number,
  bottom: number,
  pad: number,
  clockwise: boolean,
): { d: string; startX: number; startY: number; angleDeg: number } {
  const minX = left + pad;
  const maxX = Math.max(minX + 20, right - pad);
  const minY = top + pad;
  const maxY = Math.max(minY + 14, bottom - pad);
  const spanX = maxX - minX;
  const spanY = maxY - minY;

  const cx = minX + (0.16 + rand() * 0.68) * spanX;
  const cy = minY + (0.18 + rand() * 0.64) * spanY;
  const rx = Math.max(20, Math.min(spanX * 0.45, 38 + rand() * spanX * 0.3));
  const ry = Math.max(13, Math.min(spanY * 0.42, 20 + rand() * spanY * 0.28));
  const tilt = (rand() - 0.5) * 0.52;
  const dir = clockwise ? 1 : -1;
  const n = 7;
  const phase = rand() * Math.PI * 2;

  const pts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const a = phase + dir * (i / n) * Math.PI * 2;
    const wob = 0.78 + rand() * 0.38;
    const lx = Math.cos(a) * rx * wob;
    const ly = Math.sin(a) * ry * wob;
    const wx = cx + lx * Math.cos(tilt) - ly * Math.sin(tilt);
    const wy = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
    pts.push([Math.max(minX, Math.min(maxX, wx)), Math.max(minY, Math.min(maxY, wy))]);
  }

  const mids: [number, number][] = pts.map((p, i) => {
    const nxt = pts[(i + 1) % n]!;
    return [(p[0] + nxt[0]) / 2, (p[1] + nxt[1]) / 2];
  });
  const segs: string[] = new Array(n + 2);
  segs[0] = `M ${f(mids[n - 1]![0])} ${f(mids[n - 1]![1])}`;
  for (let i = 0; i < n; i++) {
    const ctrl = pts[i]!;
    const end = mids[i]!;
    segs[i + 1] = ` Q ${f(ctrl[0])} ${f(ctrl[1])} ${f(end[0])} ${f(end[1])}`;
  }
  segs[n + 1] = " Z";
  const d = segs.join("");

  const p0 = mids[n - 1]!;
  const p1 = pts[0]!;
  const angleDeg = (Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180) / Math.PI;
  return { d, startX: p0[0], startY: p0[1], angleDeg };
}

function renderKoiFish(
  day: ContributionDay,
  scale: number,
  colors: KoiVariety,
  swimPath: { d: string; startX: number; startY: number; angleDeg: number },
  dur: number,
  begin: number,
  wagDur: number,
  animate: boolean,
  isBig: boolean,
  isPeak: boolean,
  seed: number,
): string {
  // Subtle natural tail sweep (larger koi sweep serenely, smaller fry dart rapidly)
  const tailSwing = isBig ? 17 : 22;
  const tailAnim = animate
    ? `<animateTransform attributeName="transform" type="rotate" dur="${wagDur.toFixed(2)}s" repeatCount="indefinite" values="${-tailSwing} -6 0;${tailSwing} -6 0;${-tailSwing} -6 0"/>`
    : "";
  const animateFins = animate && scale >= 0.62;
  const finAnimL = animateFins
    ? `<animateTransform attributeName="transform" type="rotate" dur="${(wagDur * 1.65).toFixed(2)}s" repeatCount="indefinite" values="-16 2.8 -2.3;11 2.8 -2.3;-16 2.8 -2.3"/>`
    : "";
  const finAnimR = animateFins
    ? `<animateTransform attributeName="transform" type="rotate" dur="${(wagDur * 1.65).toFixed(2)}s" repeatCount="indefinite" values="16 2.8 2.3;-11 2.8 2.3;16 2.8 2.3"/>`
    : "";

  // Organic dorsal markings (colors are already escaped by fishVariety caller)
  const markings = isBig
    ? `<path d="M ${seed % 2 === 0 ? "1.6 -2.6 C 4.2 -2.4 5.8 -0.8 4.4 0.8 C 2.4 1.6 0.6 0.6 1.6 -2.6" : "-0.8 -2.2 C 2.4 -2.8 3.6 -0.2 1.8 1.8 C -0.4 2.4 -2.2 0.2 -0.8 -2.2"} Z" fill="${colors.spot1}" opacity="0.92"/>` +
      (isPeak
        ? `<ellipse cx="-3.4" cy="${seed % 2 === 0 ? "0.7" : "-0.6"}" rx="2.1" ry="1.2" fill="${colors.spot1}" opacity="0.88"/>` +
          `<circle cx="5.8" cy="0" r="1.2" fill="${colors.spot1}" opacity="0.84"/>`
        : "") +
      (colors.spot2 && isPeak
        ? `<ellipse cx="${seed % 3 === 0 ? "0.2" : "-1.8"}" cy="${seed % 2 === 0 ? "-1.3" : "1.1"}" rx="1.4" ry="0.9" fill="${colors.spot2}" opacity="0.86"/>` +
          `<circle cx="3.1" cy="${seed % 2 === 0 ? "1.2" : "-1.1"}" r="0.85" fill="${colors.spot2}" opacity="0.82"/>`
        : "")
    : `<ellipse cx="1.2" cy="0" rx="2.1" ry="1.05" fill="${colors.spot1}" opacity="0.55"/>`;

  // Delicate fin ray lines on bigger koi for tactile realism
  const finRays = isBig
    ? `<path d="M -6.2 0 L -12.4 -2.4 M -6.2 0 L -11.8 0 M -6.2 0 L -12.4 2.4" stroke="${colors.bodyShade}" stroke-opacity="0.32" stroke-width="0.35"/>`
    : "";
  const pectRaysL = isBig
    ? `<path d="M 2.6 -2.2 L -1.2 -6 M 2 -2.4 L -2.4 -4.5" stroke="${colors.bodyShade}" stroke-opacity="0.28" stroke-width="0.3"/>`
    : "";
  const pectRaysR = isBig
    ? `<path d="M 2.6 2.2 L -1.2 6 M 2 2.4 L -2.4 4.5" stroke="${colors.bodyShade}" stroke-opacity="0.28" stroke-width="0.3"/>`
    : "";

  const pelvic = isBig
    ? `<path d="M -1.5 -2.2 C -2.8 -4.4 -4.6 -4.3 -4.2 -2.1 Z" fill="${colors.fin}" opacity="0.62"/>` +
      `<path d="M -1.5 2.2 C -2.8 4.4 -4.6 4.3 -4.2 2.1 Z" fill="${colors.fin}" opacity="0.62"/>`
    : "";

  const barbels = isPeak
    ? `<path d="M 9.1 -1.5 Q 11.4 -2.9 12.6 -1.8 M 9.1 1.5 Q 11.4 2.9 12.6 1.8" fill="none" stroke="${colors.fin}" stroke-width="0.55" stroke-linecap="round" opacity="0.86"/>`
    : "";

  const dorsalFin = isBig
    ? `<path d="M 4.2 0 C 1.8 -0.85 -1.6 -0.85 -4.8 0 C -1.6 0.6 1.8 0.6 4.2 0 Z" fill="${colors.fin}" opacity="0.46"/>`
    : "";

  const fishBody =
    // Soft deep underwater cast shadow suspended below fish
    `<ellipse cx="0.6" cy="3.6" rx="9.4" ry="3.4" fill="#01090c" opacity="0.32"/>` +
    pelvic +
    // Translucent ribbon pectoral fins with ray detail
    `<g><path d="M 3.2 -2.1 C 2.1 -8.0 -2.8 -8.2 -3.7 -3.4 C -1.7 -2.1 1.1 -1.8 3.2 -2.1 Z" fill="${colors.fin}" opacity="0.78"/>${pectRaysL}${finAnimL}</g>` +
    `<g><path d="M 3.2 2.1 C 2.1 8.0 -2.8 8.2 -3.7 3.4 C -1.7 2.1 1.1 1.8 3.2 2.1 Z" fill="${colors.fin}" opacity="0.78"/>${pectRaysR}${finAnimR}</g>` +
    // Forked flowing caudal tail fin with organic wave
    `<g><path d="M -5.6 0 C -8.8 -1.4 -12 -5.1 -14.2 -4.0 C -12.4 -1.4 -12.4 1.4 -14.2 4.0 C -12 5.1 -8.8 1.4 -5.6 0 Z" fill="${colors.fin}" opacity="0.88"/>${finRays}${tailAnim}</g>` +
    // Sculpted anatomical Koi body + subtle flank belly shading
    `<path d="M 9.8 0 C 9.0 -3.4 4.2 -4.5 -1.2 -3.3 C -4.8 -2.5 -6.9 -1.1 -7.8 0 C -6.9 1.1 -4.8 2.5 -1.2 3.3 C 4.2 4.5 9.0 3.4 9.8 0 Z" fill="${colors.body}" stroke="${colors.bodyShade}" stroke-opacity="0.48" stroke-width="0.45"/>` +
    `<path d="M 8.6 1.2 C 6.2 3.6 1.4 3.9 -3.2 2.5 C -1.2 2.1 4.8 2.4 8.6 1.2 Z" fill="${colors.bodyShade}" opacity="0.22"/>` +
    markings +
    dorsalFin +
    // Curved gill arches
    `<path d="M 4.9 -2.5 Q 3.8 -1.2 4.2 0 Q 3.8 1.2 4.9 2.5" fill="none" stroke="${colors.bodyShade}" stroke-opacity="0.3" stroke-width="0.5"/>` +
    // Specular sunlit dorsal highlight
    `<path d="M 7.2 -0.2 C 4.2 -1.2 -1.4 -1.0 -5.4 -0.1" fill="none" stroke="#ffffff" stroke-opacity="${isBig ? "0.56" : "0.38"}" stroke-width="0.85" stroke-linecap="round"/>` +
    barbels +
    // Glossy dark eyes with bright rim & highlight glint
    `<circle cx="7.2" cy="-1.75" r="0.9" fill="#0f172a"/><circle cx="7.45" cy="-2.0" r="0.32" fill="#ffffff"/>` +
    `<circle cx="7.2" cy="1.75" r="0.9" fill="#0f172a"/><circle cx="7.45" cy="1.5" r="0.32" fill="#ffffff"/>`;

  if (!animate) {
    return (
      `<g data-pond-day="${esc(day.date)}" data-fish-count="${day.count}" data-fish-scale="${scale.toFixed(2)}" transform="translate(${f(swimPath.startX)},${f(swimPath.startY)}) rotate(${f(swimPath.angleDeg)}) scale(${scale.toFixed(2)})">` +
        `<title>${esc(day.date)} · ${day.count} contributions</title>` +
        fishBody +
      `</g>`
    );
  }

  return (
    `<g data-pond-day="${esc(day.date)}" data-fish-count="${day.count}" data-fish-scale="${scale.toFixed(2)}">` +
      `<title>${esc(day.date)} · ${day.count} contributions</title>` +
      `<animateMotion dur="${dur.toFixed(2)}s" begin="${(-begin).toFixed(2)}s" repeatCount="indefinite" calcMode="paced" rotate="auto" path="${swimPath.d}"/>` +
      `<g transform="scale(${scale.toFixed(2)})">${fishBody}</g>` +
    `</g>`
  );
}

function renderRock(cx: number, cy: number, rx: number, ry: number, shade: number, moss = false): string {
  const tones = [
    ["#64748b", "#334155", "#1e293b"],
    ["#78716c", "#44403c", "#292524"],
    ["#57534e", "#3f3f46", "#18181b"],
  ];
  const [hi, mid, lo] = tones[shade % tones.length]!;
  return (
    `<g>` +
      `<ellipse cx="${f(cx + 2.2)}" cy="${f(cy + 3.2)}" rx="${f(rx * 1.06)}" ry="${f(ry * 1.02)}" fill="#02080a" opacity="0.48"/>` +
      `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${mid}" stroke="${lo}" stroke-width="0.7"/>` +
      `<ellipse cx="${f(cx - rx * 0.18)}" cy="${f(cy - ry * 0.22)}" rx="${f(rx * 0.62)}" ry="${f(ry * 0.52)}" fill="${hi}" opacity="0.52"/>` +
      (moss
        ? `<ellipse cx="${f(cx + rx * 0.26)}" cy="${f(cy + ry * 0.28)}" rx="${f(rx * 0.42)}" ry="${f(ry * 0.34)}" fill="#166534" opacity="0.78"/>`
        : "") +
    `</g>`
  );
}

function renderLilyPad(
  cx: number,
  cy: number,
  r: number,
  rotDeg: number,
  hasLotus: boolean,
  animate: boolean,
  delay: number,
): string {
  const lotus = hasLotus
    ? `<g>` +
        // Outer deep pink petals
        [0, 45, 90, 135, 180, 225, 270, 315]
          .map((a) => {
            const px = Math.cos((a * Math.PI) / 180) * (r * 0.28);
            const py = Math.sin((a * Math.PI) / 180) * (r * 0.28);
            return `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r * 0.3)}" ry="${f(r * 0.14)}" transform="rotate(${a} ${f(px)} ${f(py)})" fill="#f472b6" stroke="#be185d" stroke-width="0.3"/>`;
          })
          .join("") +
        // Inner soft blush-ivory petals
        [22, 82, 142, 202, 262, 322]
          .map((a) => {
            const px = Math.cos((a * Math.PI) / 180) * (r * 0.18);
            const py = Math.sin((a * Math.PI) / 180) * (r * 0.18);
            return `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(r * 0.22)}" ry="${f(r * 0.1)}" transform="rotate(${a} ${f(px)} ${f(py)})" fill="#fce7f3"/>`;
          })
          .join("") +
        `<circle r="${f(r * 0.15)}" fill="#facc15"/><circle r="${f(r * 0.08)}" fill="#f59e0b"/>` +
      `</g>`
    : `<circle cx="${f(-r * 0.32)}" cy="${f(r * 0.26)}" r="1.2" fill="#ecfeff" opacity="0.72"/>` +
      `<circle cx="${f(-r * 0.16)}" cy="${f(-r * 0.34)}" r="0.9" fill="#ecfeff" opacity="0.62"/>`;

  const bob = animate
    ? `<animateTransform attributeName="transform" type="rotate" dur="${(9.5 + delay).toFixed(1)}s" begin="${(-delay).toFixed(1)}s" repeatCount="indefinite" values="${rotDeg} ${f(cx)} ${f(cy)};${rotDeg + 5.5} ${f(cx)} ${f(cy)};${rotDeg} ${f(cx)} ${f(cy)}"/>`
    : "";

  const notchA1 = (-12 * Math.PI) / 180;
  const notchA2 = (24 * Math.PI) / 180;
  const nx1 = cx + Math.cos(notchA1) * r;
  const ny1 = cy + Math.sin(notchA1) * r;
  const nx2 = cx + Math.cos(notchA2) * r;
  const ny2 = cy + Math.sin(notchA2) * r;
  const ix1 = cx + Math.cos(notchA1) * r * 0.88;
  const iy1 = cy + Math.sin(notchA1) * r * 0.88;
  const ix2 = cx + Math.cos(notchA2) * r * 0.88;
  const iy2 = cy + Math.sin(notchA2) * r * 0.88;

  return (
    `<g transform="rotate(${rotDeg} ${f(cx)} ${f(cy)})">${bob}` +
      `<circle cx="${f(cx + 3)}" cy="${f(cy + 4.2)}" r="${f(r)}" fill="#01090c" opacity="0.34"/>` +
      `<path d="M ${f(cx)} ${f(cy)} L ${f(nx1)} ${f(ny1)} A ${f(r)} ${f(r)} 0 1 0 ${f(nx2)} ${f(ny2)} Z" fill="#15803d" stroke="#14532d" stroke-width="0.8"/>` +
      `<path d="M ${f(cx)} ${f(cy)} L ${f(ix1)} ${f(iy1)} A ${f(r * 0.88)} ${f(r * 0.88)} 0 1 0 ${f(ix2)} ${f(iy2)} Z" fill="#16a34a" opacity="0.5"/>` +
      `<path d="M ${f(cx)} ${f(cy)} L ${f(cx - r * 0.82)} ${f(cy)} M ${f(cx)} ${f(cy)} L ${f(cx - r * 0.4)} ${f(cy - r * 0.72)} M ${f(cx)} ${f(cy)} L ${f(cx - r * 0.3)} ${f(cy + r * 0.74)} M ${f(cx)} ${f(cy)} L ${f(cx + r * 0.25)} ${f(cy - r * 0.78)} M ${f(cx)} ${f(cy)} L ${f(cx + r * 0.28)} ${f(cy + r * 0.74)}" stroke="#86efac" stroke-opacity="0.34" stroke-width="0.55"/>` +
      `<g transform="translate(${f(cx)},${f(cy)})">${lotus}</g>` +
    `</g>`
  );
}

/** Lush, realistic Japanese garden koi pond where every active contribution day swims as a fish sized strictly to its count. */
export function renderContributionPond(options: PondOptions): string {
  const { width: w, height: h } = options;
  const uid = options.id.replace(/[^a-zA-Z0-9_-]/g, "");
  const animate = options.animate !== false;
  const speedBase = Math.max(6, options.speedSeconds ?? 18);
  const weeks = options.weeks.slice(-52);

  const pondX = 16;
  const pondY = 36;
  const pondW = Math.max(120, w - 32);
  const pondH = Math.max(82, h - 66);
  const pondRx = Math.min(34, pondH * 0.26);

  const water = esc(options.waterColor);
  const deep = esc(options.deepColor);
  const fishPrimary = esc(options.fishPrimary);
  const fishSecondary = esc(options.fishSecondary);
  const fishTertiary = esc(options.fishTertiary);
  const label = esc(options.labelColor);
  const fontFamily = esc(options.fontFamily || "monospace");
  const title = esc(options.title || "CONTRIBUTION.POND");

  const clipId = `pond-clip-${uid}`;
  const waterGradId = `pond-water-${uid}`;
  const sunShaftId = `pond-sun-${uid}`;
  const bankGradId = `pond-bank-${uid}`;

  const activeDays: ContributionDay[] = [];
  let totalCount = 0;
  for (const week of weeks) {
    for (const day of week.slice(0, 7)) {
      if (day.count > 0 && day.level > 0) {
        activeDays.push(day);
        totalCount += day.count;
      }
    }
  }
  const maxCount = Math.max(1, ...activeDays.map((d) => d.count));
  const sortedFish = [...activeDays].sort((a, b) => a.count - b.count);

  const defs =
    `<defs>` +
      `<clipPath id="${clipId}"><rect x="${pondX}" y="${pondY}" width="${pondW}" height="${pondH}" rx="${f(pondRx)}"/></clipPath>` +
      `<radialGradient id="${waterGradId}" cx="36%" cy="34%" r="72%">` +
        `<stop offset="0%" stop-color="${water}" stop-opacity="0.96"/>` +
        `<stop offset="52%" stop-color="${deep}" stop-opacity="0.98"/>` +
        `<stop offset="100%" stop-color="#010a0d" stop-opacity="1"/>` +
      `</radialGradient>` +
      `<linearGradient id="${sunShaftId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
        `<stop offset="0%" stop-color="#e0f2fe" stop-opacity="0.16"/>` +
        `<stop offset="45%" stop-color="#bae6fd" stop-opacity="0.04"/>` +
        `<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>` +
      `</linearGradient>` +
      `<linearGradient id="${bankGradId}" x1="0%" y1="0%" x2="0%" y2="100%">` +
        `<stop offset="0%" stop-color="#14532d" stop-opacity="0.45"/>` +
        `<stop offset="100%" stop-color="#052e16" stop-opacity="0.65"/>` +
      `</linearGradient>` +
    `</defs>`;

  // Riverbed pebbles in natural varied stone tones
  const bedColors = ["#1e293b", "#334155", "#292524", "#1c2b26", "#3f3f46"];
  const pebbles = Array.from({ length: 34 }, (_, i) => {
    const px = pondX + 18 + ((i * 59 + 13) % Math.max(40, pondW - 36));
    const py = pondY + 14 + ((i * 41 + 9) % Math.max(30, pondH - 28));
    const pr = 3.5 + (i % 5) * 2.2;
    return `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(pr * 1.38)}" ry="${f(pr * 0.86)}" transform="rotate(${(i * 37) % 180} ${f(px)} ${f(py)})" fill="${bedColors[i % bedColors.length]}" opacity="${(0.24 + (i % 3) * 0.08).toFixed(2)}"/>`;
  }).join("");

  // Swaying submerged aquatic grass fronds near the pond perimeter
  const reeds = [
    [pondX + 26, pondY + pondH - 8, 22],
    [pondX + 38, pondY + pondH - 6, 17],
    [pondX + pondW - 28, pondY + pondH - 10, 24],
    [pondX + pondW - 42, pondY + pondH - 8, 16],
    [pondX + pondW * 0.42, pondY + 24, 15],
  ]
    .map(([rx, ry, len], i) => {
      const sway = animate
        ? `<animateTransform attributeName="transform" type="skewX" dur="${(4.6 + i * 0.7).toFixed(1)}s" repeatCount="indefinite" values="-7;8;-7"/>`
        : "";
      return (
        `<g transform="translate(${f(rx!)},${f(ry!)})">` +
          `<g>${sway}` +
            `<path d="M 0 0 Q -4 ${f(-len! * 0.5)} 2 ${f(-len!)} Q -1 ${f(-len! * 0.5)} -2.2 0 Z" fill="#15803d" opacity="0.46"/>` +
            `<path d="M 3 0 Q 7 ${f(-len! * 0.45)} 5 ${f(-len! * 0.85)} Q 4 ${f(-len! * 0.4)} 1 0 Z" fill="#16a34a" opacity="0.38"/>` +
          `</g>` +
        `</g>`
      );
    })
    .join("");

  // Organic drifting underwater caustic light rings
  const caustics = [0.22, 0.46, 0.68, 0.82]
    .map((fx, i) => {
      const cx = pondX + pondW * fx;
      const cy = pondY + pondH * (0.3 + (i % 2) * 0.36);
      const r0 = pondW * (0.1 + (i % 2) * 0.04);
      return (
        `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(r0)}" ry="${f(pondH * 0.2)}" fill="none" stroke="#bae6fd" stroke-width="1.2" opacity="0.06">` +
        (animate
          ? `<animate attributeName="rx" dur="${(8 + i * 2.4).toFixed(1)}s" repeatCount="indefinite" values="${f(r0 * 0.82)};${f(r0 * 1.24)};${f(r0 * 0.82)}"/>` +
            `<animate attributeName="opacity" dur="${(8 + i * 2.4).toFixed(1)}s" repeatCount="indefinite" values="0.025;0.1;0.025"/>`
          : "") +
        `</ellipse>`
      );
    })
    .join("");

  // Bamboo water spout (shishi-odoshi) pouring animated water stream into upper-left pond
  const spoutPx = pondX + 12;
  const spoutPy = pondY - 7;
  const spoutAngle = 8;
  const spoutRad = (spoutAngle * Math.PI) / 180;
  const spoutLen = 76;
  const spoutX = spoutPx + spoutLen * Math.cos(spoutRad) - 4.5 * Math.sin(spoutRad);
  const spoutY = spoutPy + spoutLen * Math.sin(spoutRad) + 4.5 * Math.cos(spoutRad);
  const bambooSpout =
    `<g data-pond-spout="bamboo">` +
      `<g transform="rotate(${spoutAngle} ${spoutPx} ${spoutPy})">` +
        `<rect x="${spoutPx}" y="${spoutPy}" width="${spoutLen}" height="9" rx="4" fill="#4d7c0f" stroke="#365314" stroke-width="0.9"/>` +
        `<line x1="${spoutPx + 4}" y1="${spoutPy + 2.2}" x2="${spoutPx + spoutLen - 4}" y2="${spoutPy + 2.2}" stroke="#a3e635" stroke-opacity="0.35" stroke-width="1.2" stroke-linecap="round"/>` +
        `<rect x="${spoutPx + 24}" y="${spoutPy}" width="3.5" height="9" fill="#365314" opacity="0.72"/>` +
        `<rect x="${spoutPx + 50}" y="${spoutPy}" width="3.5" height="9" fill="#365314" opacity="0.72"/>` +
        `<ellipse cx="${spoutPx + spoutLen - 1.5}" cy="${spoutPy + 4.5}" rx="2.1" ry="3.8" fill="#1a2e05" stroke="#365314" stroke-width="0.6"/>` +
      `</g>` +
      `<path d="M ${f(spoutX)} ${f(spoutY)} Q ${f(spoutX + 9)} ${f(spoutY + 10)} ${f(spoutX + 12)} ${f(spoutY + 22)}" fill="none" stroke="#bae6fd" stroke-width="2.1" stroke-linecap="round" opacity="0.78">${animate ? `<animate attributeName="stroke-dasharray" dur="0.55s" repeatCount="indefinite" values="6 3;4 2;6 3"/><animate attributeName="opacity" dur="0.7s" repeatCount="indefinite" values="0.58;0.92;0.58"/>` : ""}</path>` +
    `</g>`;

  // Expanding surface ripple rings (under spout + mid-pond)
  const ripples = animate
    ? [
        [spoutX + 12, spoutY + 22, 0, 26, 2.8],
        [spoutX + 12, spoutY + 22, 1.4, 26, 2.8],
        [pondX + pondW * 0.62, pondY + pondH * 0.52, 0.8, 36, 6.2],
        [pondX + pondW * 0.42, pondY + pondH * 0.34, 3.1, 30, 5.8],
      ]
        .map(
          ([rx, ry, delay, rMax, rDur]) =>
            `<circle cx="${f(rx!)}" cy="${f(ry!)}" r="3" fill="none" stroke="#e0f2fe" stroke-width="0.95" opacity="0">` +
            `<animate attributeName="r" dur="${rDur!.toFixed(1)}s" begin="${(-delay!).toFixed(1)}s" repeatCount="indefinite" values="2;${f(rMax!)}"/>` +
            `<animate attributeName="opacity" dur="${rDur!.toFixed(1)}s" begin="${(-delay!).toFixed(1)}s" repeatCount="indefinite" values="0.42;0"/>` +
            `</circle>`,
        )
        .join("")
    : "";

  // Render every real contribution day as a swimming fish sized strictly by count!
  const fishMarkup = sortedFish
    .map((day) => {
      const seed = hashStr(day.date);
      const rand = makeRng(seed);
      const ratio = day.count / maxCount;
      const scale = 0.34 + Math.pow(ratio, 0.55) * 1.42;
      const isBig = scale >= 0.88;
      const isPeak = day.level >= 4 || ratio >= 0.7;
      const pad = 16 + scale * 13;
      const swimPath = buildSwimPath(rand, pondX, pondX + pondW, pondY, pondY + pondH, pad, seed % 2 === 0);
      const dur = speedBase * (0.52 + ratio * 1.0) * (0.85 + rand() * 0.34);
      const begin = rand() * dur;
      const wagDur = 0.24 + ratio * 0.48;
      const colors = fishVariety(day.level, seed, fishPrimary, fishSecondary, fishTertiary);
      return renderKoiFish(day, scale, colors, swimPath, dur, begin, wagDur, animate, isBig, isPeak, seed);
    })
    .join("");

  // Clustered natural boulders along the stone bank perimeter
  const rocks = [
    renderRock(pondX + 18, pondY + 12, 14, 9, 0, true),
    renderRock(pondX + 34, pondY + 6, 10, 7, 1, false),
    renderRock(pondX + pondW - 22, pondY + 10, 16, 10, 1, true),
    renderRock(pondX + pondW - 44, pondY + 6, 10, 6.5, 2, false),
    renderRock(pondX + 20, pondY + pondH - 8, 15, 9, 2, true),
    renderRock(pondX + 42, pondY + pondH - 3, 11, 7, 0, false),
    renderRock(pondX + pondW - 20, pondY + pondH - 9, 17, 10, 0, true),
    renderRock(pondX + pondW - 46, pondY + pondH - 4, 12, 7.5, 1, false),
    renderRock(pondX + pondW * 0.54, pondY + 3, 13, 6.5, 1, true),
  ].join("");

  // Floating lily pads & multi-layer lotus flowers resting ABOVE the swimming fish
  const pads = [
    renderLilyPad(pondX + 44, pondY + 50, 16, 22, true, animate, 0),
    renderLilyPad(pondX + 66, pondY + 68, 10.5, -52, false, animate, 1.8),
    renderLilyPad(pondX + pondW - 52, pondY + pondH - 36, 18, 136, true, animate, 3.2),
    renderLilyPad(pondX + pondW - 76, pondY + pondH - 22, 11, 82, false, animate, 0.9),
    renderLilyPad(pondX + pondW - 58, pondY + 42, 13.5, -24, true, animate, 2.4),
  ].join("");

  return (
    defs +
    `<text x="16" y="22" fill="${fishPrimary}" font-family="${fontFamily}" font-size="10.2" font-weight="700">&gt; ${title}</text>` +
    `<text x="${f(w - 16)}" y="22" text-anchor="end" fill="${label}" font-family="${fontFamily}" font-size="9.5">${activeDays.length} fish · ${totalCount} commits</text>` +
    // Mossy garden rim behind the stone bank
    `<rect x="${pondX - 5}" y="${pondY - 5}" width="${pondW + 10}" height="${pondH + 10}" rx="${f(pondRx + 5)}" fill="url(#${bankGradId})" stroke="#334155" stroke-opacity="0.55" stroke-width="1"/>` +
    `<g clip-path="url(#${clipId})" data-contribution-pond="koi">` +
      `<rect x="${pondX}" y="${pondY}" width="${pondW}" height="${pondH}" rx="${f(pondRx)}" fill="url(#${waterGradId})"/>` +
      pebbles +
      reeds +
      caustics +
      ripples +
      `<g data-pond-fish-layer="true">${fishMarkup}</g>` +
      pads +
      // Diagonal sunlit water surface glare & subtle inner shadow edge
      `<rect x="${pondX}" y="${pondY}" width="${pondW}" height="${pondH}" rx="${f(pondRx)}" fill="url(#${sunShaftId})"/>` +
      `<rect x="${pondX}" y="${pondY}" width="${pondW}" height="${pondH}" rx="${f(pondRx)}" fill="none" stroke="#01090c" stroke-opacity="0.55" stroke-width="5"/>` +
    `</g>` +
    // Natural shoreline stones & bamboo spout overlapping the water rim for true 3D depth
    rocks +
    bambooSpout +
    `<text x="18" y="${h - 11}" fill="${label}" font-family="${fontFamily}" font-size="8.5" opacity="0.82">${activeDays.length} FISH / ${weeks.length} WEEKS (BIGGER COMMIT = BIGGER FISH)</text>` +
    `<text x="${Math.max(18, w - 148)}" y="${h - 11}" fill="${label}" font-family="${fontFamily}" font-size="8">SMALL</text>` +
    `<circle cx="${Math.max(48, w - 110)}" cy="${h - 14}" r="2.2" fill="${fishPrimary}"/>` +
    `<circle cx="${Math.max(58, w - 99)}" cy="${h - 14}" r="3.4" fill="${fishSecondary}"/>` +
    `<circle cx="${Math.max(70, w - 85)}" cy="${h - 14}" r="4.8" fill="${fishTertiary}"/>` +
    `<text x="${Math.max(82, w - 74)}" y="${h - 11}" fill="${label}" font-family="${fontFamily}" font-size="8">BIG</text>`
  );
}
