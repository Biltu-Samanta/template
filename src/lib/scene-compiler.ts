import type { GitHubProfileData } from "@/types/skin";
import type {
  AnimationSpec,
  FillSpec,
  GradientSpec,
  SceneDocument,
  SceneNode,
} from "@/types/scene";
import { getTechLogo } from "./tech-logos";

function esc(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function trunc(text: string, max: number): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}

function replaceVars(text: string, stats: GitHubProfileData): string {
  const topLang = stats.languages[0]?.name || "Code";
  const langList = stats.languages.slice(0, 4).map((l) => l.name).join(", ") || "Code";
  return text
    .replaceAll("{{displayName}}", stats.displayName)
    .replaceAll("{{username}}", stats.username)
    .replaceAll("{{handle}}", `@${stats.username}`)
    .replaceAll("{{bio}}", stats.bio)
    .replaceAll("{{contributions}}", fmt(stats.totalContributions))
    .replaceAll("{{repos}}", fmt(stats.publicRepos))
    .replaceAll("{{ownRepos}}", fmt(stats.ownRepos))
    .replaceAll("{{stars}}", fmt(stats.totalStars))
    .replaceAll("{{forks}}", fmt(stats.totalForks))
    .replaceAll("{{followers}}", fmt(stats.followers))
    .replaceAll("{{bestStreak}}", `${stats.bestStreak}d`)
    .replaceAll("{{currentStreak}}", `${stats.currentStreak}d`)
    .replaceAll("{{activeDays}}", `${stats.activeDays}d`)
    .replaceAll("{{topLang}}", topLang)
    .replaceAll("{{langs}}", langList);
}

function gradientDef(id: string, g: GradientSpec): string {
  const stops = g.stops
    .map((s) => `<stop offset="${Math.max(0, Math.min(100, s.offset))}%" stop-color="${esc(s.color)}"/>`)
    .join("");
  if (g.type === "radial") {
    return `<radialGradient id="${id}" cx="50%" cy="45%" r="65%">${stops}</radialGradient>`;
  }
  const rad = ((g.angle - 90) * Math.PI) / 180;
  const x1 = (50 - Math.cos(rad) * 50).toFixed(1);
  const y1 = (50 - Math.sin(rad) * 50).toFixed(1);
  const x2 = (50 + Math.cos(rad) * 50).toFixed(1);
  const y2 = (50 + Math.sin(rad) * 50).toFixed(1);
  return `<linearGradient id="${id}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">${stops}</linearGradient>`;
}

function resolveFill(id: string, fill: FillSpec, defs: string[]): string {
  if (fill.kind === "none") return "none";
  if (fill.kind === "gradient") {
    const gid = `g-${id}`;
    defs.push(gradientDef(gid, fill.gradient));
    return `url(#${gid})`;
  }
  return fill.color;
}

