import type { GitHubProfileData } from "@/types/skin";
import type {
  DividerNode,
  LangBarNode,
  RepoCardNode,
  StatCardNode,
} from "@/types/scene";

const esc = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

function trunc(text: string, max: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}

function f(n: number): string {
  return Number.isFinite(n) ? n.toFixed(1) : "0";
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function spriteSvg(name: string, x: number, y: number, size: number, c1: string, c2: string): string {
  const seed = hashSeed(name);
  const n = 6;
  const pad = 4;
  const cell = (size - pad * 2) / n;
  const out = [
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="#070d11" stroke="${esc(c1)}" stroke-opacity="0.45"/>`,
  ];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n / 2; c++) {
      const bit = (seed >>> ((r * 3 + c) % 28)) & 3;
      if (bit !== 0) {
        const fill = bit & 1 ? c1 : c2;
        for (const mc of [c, n - 1 - c]) {
          out.push(
            `<rect x="${f(x + pad + mc * cell + 0.5)}" y="${f(y + pad + r * cell + 0.5)}" width="${f(cell - 1)}" height="${f(cell - 1)}" rx="1.1" fill="${esc(fill)}" opacity="${bit & 2 ? "0.95" : "0.62"}"/>`,
          );
        }
      }
    }
  }
  return out.join("");
}

function packetDot(
  path: string,
  dur: number,
  color: string,
  animate: boolean,
  r = 2.8,
  begin = 0,
): string {
  if (!animate) return "";
  return (
    `<circle r="${r}" fill="${esc(color)}">` +
    `<animateMotion dur="${dur.toFixed(2)}s" begin="${(-begin).toFixed(2)}s" repeatCount="indefinite" path="${path}"/>` +
    `</circle>`
  );
}

/** 10 unique PCB & sci-fi divider line variants. */
export function renderDividerSvg(
  node: DividerNode,
  opts: {
    id: string;
    width: number;
    height: number;
    speedMult: number;
    animate: boolean;
    defs: string[];
  },
): string {
  const { id, width: w, height: h, speedMult, animate, defs } = opts;
  const mid = h / 2;
  const c1 = node.strokeColor || "#34d399";
  const c2 = node.secondaryColor || "#38bdf8";
  const sw = Math.max(0.8, node.strokeWidth || 1.6);
  const spd = Math.max(0.6, node.packetSpeed / Math.max(0.2, speedMult));
  const lgid = `dv-${id}`;
  defs.push(
    `<linearGradient id="${lgid}" x1="0%" y1="0%" x2="100%" y2="0%">` +
      `<stop offset="0%" stop-color="${esc(c1)}" stop-opacity="0.18"/>` +
      `<stop offset="50%" stop-color="${esc(c2)}"/>` +
      `<stop offset="100%" stop-color="${esc(c1)}" stop-opacity="0.18"/>` +
    `</linearGradient>`,
  );

  const variant = node.variant ?? "pcb";

  if (variant === "bus_4") {
    const offsets = [-6, -2, 2, 6];
    const paths = offsets.map((dy, i) => {
      const y0 = mid + dy;
      const y1 = mid + dy + (i % 2 === 0 ? -3 : 3);
      return `M 0 ${f(y0)} L ${f(w * 0.24 - i * 8)} ${f(y0)} L ${f(w * 0.28 - i * 8)} ${f(y1)} L ${f(w * 0.72 + i * 8)} ${f(y1)} L ${f(w * 0.76 + i * 8)} ${f(y0)} L ${w} ${f(y0)}`;
    });
    const traces = paths
      .map(
        (d, i) =>
          `<path d="${d}" fill="none" stroke="${i % 2 === 0 ? esc(c1) : esc(c2)}" stroke-opacity="${(0.45 + (i % 2) * 0.35).toFixed(2)}" stroke-width="${f(Math.max(0.9, sw * 0.72))}"/>`,
      )
      .join("");
    const vias = [0.24, 0.36, 0.64, 0.76]
      .map(
        (fx, i) =>
          `<circle cx="${f(w * fx)}" cy="${f(mid + (i % 2 === 0 ? -6 : 6))}" r="2.2" fill="#0d1117" stroke="${i % 2 === 0 ? esc(c1) : esc(c2)}" stroke-width="1.1"/>`,
      )
      .join("");
    const pkts = node.showPackets
      ? packetDot(paths[0]!, spd, c1, animate, 2.3, 0) +
        packetDot(paths[2]!, spd * 1.25, c2, animate, 2.3, spd * 0.4) +
        packetDot(paths[3]!, spd * 0.85, c1, animate, 2.0, spd * 0.7)
      : "";
    return `<g data-divider-variant="bus_4">${traces}${vias}${pkts}</g>`;
  }

  if (variant === "circuit_nodes") {
    const cx = w / 2;
    const chipW = Math.min(46, Math.max(28, w * 0.08));
    const chipH = Math.min(18, Math.max(12, h * 0.68));
    const left1 = `M 0 ${f(mid - 3)} L ${f(cx - chipW / 2 - 18)} ${f(mid - 3)} L ${f(cx - chipW / 2)} ${f(mid - 4)}`;
    const left2 = `M 0 ${f(mid + 4)} L ${f(cx - chipW / 2 - 12)} ${f(mid + 4)} L ${f(cx - chipW / 2)} ${f(mid + 4)}`;
    const right1 = `M ${f(cx + chipW / 2)} ${f(mid - 4)} L ${f(cx + chipW / 2 + 18)} ${f(mid - 3)} L ${w} ${f(mid - 3)}`;
    const right2 = `M ${f(cx + chipW / 2)} ${f(mid + 4)} L ${f(cx + chipW / 2 + 12)} ${f(mid + 4)} L ${w} ${f(mid + 4)}`;
    const pins = [-6, 0, 6]
      .map(
        (dx) =>
          `<line x1="${f(cx + dx)}" y1="${f(mid - chipH / 2 - 3)}" x2="${f(cx + dx)}" y2="${f(mid - chipH / 2)}" stroke="${esc(c2)}" stroke-width="1.3"/>` +
          `<line x1="${f(cx + dx)}" y1="${f(mid + chipH / 2)}" x2="${f(cx + dx)}" y2="${f(mid + chipH / 2 + 3)}" stroke="${esc(c2)}" stroke-width="1.3"/>`,
      )
      .join("");
    const led = animate
      ? `<circle cx="${f(cx - chipW / 4)}" cy="${f(mid)}" r="2" fill="${esc(c1)}"><animate attributeName="opacity" dur="1.4s" repeatCount="indefinite" values="0.25;1;0.25"/></circle>`
      : `<circle cx="${f(cx - chipW / 4)}" cy="${f(mid)}" r="2" fill="${esc(c1)}"/>`;
    return (
      `<g data-divider-variant="circuit_nodes">` +
        `<path d="${left1} ${right1}" fill="none" stroke="url(#${lgid})" stroke-width="${f(sw)}"/>` +
        `<path d="${left2} ${right2}" fill="none" stroke="${esc(c2)}" stroke-opacity="0.45" stroke-width="${f(Math.max(0.8, sw * 0.7))}"/>` +
        pins +
        `<rect x="${f(cx - chipW / 2)}" y="${f(mid - chipH / 2)}" width="${f(chipW)}" height="${f(chipH)}" rx="3" fill="#0b1518" stroke="${esc(c1)}" stroke-width="1.2"/>` +
        led +
        `<rect x="${f(cx)}" y="${f(mid - 1.5)}" width="${f(chipW / 3)}" height="3" rx="1" fill="${esc(c2)}" opacity="0.65"/>` +
        (node.showPackets
          ? packetDot(`M 0 ${f(mid - 3)} L ${w} ${f(mid - 3)}`, spd, c1, animate, 2.5) +
            packetDot(`M ${w} ${f(mid + 4)} L 0 ${f(mid + 4)}`, spd * 1.15, c2, animate, 2.2, spd * 0.5)
          : "") +
      `</g>`
    );
  }

  if (variant === "double_rail") {
    const topD = `M 0 ${f(mid - 5)} L ${f(w * 0.18)} ${f(mid - 5)} L ${f(w * 0.22)} ${f(mid - 1)} L ${f(w * 0.78)} ${f(mid - 1)} L ${f(w * 0.82)} ${f(mid - 5)} L ${w} ${f(mid - 5)}`;
    const botD = `M ${w} ${f(mid + 5)} L ${f(w * 0.82)} ${f(mid + 5)} L ${f(w * 0.78)} ${f(mid + 1)} L ${f(w * 0.22)} ${f(mid + 1)} L ${f(w * 0.18)} ${f(mid + 5)} L 0 ${f(mid + 5)}`;
    const bridges = [0.28, 0.42, 0.58, 0.72]
      .map((fx) => `<line x1="${f(w * fx)}" y1="${f(mid - 1)}" x2="${f(w * fx + 8)}" y2="${f(mid + 1)}" stroke="${esc(c2)}" stroke-opacity="0.55" stroke-width="1"/>`)
      .join("");
    return (
      `<g data-divider-variant="double_rail">` +
        `<path d="${topD}" fill="none" stroke="url(#${lgid})" stroke-width="${f(sw)}"/>` +
        `<path d="${botD}" fill="none" stroke="${esc(c2)}" stroke-opacity="0.55" stroke-width="${f(sw)}"/>` +
        bridges +
        (node.showPackets
          ? packetDot(topD, spd, c1, animate, 2.7) + packetDot(botD, spd * 1.1, c2, animate, 2.7, spd * 0.35)
          : "") +
      `</g>`
    );
  }

  if (variant === "zigzag_pulse") {
    const amp = Math.max(4, Math.min(11, h * 0.4));
    const ecg = [
      `M 0 ${f(mid)}`,
      `L ${f(w * 0.36)} ${f(mid)}`,
      `L ${f(w * 0.39)} ${f(mid - amp * 0.3)}`,
      `L ${f(w * 0.42)} ${f(mid + amp * 0.25)}`,
      `L ${f(w * 0.46)} ${f(mid - amp)}`,
      `L ${f(w * 0.5)} ${f(mid + amp * 0.85)}`,
      `L ${f(w * 0.54)} ${f(mid - amp * 0.45)}`,
      `L ${f(w * 0.58)} ${f(mid)}`,
      `L ${w} ${f(mid)}`,
    ].join(" ");
    return (
      `<g data-divider-variant="zigzag_pulse">` +
        `<path d="${ecg}" fill="none" stroke="${esc(c1)}" stroke-opacity="0.24" stroke-width="${f(sw * 2.4)}" stroke-linejoin="round"/>` +
        `<path d="${ecg}" fill="none" stroke="url(#${lgid})" stroke-width="${f(sw)}" stroke-linejoin="round" stroke-linecap="round"/>` +
        (node.showPackets ? packetDot(ecg, spd, c2, animate, 3.0) : "") +
      `</g>`
    );
  }

  if (variant === "waveform") {
    const amp = Math.max(3, Math.min(9, h * 0.34));
    const steps = 44;
    const waveA = Array.from({ length: steps + 1 }, (_, i) => {
      const x = (i / steps) * w;
      const y = mid + Math.sin((i / steps) * Math.PI * 8) * amp;
      return `${i === 0 ? "M" : "L"} ${f(x)} ${f(y)}`;
    }).join(" ");
    const waveB = Array.from({ length: steps + 1 }, (_, i) => {
      const x = (i / steps) * w;
      const y = mid + Math.sin((i / steps) * Math.PI * 8 + Math.PI) * amp * 0.55;
      return `${i === 0 ? "M" : "L"} ${f(x)} ${f(y)}`;
    }).join(" ");
    return (
      `<g data-divider-variant="waveform">` +
        `<path d="${waveB}" fill="none" stroke="${esc(c2)}" stroke-opacity="0.4" stroke-width="${f(Math.max(0.8, sw * 0.7))}"/>` +
        `<path d="${waveA}" fill="none" stroke="url(#${lgid})" stroke-width="${f(sw)}"/>` +
        (node.showPackets ? packetDot(waveA, spd, c1, animate, 2.8) : "") +
      `</g>`
    );
  }

  if (variant === "fiber_optic") {
    const lanes = [
      [mid - 4, c1, 0.9, 0.8],
      [mid, c2, 1.0, 1.0],
      [mid + 4, c1, 0.7, 1.3],
    ] as const;
    const body = lanes
      .map(([ly, col, mult, op], i) => {
        const d = `M 0 ${f(ly)} L ${w} ${f(ly)}`;
        const streak = animate
          ? `<rect x="-80" y="${f(ly - 1.2)}" width="${f(Math.max(48, w * 0.14))}" height="2.4" rx="1.2" fill="${esc(col)}" opacity="${op}">` +
            `<animate attributeName="x" dur="${(spd * mult).toFixed(2)}s" begin="${(-i * 0.7).toFixed(2)}s" repeatCount="indefinite" values="-90;${w + 10}"/>` +
            `</rect>`
          : "";
        return `<path d="${d}" stroke="${esc(col)}" stroke-opacity="0.22" stroke-width="1"/>${streak}`;
      })
      .join("");
    const diamonds = [0.15, 0.5, 0.85]
      .map(
        (fx) =>
          `<polygon points="${f(w * fx)},${f(mid - 5)} ${f(w * fx + 5)},${f(mid)} ${f(w * fx)},${f(mid + 5)} ${f(w * fx - 5)},${f(mid)}" fill="#0d1117" stroke="${esc(c2)}" stroke-width="1.2"/>`,
      )
      .join("");
    return `<g data-divider-variant="fiber_optic">${body}${diamonds}</g>`;
  }

  if (variant === "hex_link") {
    const dLine = `M 0 ${f(mid)} L ${w} ${f(mid)}`;
    const nodePositions = [0.14, 0.32, 0.5, 0.68, 0.86];
    const hexes = nodePositions
      .map((fx, i) => {
        const cx = w * fx;
        const rr = i === 2 ? 7 : 5;
        const pts = Array.from({ length: 6 }, (_, k) => {
          const ang = (k / 6) * Math.PI * 2;
          return `${f(cx + Math.cos(ang) * rr)},${f(mid + Math.sin(ang) * rr)}`;
        }).join(" ");
        return `<polygon points="${pts}" fill="#0d1117" stroke="${i % 2 === 0 ? esc(c1) : esc(c2)}" stroke-width="1.3"/><circle cx="${f(cx)}" cy="${f(mid)}" r="${i === 2 ? "2.4" : "1.5"}" fill="${i % 2 === 0 ? esc(c2) : esc(c1)}"/>`;
      })
      .join("");
    return (
      `<g data-divider-variant="hex_link">` +
        `<path d="${dLine}" fill="none" stroke="url(#${lgid})" stroke-width="${f(sw)}"/>` +
        hexes +
        (node.showPackets ? packetDot(dLine, spd, c1, animate, 2.6) : "") +
      `</g>`
    );
  }

  // Legacy variants: "pcb", "straight", "dashed"
  const dPath =
    variant === "pcb"
      ? `M 0 ${mid - 3} L ${w * 0.22} ${mid - 3} L ${w * 0.24} ${mid + 4} L ${w * 0.44} ${mid + 4} L ${w * 0.46} ${mid - 3} L ${w * 0.54} ${mid - 3} L ${w * 0.56} ${mid + 4} L ${w * 0.76} ${mid + 4} L ${w * 0.78} ${mid - 3} L ${w} ${mid - 3}`
      : `M 0 ${mid} L ${w} ${mid}`;
  return (
    `<g data-divider-variant="${variant}">` +
      `<path d="${dPath}" fill="none" stroke="url(#${lgid})" stroke-width="${f(sw)}" ${variant === "dashed" ? 'stroke-dasharray="6 5"' : ""}/>` +
      (variant === "pcb"
        ? `<circle cx="${f(w * 0.22)}" cy="${f(mid - 3)}" r="2.6" fill="#0d1117" stroke="${esc(c1)}" stroke-width="1.2"/>` +
          `<circle cx="${f(w * 0.78)}" cy="${f(mid - 3)}" r="2.6" fill="#0d1117" stroke="${esc(c2)}" stroke-width="1.2"/>`
        : "") +
      (node.showPackets ? packetDot(dPath, spd, c1, animate, 3.0) : "") +
    `</g>`
  );
}

/** 6 unique GitHub repository showcase card variants. */
export function renderRepoCardSvg(
  node: RepoCardNode,
  stats: GitHubProfileData,
  opts: { id: string; width: number; height: number; r: number; fillRef: string; strokeAttr: string; defs: string[] },
): string {
  const { id, width: w, height: h, r, fillRef, strokeAttr, defs } = opts;
  const repo = stats.topRepos[node.repoIndex] || stats.topRepos[0] || {
    name: "Project",
    description: "Live GitHub repository card.",
    url: "https://github.com",
    language: "TypeScript",
    stars: 0,
    forks: 0,
    pushedAt: "active",
  };
  const variant = node.variant ?? "classic";
  const font = esc(node.fontFamily);
  const ac = esc(node.accentColor);
  const ttl = esc(node.titleColor);
  const dsc = esc(node.descColor);
  const meta = esc(node.metaColor);
  const nameSize = repo.name.length > 20 ? 13 : 15;

  if (variant === "terminal") {
    const clip = `rct-${id}`;
    defs.push(`<clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`);
    return (
      `<g data-repo-variant="terminal">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<g clip-path="url(#${clip})">` +
          `<rect x="0" y="0" width="${w}" height="24" fill="#050b10" opacity="0.88"/>` +
          `<circle cx="13" cy="12" r="3.4" fill="#ff5f56"/><circle cx="24" cy="12" r="3.4" fill="#ffbd2e"/><circle cx="35" cy="12" r="3.4" fill="#27c93f"/>` +
          `<text x="${f(w - 12)}" y="15.5" text-anchor="end" fill="${meta}" font-family="${font}" font-size="9">~/repos/${esc(trunc(repo.name, 18))}</text>` +
          `<line x1="0" y1="24" x2="${w}" y2="24" stroke="${esc(node.borderColor)}" stroke-opacity="0.6" stroke-width="0.8"/>` +
        `</g>` +
        `<text x="14" y="45" fill="${ac}" font-family="${font}" font-size="11.5" font-weight="700">$ git show</text>` +
        `<text x="86" y="45" fill="${ttl}" font-family="${font}" font-size="12.5" font-weight="800">${esc(trunc(repo.name, 22))}</text>` +
        `<text x="14" y="67" fill="${dsc}" font-family="${font}" font-size="10.2">// ${esc(trunc(repo.description, 48))}</text>` +
        `<rect x="14" y="${f(h - 32)}" width="${f(w - 28)}" height="21" rx="5" fill="#061015" stroke="${esc(node.borderColor)}" stroke-opacity="0.5"/>` +
        `<text x="22" y="${f(h - 18)}" fill="${ac}" font-family="${font}" font-size="9.5" font-weight="700">[${esc(repo.language)}]</text>` +
        `<text x="${f(w - 22)}" y="${f(h - 18)}" text-anchor="end" fill="${meta}" font-family="${font}" font-size="9.5">★ ${repo.stars} · ⑂ ${repo.forks} · ${esc(repo.pushedAt)}</text>` +
      `</g>`
    );
  }

  if (variant === "blueprint") {
    const pid = `rcbp-${id}`;
    defs.push(
      `<pattern id="${pid}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M 16 0 L 0 0 0 16" fill="none" stroke="${ac}" stroke-opacity="0.12" stroke-width="0.6"/></pattern>`,
    );
    return (
      `<g data-repo-variant="blueprint">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="url(#${pid})"/>` +
        `<path d="M 0 12 L 0 0 L 12 0 M ${w - 12} 0 L ${w} 0 L ${w} 12 M 0 ${h - 12} L 0 ${h} L 12 ${h} M ${w - 12} ${h} L ${w} ${h} L ${w} ${h - 12}" fill="none" stroke="${ac}" stroke-width="1.6"/>` +
        `<rect x="14" y="12" width="58" height="16" rx="3" fill="none" stroke="${ac}" stroke-width="1"/>` +
        `<text x="43" y="23" text-anchor="middle" fill="${ac}" font-family="${font}" font-size="8.5" font-weight="700">REPO-0${node.repoIndex + 1}</text>` +
        `<text x="${f(w - 14)}" y="23" text-anchor="end" fill="${meta}" font-family="${font}" font-size="9">${esc(repo.pushedAt)}</text>` +
        `<text x="14" y="52" fill="${ttl}" font-family="${font}" font-size="${nameSize}" font-weight="800">${esc(trunc(repo.name, 26))}</text>` +
        `<text x="14" y="72" fill="${dsc}" font-family="${font}" font-size="10.4">${esc(trunc(repo.description, 52))}</text>` +
        `<line x1="14" y1="${f(h - 32)}" x2="${f(w - 14)}" y2="${f(h - 32)}" stroke="${ac}" stroke-opacity="0.35" stroke-dasharray="3 3"/>` +
        `<text x="14" y="${f(h - 13)}" fill="${ac}" font-family="${font}" font-size="9.8" font-weight="700">LANG: ${esc(repo.language.toUpperCase())}</text>` +
        `<text x="${f(w - 14)}" y="${f(h - 13)}" text-anchor="end" fill="${ttl}" font-family="${font}" font-size="10" font-weight="700">★ ${repo.stars}   ⑂ ${repo.forks}</text>` +
      `</g>`
    );
  }

  if (variant === "minimal") {
    return (
      `<g data-repo-variant="minimal">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<rect x="0" y="14" width="4" height="${f(Math.max(20, h - 28))}" rx="2" fill="${ac}"/>` +
        `<text x="20" y="34" fill="${ttl}" font-family="${font}" font-size="${nameSize + 2}" font-weight="800">${esc(trunc(repo.name, 26))}</text>` +
        `<text x="20" y="57" fill="${dsc}" font-family="${font}" font-size="11">${esc(trunc(repo.description, 56))}</text>` +
        `<text x="20" y="${f(h - 16)}" fill="${meta}" font-family="${font}" font-size="10">${esc(repo.language)}  ·  updated ${esc(repo.pushedAt)}</text>` +
        `<text x="${f(w - 18)}" y="${f(h - 16)}" text-anchor="end" fill="${ac}" font-family="${font}" font-size="10.5" font-weight="700">★ ${repo.stars}  ⑂ ${repo.forks}  ↗</text>` +
      `</g>`
    );
  }

  if (variant === "spotlight") {
    const gid = `rcs-${id}`;
    defs.push(
      `<radialGradient id="${gid}" cx="85%" cy="18%" r="68%"><stop offset="0%" stop-color="${ac}" stop-opacity="0.28"/><stop offset="100%" stop-color="${ac}" stop-opacity="0"/></radialGradient>`,
    );
    const pillW = Math.max(58, repo.language.length * 6.5 + 20);
    return (
      `<g data-repo-variant="spotlight">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="url(#${gid})"/>` +
        `<rect x="16" y="14" width="${f(pillW)}" height="18" rx="9" fill="${ac}" fill-opacity="0.18" stroke="${ac}" stroke-opacity="0.5"/>` +
        `<text x="${f(16 + pillW / 2)}" y="26.5" text-anchor="middle" fill="${ac}" font-family="${font}" font-size="9.5" font-weight="700">${esc(repo.language)}</text>` +
        `<text x="${f(w - 16)}" y="26.5" text-anchor="end" fill="${ttl}" font-family="${font}" font-size="12" font-weight="800">★ ${repo.stars}</text>` +
        `<text x="16" y="60" fill="${ttl}" font-family="${font}" font-size="${nameSize + 2}" font-weight="800">${esc(trunc(repo.name, 26))}</text>` +
        `<text x="16" y="81" fill="${dsc}" font-family="${font}" font-size="10.8">${esc(trunc(repo.description, 52))}</text>` +
        `<rect x="16" y="${f(h - 14)}" width="${f(w - 32)}" height="3" rx="1.5" fill="#1e293b"/>` +
        `<rect x="16" y="${f(h - 14)}" width="${f(Math.max(24, (w - 32) * Math.min(1, 0.25 + repo.stars / 120)))}" height="3" rx="1.5" fill="${ac}"/>` +
      `</g>`
    );
  }

  if (variant === "split_stats") {
    const splitX = Math.max(w * 0.68, w - 110);
    return (
      `<g data-repo-variant="split_stats">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<line x1="${f(splitX)}" y1="12" x2="${f(splitX)}" y2="${f(h - 12)}" stroke="${esc(node.borderColor)}" stroke-opacity="0.6" stroke-width="1"/>` +
        (node.showSprite ? spriteSvg(repo.name, 14, 16, 36, node.accentColor, "#38bdf8") : "") +
        `<text x="${node.showSprite ? 60 : 16}" y="32" fill="${ttl}" font-family="${font}" font-size="${nameSize}" font-weight="800">${esc(trunc(repo.name, 19))}</text>` +
        `<text x="${node.showSprite ? 60 : 16}" y="47" fill="${ac}" font-family="${font}" font-size="9.5" font-weight="700">● ${esc(repo.language)}</text>` +
        `<text x="16" y="${f(Math.min(h - 18, 78))}" fill="${dsc}" font-family="${font}" font-size="10.5">${esc(trunc(repo.description, 38))}</text>` +
        `<text x="16" y="${f(h - 14)}" fill="${meta}" font-family="${font}" font-size="9">updated ${esc(repo.pushedAt)}</text>` +
        `<text x="${f(splitX + (w - splitX) / 2)}" y="${f(h * 0.36)}" text-anchor="middle" fill="${ttl}" font-family="${font}" font-size="18" font-weight="800">${repo.stars}</text>` +
        `<text x="${f(splitX + (w - splitX) / 2)}" y="${f(h * 0.49)}" text-anchor="middle" fill="${ac}" font-family="${font}" font-size="8.5" font-weight="700">★ STARS</text>` +
        `<text x="${f(splitX + (w - splitX) / 2)}" y="${f(h * 0.76)}" text-anchor="middle" fill="${ttl}" font-family="${font}" font-size="15" font-weight="700">${repo.forks}</text>` +
        `<text x="${f(splitX + (w - splitX) / 2)}" y="${f(h * 0.89)}" text-anchor="middle" fill="${meta}" font-family="${font}" font-size="8.5" font-weight="700">⑂ FORKS</text>` +
      `</g>`
    );
  }

  // Legacy default: "classic"
  const sprite = node.showSprite ? spriteSvg(repo.name, 14, 14, 42, node.accentColor, "#38bdf8") : "";
  const textX = node.showSprite ? 68 : 16;
  return (
    `<g data-repo-variant="classic">` +
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      `<rect x="14" y="0" width="58" height="2.4" rx="1.2" fill="${ac}"/>` +
      sprite +
      `<text x="${textX}" y="32" fill="${ttl}" font-family="${font}" font-size="${nameSize}" font-weight="700">${esc(trunc(repo.name, 26))}</text>` +
      `<text x="${textX}" y="48" fill="${meta}" font-family="${font}" font-size="9.5">updated ${esc(repo.pushedAt)}</text>` +
      `<text x="16" y="${f(Math.min(h - 36, 78))}" fill="${dsc}" font-family="${font}" font-size="11">${esc(trunc(repo.description, 56))}</text>` +
      `<line x1="16" y1="${f(h - 28)}" x2="${f(w - 16)}" y2="${f(h - 28)}" stroke="${esc(node.borderColor)}" stroke-opacity="0.6" stroke-width="0.8"/>` +
      `<text x="16" y="${f(h - 11)}" fill="${ttl}" font-family="${font}" font-size="10" font-weight="600">● ${esc(repo.language)}</text>` +
      `<text x="${f(w - 16)}" y="${f(h - 11)}" text-anchor="end" fill="${meta}" font-family="${font}" font-size="10">★ ${repo.stars}  ⑂ ${repo.forks}  ↗</text>` +
    `</g>`
  );
}