function buildAnimCss(id: string, anim: AnimationSpec, speedMult: number): { css: string; styleAttr: string } {
  if (!anim || anim.preset === "none") return { css: "", styleAttr: "" };
  const dur = Math.max(0.25, anim.duration / Math.max(0.2, speedMult));
  const dir = anim.alternate ? "alternate" : "normal";
  const kf = `an-${id}`;
  const map: Record<string, string> = {
    pulse: `@keyframes ${kf}{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.45;transform:scale(0.97)}}`,
    float: `@keyframes ${kf}{0%,100%{transform:translateY(0px)}50%{transform:translateY(-8px)}}`,
    glow: `@keyframes ${kf}{0%,100%{opacity:0.96}50%{opacity:0.55}}`,
    blink: `@keyframes ${kf}{0%,49%{opacity:1}50%,100%{opacity:0.08}}`,
    fade_in: `@keyframes ${kf}{0%{opacity:0}100%{opacity:1}}`,
    slide_up: `@keyframes ${kf}{0%{opacity:0.25;transform:translateY(14px)}100%{opacity:1;transform:translateY(0px)}}`,
    bounce: `@keyframes ${kf}{0%,100%{transform:translateY(0px)}50%{transform:translateY(-11px)}}`,
    spin: `@keyframes ${kf}{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`,
    wave: `@keyframes ${kf}{0%,100%{transform:translateX(0px)}50%{transform:translateX(8px)}}`,
  };
  const css = map[anim.preset] || "";
  if (!css) return { css: "", styleAttr: "" };
  const iter = anim.preset === "fade_in" || anim.preset === "slide_up" ? "1 forwards" : "infinite";
  return {
    css,
    styleAttr: `transform-box:fill-box;transform-origin:center;animation:${kf} ${dur.toFixed(2)}s ${anim.easing} ${anim.delay.toFixed(2)}s ${iter} ${dir};`,
  };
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
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="#070d11" stroke="${c1}" stroke-opacity="0.45"/>`,
  ];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n / 2; c++) {
      const bit = (seed >>> ((r * 3 + c) % 28)) & 3;
      if (bit !== 0) {
        const fill = bit & 1 ? c1 : c2;
        for (const mc of [c, n - 1 - c]) {
          out.push(
            `<rect x="${(x + pad + mc * cell + 0.5).toFixed(1)}" y="${(y + pad + r * cell + 0.5).toFixed(1)}" width="${(cell - 1).toFixed(1)}" height="${(cell - 1).toFixed(1)}" rx="1.1" fill="${fill}" opacity="${bit & 2 ? "0.95" : "0.62"}"/>`
          );
        }
      }
    }
  }
  return out.join("");
}

function renderNodeBody(
  node: SceneNode,
  stats: GitHubProfileData,
  defs: string[],
  cssList: string[],
  speedMult: number,
  animationsEnabled: boolean
): string {
  if (!node.visible) return "";
  const id = node.id.replace(/[^a-zA-Z0-9_-]/g, "");
  const w = Math.max(8, node.width);
  const h = Math.max(4, node.height);
  const r = Math.max(0, node.borderRadius);
  const fillRef = resolveFill(id, node.fill, defs);
  const dash = node.borderDashed ? `stroke-dasharray="5 4"` : "";
  const strokeAttr =
    node.borderWidth > 0 ? `stroke="${esc(node.borderColor)}" stroke-width="${node.borderWidth}" ${dash}` : "";

  let glowFilter = "";
  if (node.shadowGlow > 0) {
    const std = ((node.shadowGlow / 100) * 6).toFixed(1);
    const fid = `fl-${id}`;
    defs.push(
      `<filter id="${fid}" x="-25%" y="-25%" width="150%" height="150%"><feDropShadow dx="0" dy="0" stdDeviation="${std}" flood-color="${esc(node.glowColor || "#34d399")}" flood-opacity="${Math.min(0.85, (node.shadowGlow / 100) * 0.8).toFixed(2)}"/></filter>`
    );
    glowFilter = `filter="url(#${fid})"`;
  }

  let content = "";

  if (node.type === "shape") {
    if (node.shapeKind === "circle") {
      content = `<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w / 2}" ry="${h / 2}" fill="${fillRef}" ${strokeAttr}/>`;
    } else if (node.shapeKind === "line") {
      content = `<line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="${esc(node.borderColor || node.fill.color)}" stroke-width="${Math.max(1, node.borderWidth || 2)}" ${dash} stroke-linecap="round"/>`;
    } else if (node.shapeKind === "pill") {
      content = `<rect width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="${fillRef}" ${strokeAttr}/>`;
    } else {
      content = `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>`;
    }
  } else if (node.type === "text") {
    const bgRect =
      node.fill.kind !== "none" || node.borderWidth > 0
        ? `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>`
        : "";
    let txtFill = esc(node.textColor);
    if (node.textGradient) {
      const tgid = `tg-${id}`;
      defs.push(gradientDef(tgid, node.textGradient));
      txtFill = `url(#${tgid})`;
    }
    const rawLines = replaceVars(node.text, stats).split("\n");
    const lh = node.fontSize * (node.lineHeight || 1.25);
    const tx = node.align === "center" ? w / 2 : node.align === "right" ? w - node.paddingX : node.paddingX;
    const anchor = node.align === "center" ? "middle" : node.align === "right" ? "end" : "start";
    const startY = h / 2 - ((rawLines.length - 1) * lh) / 2 + node.fontSize * 0.35;
    const tspans = rawLines
      .map((ln, idx) => `<tspan x="${tx}" y="${(startY + idx * lh).toFixed(1)}">${esc(ln)}</tspan>`)
      .join("");
    content = `${bgRect}<text text-anchor="${anchor}" fill="${txtFill}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="${node.fontWeight}" letter-spacing="${node.letterSpacing}">${tspans}</text>`;
  } else if (node.type === "typing_text") {
    const bgRect =
      node.fill.kind !== "none" || node.borderWidth > 0
        ? `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>`
        : "";
    const roles = (node.roles.length ? node.roles : ["Developer"]).slice(0, 5);
    const cycle = Math.max(1.2, node.cycleSeconds / Math.max(0.2, speedMult));
    const total = cycle * roles.length;
    const prefixW = node.prefix ? node.prefix.length * node.fontSize * 0.62 + 6 : 0;
    const roleSvg = roles
      .map((role, i) => {
        const clip = `tc-${id}-${i}`;
        const t0 = (i / roles.length) * 100;
        const t1 = ((i + 0.25) / roles.length) * 100;
        const t2 = ((i + 0.78) / roles.length) * 100;
        const t3 = ((i + 0.94) / roles.length) * 100;
        const estW = Math.max(80, Math.round(role.length * node.fontSize * 0.64 + 18));
        if (animationsEnabled) {
          if (i === 0) {
            // Start role 0 already visible at t=0 so previews/snapshots never look blank
            cssList.push(
              `@keyframes tw-${id}-${i}{0%,${t2.toFixed(1)}%{width:${estW}px}${t3.toFixed(1)}%,100%{width:0}}` +
                `@keyframes tv-${id}-${i}{0%,${t3.toFixed(1)}%{opacity:1}${Math.min(100, t3 + 0.1).toFixed(1)}%,100%{opacity:0}}`
            );
            defs.push(
              `<clipPath id="${clip}"><rect x="${prefixW}" y="0" width="${estW}" height="${h}" style="animation:tw-${id}-${i} ${total.toFixed(2)}s steps(24,end) infinite"/></clipPath>`
            );
            return `<text x="${prefixW}" y="${h / 2 + node.fontSize * 0.35}" clip-path="url(#${clip})" fill="${esc(node.textColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="${node.fontWeight}" style="opacity:1;animation:tv-${id}-${i} ${total.toFixed(2)}s linear infinite">${esc(role)}</text>`;
          }
          cssList.push(
            `@keyframes tw-${id}-${i}{0%,${t0.toFixed(1)}%{width:0}${t1.toFixed(1)}%,${t2.toFixed(1)}%{width:${estW}px}${t3.toFixed(1)}%,100%{width:0}}` +
              `@keyframes tv-${id}-${i}{0%,${Math.max(0, t0 - 0.1).toFixed(1)}%{opacity:0}${t0.toFixed(1)}%,${t3.toFixed(1)}%{opacity:1}${Math.min(100, t3 + 0.1).toFixed(1)}%,100%{opacity:0}}`
          );
          defs.push(
            `<clipPath id="${clip}"><rect x="${prefixW}" y="0" width="0" height="${h}" style="animation:tw-${id}-${i} ${total.toFixed(2)}s steps(24,end) infinite"/></clipPath>`
          );
          return `<text x="${prefixW}" y="${h / 2 + node.fontSize * 0.35}" clip-path="url(#${clip})" fill="${esc(node.textColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="${node.fontWeight}" style="opacity:0;animation:tv-${id}-${i} ${total.toFixed(2)}s linear infinite">${esc(role)}</text>`;
        }
        return i === 0
          ? `<text x="${prefixW}" y="${h / 2 + node.fontSize * 0.35}" fill="${esc(node.textColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="${node.fontWeight}">${esc(role)}</text>`
          : "";
      })
      .join("");
    content = `${bgRect}<text x="2" y="${h / 2 + node.fontSize * 0.35}" fill="${esc(node.cursorColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="800">${esc(node.prefix)}</text>${roleSvg}`;
  } else if (node.type === "image") {
    const clip = `im-${id}`;
    defs.push(`<clipPath id="${clip}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`);
    const href =
      node.sourceMode === "custom_data" && node.customDataUri
        ? node.customDataUri
        : node.sourceMode === "github_avatar"
          ? stats.avatarDataUri
          : node.customDataUri;
    const preserve = node.objectFit === "contain" ? "xMidYMid meet" : "xMidYMid slice";
    const imgEl = href
      ? `<image width="${w}" height="${h}" preserveAspectRatio="${preserve}" clip-path="url(#${clip})" href="${href}"/>`
      : `<rect width="${w}" height="${h}" rx="${r}" fill="#111a20"/><text x="${w / 2}" y="${h / 2 + 5}" text-anchor="middle" fill="#64748b" font-family="monospace" font-size="11">${esc(node.altText || "IMAGE")}</text>`;
    const reticles = node.showReticles
      ? `<path d="M -5 9 L -5 -5 L 9 -5 M ${w - 9} -5 L ${w + 5} -5 L ${w + 5} 9 M -5 ${h - 9} L -5 ${h + 5} L 9 ${h + 5} M ${w - 9} ${h + 5} L ${w + 5} ${h + 5} L ${w + 5} ${h - 9}" fill="none" stroke="${esc(node.borderColor || "#34d399")}" stroke-width="1.5" opacity="0.8"/>`
      : "";
    content = `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}"/>${imgEl}<rect width="${w}" height="${h}" rx="${r}" fill="none" ${strokeAttr}/>${reticles}`;
  } else if (node.type === "tech_badge") {
    const logo = getTechLogo(node.techId);
    const sz = Math.max(12, Math.min(node.iconSize || 18, h - 6));
    const iconSvg = logo.paths(node.iconColor || logo.defaultColor);
    let inner = "";
    if (node.displayMode === "logo") {
      inner = `<g transform="translate(${(w - sz) / 2},${(h - sz) / 2}) scale(${(sz / 24).toFixed(3)})">${iconSvg}</g>`;
    } else if (node.displayMode === "text") {
      inner = `<text x="${w / 2}" y="${h / 2 + node.fontSize * 0.35}" text-anchor="middle" fill="${esc(node.textColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="700">${esc(node.label)}</text>`;
    } else {
      const startX = 10;
      inner =
        `<g transform="translate(${startX},${(h - sz) / 2}) scale(${(sz / 24).toFixed(3)})">${iconSvg}</g>` +
        `<text x="${startX + sz + node.gap}" y="${h / 2 + node.fontSize * 0.35}" fill="${esc(node.textColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="700">${esc(trunc(node.label, 18))}</text>`;
    }
    content = `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>${inner}`;
  } else if (node.type === "stat_card") {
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
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      `<rect x="12" y="0" width="${Math.min(54, w * 0.35)}" height="2.6" rx="1.3" fill="${esc(node.accentColor)}"/>` +
      `<text x="14" y="24" fill="${esc(node.labelColor)}" font-family="${esc(node.fontFamily)}" font-size="9.5" font-weight="700" letter-spacing="0.5">${esc(node.label.toUpperCase())}</text>` +
      `<text x="14" y="${Math.min(h - 24, 62)}" fill="${esc(node.valueColor)}" font-family="Inter,Segoe UI,sans-serif" font-size="${node.valueSize}" font-weight="800">${esc(val)}</text>` +
      `<circle cx="17" cy="${h - 14}" r="2.5" fill="${esc(node.accentColor)}"/>` +
      `<text x="26" y="${h - 10.5}" fill="${esc(node.labelColor)}" font-family="${esc(node.fontFamily)}" font-size="10">${esc(replaceVars(node.sublabel, stats))}</text>`;
  } else if (node.type === "lang_bar") {
    const langs = stats.languages.slice(0, 6);
    const total = langs.reduce((a, l) => a + l.percentage, 0) || 100;
    const bw = w - 28;
    const by = node.title ? 30 : 12;
    const clip = `lb-${id}`;
    defs.push(`<clipPath id="${clip}"><rect x="14" y="${by}" width="${bw}" height="${node.barHeight}" rx="${node.barHeight / 2}"/></clipPath>`);
    let cx = 14;
    const segs = langs
      .map((l, i) => {
        const sw = i === langs.length - 1 ? 14 + bw - cx : (l.percentage / total) * bw;
        const s = `<rect x="${cx.toFixed(1)}" y="${by}" width="${Math.max(2, sw - 1.5).toFixed(1)}" height="${node.barHeight}" fill="${l.color}"/>`;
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
              `<circle cx="${(lx + 4).toFixed(1)}" cy="${ly}" r="3.1" fill="${l.color}"/>` +
              `<text x="${(lx + 11).toFixed(1)}" y="${ly + 3.5}" fill="${esc(node.labelColor)}" font-family="${esc(node.fontFamily)}" font-size="${bw < 380 ? 9.2 : 10}" font-weight="600">${esc(shortLang(l.name))} ${l.percentage}%</text>`
            );
          })
          .join("")
      : "";
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      (node.title
        ? `<text x="14" y="21" fill="${esc(node.labelColor)}" font-family="${esc(node.fontFamily)}" font-size="9.5" font-weight="700" letter-spacing="0.6">${esc(node.title)}</text>`
        : "") +
      `<rect x="14" y="${by}" width="${bw}" height="${node.barHeight}" rx="${node.barHeight / 2}" fill="#0a1216" stroke="#1e2d33"/>` +
      `<g clip-path="url(#${clip})">${segs}</g>${legend}`;
  } else if (node.type === "repo_card") {
    const repo = stats.topRepos[node.repoIndex] || stats.topRepos[0] || {
      name: "Project",
      description: "Live GitHub repository card.",
      url: "https://github.com",
      language: "TypeScript",
      stars: 0,
      forks: 0,
      pushedAt: "active",
    };
    const sprite = node.showSprite ? spriteSvg(repo.name, 14, 14, 42, node.accentColor, "#38bdf8") : "";
    const textX = node.showSprite ? 68 : 16;
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      `<rect x="14" y="0" width="58" height="2.4" rx="1.2" fill="${esc(node.accentColor)}"/>` +
      sprite +
      `<text x="${textX}" y="32" fill="${esc(node.titleColor)}" font-family="Inter,Segoe UI,sans-serif" font-size="${repo.name.length > 20 ? 13 : 15}" font-weight="700">${esc(trunc(repo.name, 26))}</text>` +
      `<text x="${textX}" y="48" fill="${esc(node.metaColor)}" font-family="${esc(node.fontFamily)}" font-size="9.5">updated ${esc(repo.pushedAt)}</text>` +
      `<text x="16" y="${Math.min(h - 36, 78)}" fill="${esc(node.descColor)}" font-family="Inter,Segoe UI,sans-serif" font-size="11">${esc(trunc(repo.description, 56))}</text>` +
      `<line x1="16" y1="${h - 28}" x2="${w - 16}" y2="${h - 28}" stroke="${esc(node.borderColor)}" stroke-opacity="0.6" stroke-width="0.8"/>` +
      `<text x="16" y="${h - 11}" fill="${esc(node.titleColor)}" font-family="${esc(node.fontFamily)}" font-size="10" font-weight="600">● ${esc(repo.language)}</text>` +
      `<text x="${w - 16}" y="${h - 11}" text-anchor="end" fill="${esc(node.metaColor)}" font-family="${esc(node.fontFamily)}" font-size="10">★ ${repo.stars}  ⑂ ${repo.forks}  ↗</text>`;
  } else if (node.type === "divider") {
    const mid = h / 2;
    const dPath =
      node.variant === "pcb"
        ? `M 0 ${mid - 3} L ${w * 0.22} ${mid - 3} L ${w * 0.24} ${mid + 4} L ${w * 0.44} ${mid + 4} L ${w * 0.46} ${mid - 3} L ${w * 0.54} ${mid - 3} L ${w * 0.56} ${mid + 4} L ${w * 0.76} ${mid + 4} L ${w * 0.78} ${mid - 3} L ${w} ${mid - 3}`
        : `M 0 ${mid} L ${w} ${mid}`;
    const lgid = `dv-${id}`;
    defs.push(
      `<linearGradient id="${lgid}" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${esc(node.strokeColor)}" stop-opacity="0.15"/><stop offset="50%" stop-color="${esc(node.secondaryColor || node.strokeColor)}"/><stop offset="100%" stop-color="${esc(node.strokeColor)}" stop-opacity="0.15"/></linearGradient>`
    );
    const spd = Math.max(0.6, node.packetSpeed / Math.max(0.2, speedMult));
    const pkt =
      node.showPackets && animationsEnabled
        ? `<circle r="3" fill="${esc(node.strokeColor)}"><animateMotion dur="${spd.toFixed(2)}s" repeatCount="indefinite" path="${dPath}"/></circle>`
        : "";
    content =
      `<path d="${dPath}" fill="none" stroke="url(#${lgid})" stroke-width="${node.strokeWidth}" ${node.variant === "dashed" ? 'stroke-dasharray="6 5"' : ""}/>` +
      (node.variant === "pcb"
        ? `<circle cx="${w * 0.22}" cy="${mid - 3}" r="2.6" fill="#0d1117" stroke="${esc(node.strokeColor)}" stroke-width="1.2"/><circle cx="${w * 0.78}" cy="${mid - 3}" r="2.6" fill="#0d1117" stroke="${esc(node.secondaryColor)}" stroke-width="1.2"/>`
        : "") +
      pkt;
  } else if (node.type === "city") {
    const weeks = stats.weeks.slice(-46);
    const sx = (w - 140) / Math.max(1, weeks.length);
    const sy = Math.min(3.0, Math.max(0.9, (h - 90) / Math.max(1, weeks.length * 1.45)));
    const dx = Math.min(13, sx * 0.92);
    const dyStep = sy * 1.95;
    const ox = 112;
    const oy = Math.min(92, Math.max(58, h * 0.36));
    const ux = sx * 0.43;
    const uy = sy * 0.43;
    const vx = -dx * 0.43;
    const vy = dyStep * 0.43;
    const maxC = Math.max(1, stats.maxDayCount);
    const towers: string[] = [];
    const maxTowerH = Math.max(18, Math.min(64, h * 0.25));
    for (let wx = 0; wx < weeks.length; wx++) {
      const wk = weeks[wx] || [];
      for (let d = 0; d < Math.min(7, wk.length); d++) {
        const day = wk[d];
        const lvl = Math.max(0, Math.min(4, day.level));
        const bh = lvl === 0 ? 3 : Math.min(maxTowerH, 8 + lvl * (maxTowerH * 0.19) + (day.count / maxC) * 6);
        const cx = ox + wx * sx - d * dx;
        const cy = oy + wx * sy + d * dyStep;
        const cn = [cx - ux - vx, cy - uy - vy];
        const ce = [cx + ux - vx, cy + uy - vy];
        const cs = [cx + ux + vx, cy + uy + vy];
        const cw = [cx - ux + vx, cy - uy + vy];
        const top = (pt: number[]) => [pt[0], pt[1] - bh];
        const poly = (pts: number[][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        if (lvl === 0) {
          towers.push(`<polygon points="${poly([top(cn), top(ce), top(cs), top(cw)])}" fill="${esc(node.baseColor)}" opacity="0.72"/>`);
        } else {
          const tc = lvl >= 4 ? node.accentTertiary : lvl === 3 ? node.accentSecondary : node.accentPrimary;
          towers.push(
            `<polygon points="${poly([top(cw), top(cs), cs, cw])}" fill="${esc(node.accentPrimary)}" opacity="0.58"/>` +
              `<polygon points="${poly([top(ce), top(cs), cs, ce])}" fill="${esc(node.accentSecondary)}" opacity="0.82"/>` +
              `<polygon points="${poly([top(cn), top(ce), top(cs), top(cw)])}" fill="${esc(tc)}"/>`
          );
        }
      }
    }
    const cityClip = `cc-${id}`;
    defs.push(`<clipPath id="${cityClip}"><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}"/></clipPath>`);
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      `<g clip-path="url(#${cityClip})">${towers.join("")}</g>` +
      `<text x="16" y="24" fill="${esc(node.accentPrimary)}" font-family="${esc(node.fontFamily)}" font-size="10.5" font-weight="700">&gt; ${esc(node.title)}</text>` +
      `<text x="${w - 16}" y="24" text-anchor="end" fill="${esc(node.labelColor)}" font-family="${esc(node.fontFamily)}" font-size="10">${fmt(stats.totalContributions)} total · ${stats.activeDays}d active</text>`;
  } else if (node.type === "snake") {
    const weeks = stats.weeks.slice(-34);
    const step = (w - 40) / Math.max(1, weeks.length);
    const cell = Math.max(6, step * 0.78);
    const gx0 = 20;
    const gy0 = 36;
    const route: [number, number][] = [];
    for (let c = 0; c < weeks.length; c++) {
      if (c % 2 === 0) for (let rIdx = 0; rIdx < 7; rIdx++) route.push([c, rIdx]);
      else for (let rIdx = 6; rIdx >= 0; rIdx--) route.push([c, rIdx]);
    }
    const idxMap = new Map(route.map((pt, i) => [`${pt[0]},${pt[1]}`, i]));
    const totalSteps = Math.max(1, route.length - 1);
    const dur = Math.max(4, node.sweepSeconds / Math.max(0.2, speedMult));
    const pathD = "M " + route.map(([c, ri]) => `${(gx0 + c * step + cell / 2).toFixed(1)} ${(gy0 + ri * step + cell / 2).toFixed(1)}`).join(" L ");
    const cells: string[] = [];
    for (let c = 0; c < weeks.length; c++) {
      const wk = weeks[c] || [];
      for (let ri = 0; ri < Math.min(7, wk.length); ri++) {
        const lvl = wk[ri].level;
        const x = gx0 + c * step;
        const y = gy0 + ri * step;
        if (lvl > 0) {
          const fill = lvl === 4 ? node.accentSecondary : node.snakeColor;
          const op = (0.35 + lvl * 0.16).toFixed(2);
          const t = Math.max(0.01, Math.min(0.95, (idxMap.get(`${c},${ri}`) ?? 0) / totalSteps));
          const animEl = animationsEnabled
            ? `<animate attributeName="opacity" dur="${dur.toFixed(1)}s" repeatCount="indefinite" keyTimes="0;${t.toFixed(3)};${Math.min(0.97, t + 0.012).toFixed(3)};0.99;1" values="${op};${op};0.08;0.08;${op}"/>`
            : "";
          cells.push(
            `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="3" fill="${esc(node.emptyCellColor)}"/>` +
              `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="3" fill="${esc(fill)}" opacity="${op}">${animEl}</rect>`
          );
        } else {
          cells.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell.toFixed(1)}" height="${cell.toFixed(1)}" rx="3" fill="${esc(node.emptyCellColor)}"/>`);
        }
      }
    }
    const segs = animationsEnabled
      ? [
          [0.52, 3.0, node.accentTertiary],
          [0.36, 3.6, node.accentSecondary],
          [0.18, 4.3, node.snakeColor],
          [0.0, 5.2, node.snakeColor],
        ]
          .map(
            ([lag, rad, col]) =>
              `<rect x="${-Number(rad)}" y="${-Number(rad)}" width="${Number(rad) * 2}" height="${Number(rad) * 2}" rx="2.4" fill="${esc(col)}"><animateMotion dur="${dur.toFixed(1)}s" begin="${-Number(lag)}s" repeatCount="indefinite" path="${pathD}"/></rect>`
          )
          .join("")
      : "";
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      `<text x="16" y="22" fill="${esc(node.snakeColor)}" font-family="${esc(node.fontFamily)}" font-size="10.2" font-weight="700">&gt; ${esc(node.title)}</text>` +
      `<text x="${w - 16}" y="22" text-anchor="end" fill="${esc(node.labelColor)}" font-family="${esc(node.fontFamily)}" font-size="9.6">speed: ${dur.toFixed(1)}s / loop</text>` +
      cells.join("") +
      segs;
  }

  const anim = animationsEnabled ? buildAnimCss(id, node.animation, speedMult) : { css: "", styleAttr: "" };
  if (anim.css) cssList.push(anim.css);

  const transform = `translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})${node.rotation ? ` rotate(${node.rotation} ${w / 2} ${h / 2})` : ""}`;
  return `<g transform="${transform}" opacity="${node.opacity.toFixed(2)}" ${glowFilter}>` +
    (anim.styleAttr ? `<g style="${anim.styleAttr}">${content}</g>` : content) +
    `</g>`;
}