/** 6 unique language distribution chart variants. */
export function renderLangBarSvg(
  node: LangBarNode,
  stats: GitHubProfileData,
  opts: { id: string; width: number; height: number; r: number; fillRef: string; strokeAttr: string; defs: string[] },
): string {
  const { id, width: w, height: h, r, fillRef, strokeAttr, defs } = opts;
  const langs = stats.languages.slice(0, 6);
  const total = langs.reduce((a, l) => a + l.percentage, 0) || 100;
  const variant = node.variant ?? "bar";
  const font = esc(node.fontFamily);
  const lbl = esc(node.labelColor);
  const header = node.title
    ? `<text x="14" y="21" fill="${lbl}" font-family="${font}" font-size="9.5" font-weight="700" letter-spacing="0.6">${esc(node.title)}</text>`
    : "";

  if (variant === "donut") {
    const rad = Math.max(18, Math.min(34, (h - (node.title ? 40 : 20)) * 0.44));
    const cx = 18 + rad + 6;
    const cy = (node.title ? 26 : 6) + (h - (node.title ? 30 : 12)) / 2;
    const circ = 2 * Math.PI * rad;
    let offset = 0;
    const arcs = langs
      .map((l) => {
        const seg = (l.percentage / total) * circ;
        const el = `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rad)}" fill="none" stroke="${l.color}" stroke-width="${f(Math.max(6, rad * 0.34))}" stroke-dasharray="${f(seg)} ${f(circ)}" stroke-dashoffset="${f(-offset)}" transform="rotate(-90 ${f(cx)} ${f(cy)})"/>`;
        offset += seg;
        return el;
      })
      .join("");
    const top = langs[0];
    const legX = cx + rad + 26;
    const legW = Math.max(80, w - legX - 16);
    const cols = legW > 240 ? 2 : 1;
    const colW = legW / cols;
    const leg = node.showLegend
      ? langs
          .map((l, i) => {
            const cIdx = i % cols;
            const rIdx = Math.floor(i / cols);
            const lx = legX + cIdx * colW;
            const ly = (node.title ? 36 : 18) + rIdx * 17;
            if (ly > h - 8) return "";
            return (
              `<circle cx="${f(lx + 4)}" cy="${f(ly)}" r="3.2" fill="${l.color}"/>` +
              `<text x="${f(lx + 12)}" y="${f(ly + 3.5)}" fill="${lbl}" font-family="${font}" font-size="9.8" font-weight="600">${esc(trunc(l.name, 12))} ${l.percentage}%</text>`
            );
          })
          .join("")
      : "";
    return (
      `<g data-lang-variant="donut">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        header +
        `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rad)}" fill="none" stroke="#142026" stroke-width="${f(Math.max(6, rad * 0.34))}"/>` +
        arcs +
        `<text x="${f(cx)}" y="${f(cy + 3)}" text-anchor="middle" fill="${lbl}" font-family="${font}" font-size="${rad > 26 ? 10.5 : 8.5}" font-weight="800">${top ? `${top.percentage}%` : "0%"}</text>` +
        leg +
      `</g>`
    );
  }

  if (variant === "bars_list") {
    const startY = node.title ? 30 : 12;
    const rowH = Math.max(11, Math.min(20, (h - startY - 8) / Math.max(1, langs.length)));
    const barLeft = Math.min(110, w * 0.25);
    const barW = Math.max(40, w - barLeft - 54);
    const rows = langs
      .map((l, i) => {
        const y = startY + i * rowH;
        const pct = Math.max(2, (l.percentage / total) * 100);
        const bh = Math.max(5, Math.min(node.barHeight || 9, rowH - 5));
        return (
          `<text x="14" y="${f(y + bh * 0.85)}" fill="${lbl}" font-family="${font}" font-size="9.2" font-weight="600">${esc(trunc(l.name, 12))}</text>` +
          `<rect x="${f(barLeft)}" y="${f(y)}" width="${f(barW)}" height="${f(bh)}" rx="${f(bh / 2)}" fill="#0a1216" stroke="#1e2d33" stroke-width="0.6"/>` +
          `<rect x="${f(barLeft)}" y="${f(y)}" width="${f(Math.max(4, (pct / 100) * barW))}" height="${f(bh)}" rx="${f(bh / 2)}" fill="${l.color}"/>` +
          `<text x="${f(w - 14)}" y="${f(y + bh * 0.85)}" text-anchor="end" fill="${lbl}" font-family="${font}" font-size="9" font-weight="700">${l.percentage}%</text>`
        );
      })
      .join("");
    return (
      `<g data-lang-variant="bars_list">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        header +
        rows +
      `</g>`
    );
  }

  if (variant === "pills") {
    const startY = node.title ? 30 : 12;
    const cols = w < 300 ? 2 : 3;
    const gap = 8;
    const chipW = (w - 28 - gap * (cols - 1)) / cols;
    const chipH = Math.max(22, Math.min(30, (h - startY - 12 - gap) / Math.ceil(Math.max(1, langs.length) / cols)));
    const chips = langs
      .map((l, i) => {
        const cx = 14 + (i % cols) * (chipW + gap);
        const cy = startY + Math.floor(i / cols) * (chipH + gap);
        return (
          `<rect x="${f(cx)}" y="${f(cy)}" width="${f(chipW)}" height="${f(chipH)}" rx="7" fill="${l.color}" fill-opacity="0.14" stroke="${l.color}" stroke-opacity="0.45" stroke-width="0.9"/>` +
          `<circle cx="${f(cx + 11)}" cy="${f(cy + chipH / 2)}" r="3.2" fill="${l.color}"/>` +
          `<text x="${f(cx + 20)}" y="${f(cy + chipH / 2 + 3.4)}" fill="${lbl}" font-family="${font}" font-size="9.5" font-weight="700">${esc(trunc(l.name, 9))}</text>` +
          `<text x="${f(cx + chipW - 8)}" y="${f(cy + chipH / 2 + 3.4)}" text-anchor="end" fill="${l.color}" font-family="${font}" font-size="9.5" font-weight="800">${l.percentage}%</text>`
        );
      })
      .join("");
    return (
      `<g data-lang-variant="pills">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        header +
        chips +
      `</g>`
    );
  }

  if (variant === "vertical_cols") {
    const startY = node.title ? 34 : 18;
    const baseY = h - 22;
    const maxH = Math.max(16, baseY - startY - 8);
    const maxPct = Math.max(1, ...langs.map((l) => l.percentage));
    const slotW = (w - 28) / Math.max(1, langs.length);
    const colW = Math.min(34, slotW * 0.54);
    const colsSvg = langs
      .map((l, i) => {
        const cx = 14 + i * slotW + (slotW - colW) / 2;
        const bh = Math.max(5, (l.percentage / maxPct) * maxH);
        const by = baseY - bh;
        return (
          `<rect x="${f(cx)}" y="${f(startY)}" width="${f(colW)}" height="${f(maxH)}" rx="4" fill="#0d171c" opacity="0.65"/>` +
          `<rect x="${f(cx)}" y="${f(by)}" width="${f(colW)}" height="${f(bh)}" rx="4" fill="${l.color}"/>` +
          `<text x="${f(cx + colW / 2)}" y="${f(Math.max(startY - 2, by - 4))}" text-anchor="middle" fill="${lbl}" font-family="${font}" font-size="8.2" font-weight="700">${l.percentage}%</text>` +
          `<text x="${f(cx + colW / 2)}" y="${f(h - 8)}" text-anchor="middle" fill="${lbl}" font-family="${font}" font-size="8.2">${esc(trunc(l.name, 6))}</text>`
        );
      })
      .join("");
    return (
      `<g data-lang-variant="vertical_cols">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        header +
        colsSvg +
      `</g>`
    );
  }

  if (variant === "radar") {
    const radLangs = langs.length >= 3 ? langs : [...langs, { name: "Other", percentage: 10, count: 1, color: "#64748b" }, { name: "Misc", percentage: 10, count: 1, color: "#94a3b8" }].slice(0, 3);
    const n = radLangs.length;
    const rad = Math.max(18, Math.min(34, (h - (node.title ? 40 : 20)) * 0.4));
    const cx = w * 0.3;
    const cy = (node.title ? 24 : 8) + (h - (node.title ? 28 : 14)) / 2;
    const maxPct = Math.max(1, ...radLangs.map((l) => l.percentage));
    const web = [0.5, 1]
      .map((s) => {
        const pts = Array.from({ length: n }, (_, i) => {
          const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
          return `${f(cx + Math.cos(a) * rad * s)},${f(cy + Math.sin(a) * rad * s)}`;
        }).join(" ");
        return `<polygon points="${pts}" fill="none" stroke="#334155" stroke-opacity="0.65" stroke-width="0.8"/>`;
      })
      .join("");
    const axes = radLangs
      .map((_, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        return `<line x1="${f(cx)}" y1="${f(cy)}" x2="${f(cx + Math.cos(a) * rad)}" y2="${f(cy + Math.sin(a) * rad)}" stroke="#334155" stroke-opacity="0.55" stroke-width="0.7"/>`;
      })
      .join("");
    const dataPts = radLangs
      .map((l, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const rr = Math.max(4, (l.percentage / maxPct) * rad);
        return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as const;
      });
    const polyPts = dataPts.map(([px, py]) => `${f(px)},${f(py)}`).join(" ");
    const accent = radLangs[0]?.color || "#34d399";
    const dots = dataPts
      .map(([px, py], i) => `<circle cx="${f(px)}" cy="${f(py)}" r="2.6" fill="${radLangs[i]!.color}"/>`)
      .join("");
    const legX = Math.max(cx + rad + 26, w * 0.56);
    const leg = node.showLegend
      ? radLangs
          .map((l, i) => {
            const ly = (node.title ? 34 : 18) + i * 13;
            if (ly > h - 6) return "";
            return (
              `<circle cx="${f(legX)}" cy="${f(ly)}" r="2.8" fill="${l.color}"/>` +
              `<text x="${f(legX + 8)}" y="${f(ly + 3.2)}" fill="${lbl}" font-family="${font}" font-size="9">${esc(trunc(l.name, 11))} ${l.percentage}%</text>`
            );
          })
          .join("")
      : "";
    return (
      `<g data-lang-variant="radar">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        header +
        web +
        axes +
        `<polygon points="${polyPts}" fill="${accent}" fill-opacity="0.28" stroke="${accent}" stroke-width="1.5"/>` +
        dots +
        leg +
      `</g>`
    );
  }

  // Legacy default: "bar"
  const bw = w - 28;
  const by = node.title ? 30 : 12;
  const clip = `lb-${id}`;
  defs.push(
    `<clipPath id="${clip}"><rect x="14" y="${by}" width="${bw}" height="${node.barHeight}" rx="${node.barHeight / 2}"/></clipPath>`,
  );
  let cx = 14;
  const segs = langs
    .map((l, i) => {
      const sw = i === langs.length - 1 ? 14 + bw - cx : (l.percentage / total) * bw;
      const s = `<rect x="${f(cx)}" y="${by}" width="${f(Math.max(2, sw - 1.5))}" height="${node.barHeight}" fill="${l.color}"/>`;
      cx += sw;
      return s;
    })
    .join("");
  const lCols = bw < 380 ? 2 : bw < 560 ? 3 : Math.max(1, langs.length);
  const lStep = bw / lCols;
  const shortLang = (nm: string) =>
    bw < 380 && nm.length > 8 ? nm.replace("JavaScript", "JS").replace("TypeScript", "TS").slice(0, 9) : nm;
  const legend = node.showLegend
    ? langs
        .map((l, i) => {
          const colIdx = i % lCols;
          const rowIdx = Math.floor(i / lCols);
          const lx = 14 + colIdx * lStep;
          const ly = by + node.barHeight + 17 + rowIdx * 15;
          return (
            `<circle cx="${f(lx + 4)}" cy="${ly}" r="3.1" fill="${l.color}"/>` +
            `<text x="${f(lx + 11)}" y="${f(ly + 3.5)}" fill="${lbl}" font-family="${font}" font-size="${bw < 380 ? 9.2 : 10}" font-weight="600">${esc(shortLang(l.name))} ${l.percentage}%</text>`
          );
        })
        .join("")
    : "";
  return (
    `<g data-lang-variant="bar">` +
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      header +
      `<rect x="14" y="${by}" width="${bw}" height="${node.barHeight}" rx="${node.barHeight / 2}" fill="#0a1216" stroke="#1e2d33"/>` +
      `<g clip-path="url(#${clip})">${segs}</g>${legend}` +
    `</g>`
  );
}