export function compileSceneSvg(
  scene: SceneDocument,
  stats: GitHubProfileData,
  options?: { title?: string; animate?: boolean }
): string {
  const { width, height, background, borderRadius, borderColor, borderWidth } = scene.canvas;
  const defs: string[] = [];
  const cssList: string[] = [];
  const animate = options?.animate !== false;
  const speedMult = scene.canvas.globalAnimationSpeed || 1;

  const bgFill = resolveFill("canvas-bg", background, defs);
  if (scene.canvas.showGrid) {
    const gs = Math.max(8, scene.canvas.gridSize || 28);
    defs.push(
      `<pattern id="canvas-grid" width="${gs}" height="${gs}" patternUnits="userSpaceOnUse"><path d="M ${gs} 0 L 0 0 0 ${gs}" fill="none" stroke="${esc(scene.canvas.gridColor)}" stroke-width="0.7" opacity="${scene.canvas.gridOpacity.toFixed(2)}"/></pattern>`
    );
  }
  if (scene.canvas.showScanlines) {
    defs.push(
      `<pattern id="canvas-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#ffffff" opacity="${scene.canvas.scanlineOpacity.toFixed(3)}"/></pattern>`
    );
  }

  const bodyNodes = scene.nodes
    .map((n) => renderNodeBody(n, stats, defs, cssList, speedMult, animate))
    .join("\n  ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
  <title>${esc(options?.title || `${stats.displayName} GitSkin`)}</title>
  <defs>${defs.join("\n    ")}</defs>
  <style>${cssList.join("\n")}\n@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
  <rect x="0" y="0" width="${width}" height="${height}" rx="${borderRadius}" fill="${bgFill}" ${borderWidth > 0 ? `stroke="${esc(borderColor)}" stroke-width="${borderWidth}"` : ""}/>
  ${scene.canvas.showGrid ? `<rect x="0" y="0" width="${width}" height="${height}" rx="${borderRadius}" fill="url(#canvas-grid)"/>` : ""}
  ${scene.canvas.showScanlines ? `<rect x="0" y="0" width="${width}" height="${height}" rx="${borderRadius}" fill="url(#canvas-scan)"/>` : ""}
  ${bodyNodes}
</svg>`;
}