/** 7 unique live GitHub stat/data card variants. */
export function renderStatCardSvg(
  node: StatCardNode,
  stats: GitHubProfileData,
  opts: {
    id: string;
    width: number;
    height: number;
    r: number;
    fillRef: string;
    strokeAttr: string;
    defs: string[];
    replaceVars: (text: string) => string;
  },
): string {
  const { id, width: w, height: h, r, fillRef, strokeAttr, defs, replaceVars } = opts;
  const metricRaw: Record<string, number> = {
    contributions: stats.totalContributions,
    public_repos: stats.publicRepos,
    own_repos: stats.ownRepos,
    best_streak: stats.bestStreak,
    current_streak: stats.currentStreak,
    stars: stats.totalStars,
    forks: stats.totalForks,
    followers: stats.followers,
    active_days: stats.activeDays,
  };
  const metricCap: Record<string, number> = {
    contributions: 1200,
    public_repos: 100,
    own_repos: 80,
    best_streak: 120,
    current_streak: 60,
    stars: 500,
    forks: 200,
    followers: 500,
    active_days: 365,
  };
  const metricVal: Record<string, string> = {
    contributions: fmt(stats.totalContributions),
    public_repos: fmt(stats.publicRepos),
    own_repos: fmt(stats.ownRepos),
    best_streak: `${stats.bestStreak}d`,
    current_streak: `${stats.currentStreak}d`,
    stars: fmt(stats.totalStars),
    forks: fmt(stats.totalForks),
    followers: fmt(stats.followers),
    active_days: `${stats.activeDays}d`,
  };
  const val = metricVal[node.metric] ?? "0";
  const pct = Math.max(0.08, Math.min(1, (metricRaw[node.metric] ?? 0) / (metricCap[node.metric] ?? 100)));
  const variant = node.variant ?? "classic";
  const font = esc(node.fontFamily);
  const ac = esc(node.accentColor);
  const vc = esc(node.valueColor);
  const lc = esc(node.labelColor);
  const sub = esc(replaceVars(node.sublabel));

  if (variant === "gauge") {
    const rad = Math.max(18, Math.min(30, h * 0.34));
    const cx = 18 + rad + 4;
    const cy = h / 2;
    const circ = 2 * Math.PI * rad;
    const dash = pct * circ;
    return (
      `<g data-stat-variant="gauge">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rad)}" fill="none" stroke="#1e293b" stroke-width="5.5"/>` +
        `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rad)}" fill="none" stroke="${ac}" stroke-width="5.5" stroke-linecap="round" stroke-dasharray="${f(dash)} ${f(circ)}" transform="rotate(-90 ${f(cx)} ${f(cy)})"/>` +
        `<text x="${f(cx)}" y="${f(cy + 4)}" text-anchor="middle" fill="${vc}" font-family="${font}" font-size="${Math.min(13, rad * 0.48)}" font-weight="800">${esc(val)}</text>` +
        `<text x="${f(cx + rad + 14)}" y="${f(h / 2 - 4)}" fill="${ac}" font-family="${font}" font-size="9.5" font-weight="700" letter-spacing="0.5">${esc(node.label.toUpperCase())}</text>` +
        `<text x="${f(cx + rad + 14)}" y="${f(h / 2 + 12)}" fill="${lc}" font-family="${font}" font-size="9.5">${sub}</text>` +
      `</g>`
    );
  }

  if (variant === "sparkline") {
    const recent = stats.weeks.slice(-16).map((wk) => wk.reduce((s, d) => s + d.count, 0));
    const ptsArr = recent.length >= 2 ? recent : [2, 5, 3, 8, 6, 11, 7, 13];
    const maxP = Math.max(1, ...ptsArr);
    const sx0 = 12;
    const syBase = h - 10;
    const sH = Math.max(16, h * 0.36);
    const sW = w - 24;
    const coords = ptsArr.map((v, i) => [sx0 + (i / (ptsArr.length - 1)) * sW, syBase - (v / maxP) * sH] as const);
    const lineD = coords.map(([px, py], i) => `${i === 0 ? "M" : "L"} ${f(px)} ${f(py)}`).join(" ");
    const areaD = `${lineD} L ${f(sx0 + sW)} ${f(syBase)} L ${f(sx0)} ${f(syBase)} Z`;
    const gid = `stsp-${id}`;
    defs.push(
      `<linearGradient id="${gid}" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="${ac}" stop-opacity="0.34"/><stop offset="100%" stop-color="${ac}" stop-opacity="0"/></linearGradient>`,
    );
    const last = coords[coords.length - 1]!;
    return (
      `<g data-stat-variant="sparkline">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<path d="${areaD}" fill="url(#${gid})"/>` +
        `<path d="${lineD}" fill="none" stroke="${ac}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>` +
        `<circle cx="${f(last[0])}" cy="${f(last[1])}" r="2.8" fill="${ac}"/>` +
        `<text x="14" y="21" fill="${lc}" font-family="${font}" font-size="9" font-weight="700" letter-spacing="0.5">${esc(node.label.toUpperCase())}</text>` +
        `<text x="14" y="${f(Math.min(h - 32, 48))}" fill="${vc}" font-family="${font}" font-size="${Math.max(18, node.valueSize - 4)}" font-weight="800">${esc(val)}</text>` +
        `<text x="${f(w - 14)}" y="21" text-anchor="end" fill="${ac}" font-family="${font}" font-size="9">${sub}</text>` +
      `</g>`
    );
  }

  if (variant === "hud") {
    return (
      `<g data-stat-variant="hud">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<path d="M 0 12 L 0 0 L 12 0 M ${w - 12} 0 L ${w} 0 L ${w} 12 M 0 ${h - 12} L 0 ${h} L 12 ${h} M ${w - 12} ${h} L ${w} ${h} L ${w} ${h - 12}" fill="none" stroke="${ac}" stroke-width="1.8"/>` +
        `<circle cx="${f(w - 14)}" cy="14" r="3" fill="${ac}"/>` +
        `<text x="14" y="20" fill="${ac}" font-family="${font}" font-size="8.5" font-weight="700">[${esc(node.label.toUpperCase())}]</text>` +
        `<text x="14" y="${f(Math.min(h - 24, 58))}" fill="${vc}" font-family="${font}" font-size="${node.valueSize}" font-weight="800">${esc(val)}</text>` +
        `<line x1="14" y1="${f(h - 20)}" x2="${f(w - 14)}" y2="${f(h - 20)}" stroke="${ac}" stroke-opacity="0.3" stroke-dasharray="2 3"/>` +
        `<text x="14" y="${f(h - 8)}" fill="${lc}" font-family="${font}" font-size="9">${sub}</text>` +
      `</g>`
    );
  }

  if (variant === "pill_badge") {
    const capW = Math.max(66, Math.min(w * 0.44, val.length * 14 + 26));
    const clip = `stpb-${id}`;
    defs.push(`<clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`);
    return (
      `<g data-stat-variant="pill_badge">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<g clip-path="url(#${clip})"><rect width="${f(capW)}" height="${h}" fill="${ac}" fill-opacity="0.92"/></g>` +
        `<text x="${f(capW / 2)}" y="${f(h / 2 + node.valueSize * 0.25)}" text-anchor="middle" fill="#041114" font-family="${font}" font-size="${Math.max(16, node.valueSize - 5)}" font-weight="900">${esc(val)}</text>` +
        `<text x="${f(capW + 12)}" y="${f(h / 2 - 3)}" fill="${vc}" font-family="${font}" font-size="10.5" font-weight="800">${esc(node.label.toUpperCase())}</text>` +
        `<text x="${f(capW + 12)}" y="${f(h / 2 + 12)}" fill="${lc}" font-family="${font}" font-size="9.5">${sub}</text>` +
      `</g>`
    );
  }

  if (variant === "gradient_banner") {
    const gid = `stgb-${id}`;
    defs.push(
      `<linearGradient id="${gid}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${ac}" stop-opacity="0.28"/><stop offset="100%" stop-color="#0b1518" stop-opacity="0.9"/></linearGradient>`,
    );
    return (
      `<g data-stat-variant="gradient_banner">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="url(#${gid})"/>` +
        `<text x="${f(w - 14)}" y="${f(h - 10)}" text-anchor="end" fill="${ac}" fill-opacity="0.16" font-family="${font}" font-size="${Math.min(58, h * 0.62)}" font-weight="900">#</text>` +
        `<text x="14" y="24" fill="${ac}" font-family="${font}" font-size="9.5" font-weight="700" letter-spacing="0.8">${esc(node.label.toUpperCase())}</text>` +
        `<text x="14" y="${f(Math.min(h - 24, 62))}" fill="${vc}" font-family="${font}" font-size="${node.valueSize}" font-weight="800">${esc(val)}</text>` +
        `<text x="14" y="${f(h - 11)}" fill="${lc}" font-family="${font}" font-size="9.5">${sub}</text>` +
      `</g>`
    );
  }

  if (variant === "terminal_kv") {
    const clip = `sttk-${id}`;
    defs.push(`<clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`);
    return (
      `<g data-stat-variant="terminal_kv">` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
        `<g clip-path="url(#${clip})"><rect width="${w}" height="20" fill="#050b10" opacity="0.9"/></g>` +
        `<circle cx="11" cy="10" r="2.8" fill="#ff5f56"/><circle cx="20" cy="10" r="2.8" fill="#ffbd2e"/><circle cx="29" cy="10" r="2.8" fill="#27c93f"/>` +
        `<text x="${f(w - 10)}" y="13" text-anchor="end" fill="${lc}" font-family="${font}" font-size="8">$ stat</text>` +
        `<text x="12" y="39" fill="${ac}" font-family="${font}" font-size="9.5" font-weight="700">&gt; ${esc(node.label.toLowerCase().replace(/\s+/g, "_"))}:</text>` +
        `<text x="12" y="${f(Math.min(h - 20, 68))}" fill="${vc}" font-family="${font}" font-size="${Math.max(18, node.valueSize - 3)}" font-weight="800">${esc(val)}</text>` +
        `<text x="12" y="${f(h - 8)}" fill="${lc}" font-family="${font}" font-size="8.8"># ${sub}</text>` +
      `</g>`
    );
  }

  // Legacy default: "classic"
  return (
    `<g data-stat-variant="classic">` +
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      `<rect x="12" y="0" width="${f(Math.min(54, w * 0.35))}" height="2.6" rx="1.3" fill="${ac}"/>` +
      `<text x="14" y="24" fill="${lc}" font-family="${font}" font-size="9.5" font-weight="700" letter-spacing="0.5">${esc(node.label.toUpperCase())}</text>` +
      `<text x="14" y="${f(Math.min(h - 24, 62))}" fill="${vc}" font-family="${font}" font-size="${node.valueSize}" font-weight="800">${esc(val)}</text>` +
      `<circle cx="17" cy="${f(h - 14)}" r="2.5" fill="${ac}"/>` +
      `<text x="26" y="${f(h - 10.5)}" fill="${lc}" font-family="${font}" font-size="10">${sub}</text>` +
    `</g>`
  );
}
