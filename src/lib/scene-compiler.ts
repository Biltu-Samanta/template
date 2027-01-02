import { renderContributionCity } from "./contribution-city";
import { renderContributionPond } from "./contribution-pond";
import { renderContributionGame } from "./contribution-games";
import { renderCodeComputer } from "./code-computer";
import { renderLinkNodeSvg } from "./social-links";
import {
  renderDividerSvg,
  renderLangBarSvg,
  renderRepoCardSvg,
  renderStatCardSvg,
} from "./data-cards";
import type { GitHubProfileData } from "@/types/skin";
import type {
  AnimationSpec,
  FillSpec,
  GradientSpec,
  SceneDocument,
  SceneNode,
} from "@/types/scene";
import { getTechLogo, renderTechLogoSvg } from "./tech-logos";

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
  const borderCol = (node.borderColor || "").trim().toLowerCase();
  const hasBorderColor = borderCol !== "" && borderCol !== "transparent" && borderCol !== "none";
  const hasBorder = node.borderWidth > 0 && hasBorderColor;
  const strokeAttr = hasBorder
    ? `stroke="${esc(node.borderColor)}" stroke-width="${node.borderWidth}" ${dash}`
    : "";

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
      const lineStroke = !hasBorderColor ? "none" : esc(node.borderColor || node.fill.color);
      content = `<line x1="0" y1="${h / 2}" x2="${w}" y2="${h / 2}" stroke="${lineStroke}" stroke-width="${Math.max(1, node.borderWidth || 2)}" ${dash} stroke-linecap="round"/>`;
    } else if (node.shapeKind === "pill") {
      content = `<rect width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="${fillRef}" ${strokeAttr}/>`;
    } else {
      content = `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>`;
    }
  } else if (node.type === "text") {
    const bgRect =
      node.fill.kind !== "none" || hasBorder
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
      node.fill.kind !== "none" || hasBorder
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
      ? `<image width="${w}" height="${h}" preserveAspectRatio="${preserve}" clip-path="url(#${clip})" href="${esc(href)}"/>`
      : `<rect width="${w}" height="${h}" rx="${r}" fill="#111a20"/><text x="${w / 2}" y="${h / 2 + 5}" text-anchor="middle" fill="#64748b" font-family="monospace" font-size="11">${esc(node.altText || "IMAGE")}</text>`;
    const reticles = node.showReticles
      ? `<path d="M -5 9 L -5 -5 L 9 -5 M ${w - 9} -5 L ${w + 5} -5 L ${w + 5} 9 M -5 ${h - 9} L -5 ${h + 5} L 9 ${h + 5} M ${w - 9} ${h + 5} L ${w + 5} ${h + 5} L ${w + 5} ${h - 9}" fill="none" stroke="${esc(node.borderColor || "#34d399")}" stroke-width="1.5" opacity="0.8"/>`
      : "";
    content = `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}"/>${imgEl}<rect width="${w}" height="${h}" rx="${r}" fill="none" ${strokeAttr}/>${reticles}`;
  } else if (node.type === "tech_badge") {
    const logo = getTechLogo(node.techId);
    const hasBg = node.fill.kind !== "none";
    const pad = hasBorder || hasBg ? 10 : 2;
    const maxBoxIcon = Math.max(12, Math.min(w - pad, h - pad));
    const requested = Math.max(12, node.iconSize || 18);
    // In logo-only mode, scale the icon up cleanly with the box so resizing grows the logo, not just an empty border
    const sz =
      node.displayMode === "logo"
        ? Math.max(12, Math.min(Math.max(requested, Math.round(maxBoxIcon * 0.82)), maxBoxIcon))
        : Math.max(12, Math.min(requested, Math.max(12, h - (hasBorder || hasBg ? 6 : 2))));
    const logoStyle = node.logoStyle ?? "brand";
    const logoMotion = node.logoMotion ?? "static";
    const hasCustomIcon = !!node.customIconDataUri;
    const motionDur = Math.max(0.7, 2.2 / Math.max(0.2, speedMult));
    const accentCol = hasCustomIcon ? node.iconColor || "#22d3ee" : logo.brandColor;

    let logoDef = "";
    let logoMarkup = "";
    let logoFilter = "";
    if (hasCustomIcon) {
      const cid = `tb-img-${id}`;
      logoDef = `<clipPath id="${cid}"><rect x="0" y="0" width="24" height="24" rx="5"/></clipPath>`;
      logoMarkup = `<image x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid meet" clip-path="url(#${cid})" href="${esc(node.customIconDataUri)}"/>`;
    } else {
      const rendered = renderTechLogoSvg(logo, {
        style: logoStyle,
        color: node.iconColor || logo.defaultColor,
        uid: id,
      });
      logoDef = rendered.defs;
      logoMarkup = rendered.markup;
      logoFilter = rendered.filterAttr;
    }
    if (logoDef) defs.push(logoDef);

    let iconStyleAttr = "";
    let iconUnderlay = "";
    let badgeOverlay = "";
    const iconCenter = (ix: number, iy: number): [number, number] => [ix + sz / 2, iy + sz / 2];

    const iconX = node.displayMode === "logo" ? (w - sz) / 2 : 10;
    const iconY = (h - sz) / 2;
    const [icx, icy] = iconCenter(iconX, iconY);

    if (animationsEnabled && logoMotion !== "static") {
      if (logoMotion === "shimmer") {
        const sclip = `tb-sh-${id}`;
        defs.push(`<clipPath id="${sclip}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`);
        defs.push(
          `<linearGradient id="tb-sg-${id}" x1="0%" y1="0%" x2="100%" y2="0%">` +
            `<stop offset="0%" stop-color="#22d3ee" stop-opacity="0"/>` +
            `<stop offset="35%" stop-color="#ffffff" stop-opacity="0.45"/>` +
            `<stop offset="65%" stop-color="#f472b6" stop-opacity="0.28"/>` +
            `<stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>` +
          `</linearGradient>`,
        );
        badgeOverlay =
          `<g clip-path="url(#${sclip})">` +
            `<rect x="${-w * 0.4}" y="-4" width="${w * 0.34}" height="${h + 8}" fill="url(#tb-sg-${id})" transform="skewX(-22)">` +
              `<animate attributeName="x" dur="${(motionDur * 1.1).toFixed(2)}s" repeatCount="indefinite" values="${(-w * 0.5).toFixed(1)};${(w * 1.35).toFixed(1)}"/>` +
            `</rect>` +
            `<rect x="${-w * 0.4}" y="-4" width="${w * 0.1}" height="${h + 8}" fill="#ffffff" opacity="0.28" transform="skewX(-22)">` +
              `<animate attributeName="x" dur="${(motionDur * 1.1).toFixed(2)}s" begin="0.18s" repeatCount="indefinite" values="${(-w * 0.5).toFixed(1)};${(w * 1.35).toFixed(1)}"/>` +
            `</rect>` +
          `</g>`;
      } else if (logoMotion === "scan") {
        const sclip = `tb-sc-${id}`;
        defs.push(`<clipPath id="${sclip}"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>`);
        defs.push(
          `<linearGradient id="tb-scbg-${id}" x1="0%" y1="0%" x2="0%" y2="100%">` +
            `<stop offset="0%" stop-color="#22d3ee" stop-opacity="0"/>` +
            `<stop offset="100%" stop-color="#22d3ee" stop-opacity="0.45"/>` +
          `</linearGradient>`,
        );
        badgeOverlay =
          `<g clip-path="url(#${sclip})">` +
            `<rect x="0" y="-12" width="${w}" height="10" fill="url(#tb-scbg-${id})">` +
              `<animate attributeName="y" dur="${(motionDur * 0.9).toFixed(2)}s" repeatCount="indefinite" values="-12;${(h + 2).toFixed(1)}"/>` +
            `</rect>` +
            `<rect x="0" y="-2" width="${w}" height="2" fill="#22d3ee">` +
              `<animate attributeName="y" dur="${(motionDur * 0.9).toFixed(2)}s" repeatCount="indefinite" values="-2;${(h + 12).toFixed(1)}"/>` +
            `</rect>` +
          `</g>`;
      } else if (logoMotion === "pulse") {
        const kfName = `lga-${id}`;
        cssList.push(
          `@keyframes ${kfName}{0%,100%{transform:scale(1)}16%{transform:scale(1.24)}30%{transform:scale(0.94)}44%{transform:scale(1.16)}64%{transform:scale(1)}}`,
        );
        iconStyleAttr = ` style="transform-box:fill-box;transform-origin:center;animation:${kfName} ${(motionDur * 0.85).toFixed(2)}s ease-in-out infinite;"`;
        if (node.displayMode !== "text") {
          iconUnderlay =
            `<circle cx="${icx.toFixed(1)}" cy="${icy.toFixed(1)}" r="${(sz * 0.45).toFixed(1)}" fill="none" stroke="${esc(accentCol)}" stroke-width="1.3" opacity="0">` +
              `<animate attributeName="r" dur="${(motionDur * 0.85).toFixed(2)}s" repeatCount="indefinite" values="${(sz * 0.4).toFixed(1)};${(sz * 0.95).toFixed(1)}"/>` +
              `<animate attributeName="opacity" dur="${(motionDur * 0.85).toFixed(2)}s" repeatCount="indefinite" values="0.85;0"/>` +
            `</circle>`;
        }
      } else if (logoMotion === "float") {
        const kfName = `lga-${id}`;
        cssList.push(
          `@keyframes ${kfName}{0%,100%{transform:translate(0px,0px) rotate(0deg)}25%{transform:translate(1.5px,-3px) rotate(-6deg)}50%{transform:translate(0px,-4.5px) rotate(0deg)}75%{transform:translate(-1.5px,-2px) rotate(6deg)}}`,
        );
        iconStyleAttr = ` style="transform-box:fill-box;transform-origin:center;animation:${kfName} ${(motionDur * 1.4).toFixed(2)}s ease-in-out infinite;"`;
        if (node.displayMode !== "text") {
          iconUnderlay =
            `<ellipse cx="${icx.toFixed(1)}" cy="${(icy + sz * 0.56).toFixed(1)}" rx="${(sz * 0.36).toFixed(1)}" ry="1.8" fill="${esc(accentCol)}" opacity="0.28">` +
              `<animate attributeName="rx" dur="${(motionDur * 1.4).toFixed(2)}s" repeatCount="indefinite" values="${(sz * 0.38).toFixed(1)};${(sz * 0.2).toFixed(1)};${(sz * 0.38).toFixed(1)}"/>` +
            `</ellipse>`;
        }
      } else if (logoMotion === "spin") {
        const kfName = `lga-${id}`;
        const orbName = `lgorb-${id}`;
        cssList.push(`@keyframes ${kfName}{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}`);
        cssList.push(`@keyframes ${orbName}{0%{transform:rotate(0deg)}100%{transform:rotate(-360deg)}}`);
        iconStyleAttr = ` style="transform-box:fill-box;transform-origin:center;animation:${kfName} ${(motionDur * 2).toFixed(2)}s linear infinite;"`;
        if (node.displayMode !== "text") {
          iconUnderlay =
            `<g style="transform-box:fill-box;transform-origin:center;animation:${orbName} ${(motionDur * 1.2).toFixed(2)}s linear infinite;">` +
              `<circle cx="${icx.toFixed(1)}" cy="${icy.toFixed(1)}" r="${(sz * 0.72).toFixed(1)}" fill="none" stroke="${esc(accentCol)}" stroke-opacity="0.4" stroke-width="0.9" stroke-dasharray="3 3"/>` +
              `<circle cx="${(icx + sz * 0.72).toFixed(1)}" cy="${icy.toFixed(1)}" r="1.9" fill="#fef08a"/>` +
            `</g>`;
        }
      } else if (logoMotion === "glow") {
        const kfName = `lga-${id}`;
        cssList.push(`@keyframes ${kfName}{0%,100%{opacity:0.88;transform:scale(0.98)}50%{opacity:1;transform:scale(1.08)}}`);
        iconStyleAttr = ` style="transform-box:fill-box;transform-origin:center;animation:${kfName} ${(motionDur * 1.05).toFixed(2)}s ease-in-out infinite;"`;
        if (node.displayMode !== "text") {
          iconUnderlay =
            `<circle cx="${icx.toFixed(1)}" cy="${icy.toFixed(1)}" r="${(sz * 0.65).toFixed(1)}" fill="${esc(accentCol)}" opacity="0.22">` +
              `<animate attributeName="r" dur="${(motionDur * 1.05).toFixed(2)}s" repeatCount="indefinite" values="${(sz * 0.5).toFixed(1)};${(sz * 0.88).toFixed(1)};${(sz * 0.5).toFixed(1)}"/>` +
              `<animate attributeName="opacity" dur="${(motionDur * 1.05).toFixed(2)}s" repeatCount="indefinite" values="0.14;0.42;0.14"/>` +
            `</circle>`;
        }
      } else if (logoMotion === "bounce") {
        const kfName = `lga-${id}`;
        cssList.push(
          `@keyframes ${kfName}{0%,100%{transform:translateY(0) scale(1.06,0.92)}28%{transform:translateY(-5px) scale(0.92,1.1)}58%{transform:translateY(0) scale(1.04,0.95)}78%{transform:translateY(-2px) scale(0.99,1.01)}}`,
        );
        iconStyleAttr = ` style="transform-box:fill-box;transform-origin:center bottom;animation:${kfName} ${(motionDur * 0.72).toFixed(2)}s ease-in-out infinite;"`;
      } else if (logoMotion === "glitch") {
        const kfName = `lga-${id}`;
        cssList.push(
          `@keyframes ${kfName}{0%,72%,100%{transform:translate(0,0)}76%{transform:translate(-2.4px,0.8px)}82%{transform:translate(2.4px,-0.8px)}88%{transform:translate(-1.2px,-0.8px)}}`,
        );
        iconStyleAttr = ` style="transform-box:fill-box;transform-origin:center;animation:${kfName} ${(motionDur * 0.95).toFixed(2)}s steps(1,end) infinite;"`;
        if (node.displayMode !== "text") {
          iconUnderlay =
            `<rect x="${(iconX - 2).toFixed(1)}" y="${(iconY + 2).toFixed(1)}" width="${(sz + 4).toFixed(1)}" height="3" fill="#22d3ee" opacity="0">` +
              `<animate attributeName="opacity" dur="${(motionDur * 0.95).toFixed(2)}s" repeatCount="indefinite" keyTimes="0;0.74;0.77;0.84;1" values="0;0;0.75;0;0"/>` +
            `</rect>` +
            `<rect x="${(iconX + 1).toFixed(1)}" y="${(iconY + sz - 5).toFixed(1)}" width="${(sz + 3).toFixed(1)}" height="3" fill="#f43f5e" opacity="0">` +
              `<animate attributeName="opacity" dur="${(motionDur * 0.95).toFixed(2)}s" repeatCount="indefinite" keyTimes="0;0.79;0.82;0.89;1" values="0;0;0.75;0;0"/>` +
            `</rect>`;
        }
      } else if (logoMotion === "swing") {
        const kfName = `lga-${id}`;
        cssList.push(`@keyframes ${kfName}{0%,100%{transform:rotate(-15deg)}50%{transform:rotate(15deg)}}`);
        iconStyleAttr = ` style="transform-box:fill-box;transform-origin:center top;animation:${kfName} ${(motionDur * 0.9).toFixed(2)}s ease-in-out infinite;"`;
      }
    }

    const wrapIcon = (ix: number, iy: number) =>
      `${iconUnderlay}<g transform="translate(${ix.toFixed(1)},${iy.toFixed(1)}) scale(${(sz / 24).toFixed(3)})"${logoFilter}>` +
        `<g${iconStyleAttr}>${logoMarkup}</g>` +
      `</g>`;

    let inner = "";
    if (node.displayMode === "logo") {
      inner = wrapIcon((w - sz) / 2, (h - sz) / 2);
    } else if (node.displayMode === "text") {
      inner = `<text x="${w / 2}" y="${h / 2 + node.fontSize * 0.35}" text-anchor="middle" fill="${esc(node.textColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="700">${esc(node.label)}</text>`;
    } else {
      inner =
        wrapIcon(iconX, iconY) +
        `<text x="${iconX + sz + node.gap}" y="${h / 2 + node.fontSize * 0.35}" fill="${esc(node.textColor)}" font-family="${esc(node.fontFamily)}" font-size="${node.fontSize}" font-weight="700">${esc(trunc(node.label, 18))}</text>`;
    }

    let badgeFinish = "";
    const explicitNoBorder =
      node.borderWidth <= 0 || borderCol === "" || borderCol === "transparent" || borderCol === "none";
    if (!explicitNoBorder) {
      if (logoStyle === "glossy") {
        badgeFinish = `<rect width="${w}" height="${Math.max(4, h * 0.5)}" rx="${r}" fill="#ffffff" opacity="0.09"/>`;
      } else if (logoStyle === "neon") {
        badgeFinish = `<rect width="${w}" height="${h}" rx="${r}" fill="none" stroke="${esc(accentCol)}" stroke-opacity="0.78" stroke-width="1.5"/>`;
      } else if (logoStyle === "cyber") {
        badgeFinish = `<path d="M 0 8 L 0 0 L 8 0 M ${w - 8} 0 L ${w} 0 L ${w} 8 M 0 ${h - 8} L 0 ${h} L 8 ${h} M ${w - 8} ${h} L ${w} ${h} L ${w} ${h - 8}" fill="none" stroke="#22d3ee" stroke-width="1.6"/>`;
      } else if (logoStyle === "holo") {
        defs.push(
          `<linearGradient id="tb-hlb-${id}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#22d3ee"/><stop offset="50%" stop-color="#a855f7"/><stop offset="100%" stop-color="#f472b6"/></linearGradient>`,
        );
        badgeFinish = `<rect width="${w}" height="${h}" rx="${r}" fill="none" stroke="url(#tb-hlb-${id})" stroke-width="1.5"/>`;
      } else if (logoStyle === "badge3d") {
        badgeFinish = `<rect x="0" y="${h - 3}" width="${w}" height="3" rx="1.5" fill="#020617" opacity="0.75"/>`;
      } else if (logoStyle === "pixel") {
        badgeFinish = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="2" fill="none" stroke="${esc(accentCol)}" stroke-width="1.5" stroke-dasharray="3 2"/>`;
      } else if (logoStyle === "glass") {
        badgeFinish = `<rect width="${w}" height="${h}" rx="${r}" fill="#ffffff" opacity="0.06" stroke="#ffffff" stroke-opacity="0.35" stroke-width="1"/>`;
      }
    }
    content = `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>${badgeFinish}${inner}${badgeOverlay}`;
  } else if (node.type === "stat_card") {
    content = renderStatCardSvg(node, stats, {
      id,
      width: w,
      height: h,
      r,
      fillRef,
      strokeAttr,
      defs,
      replaceVars: (text) => replaceVars(text, stats),
    });
  } else if (node.type === "lang_bar") {
    content = renderLangBarSvg(node, stats, {
      id,
      width: w,
      height: h,
      r,
      fillRef,
      strokeAttr,
      defs,
    });
  } else if (node.type === "repo_card") {
    content = renderRepoCardSvg(node, stats, {
      id,
      width: w,
      height: h,
      r,
      fillRef,
      strokeAttr,
      defs,
    });
  } else if (node.type === "divider") {
    content = renderDividerSvg(node, {
      id,
      width: w,
      height: h,
      speedMult,
      animate: animationsEnabled,
      defs,
    });
  } else if (node.type === "city") {
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      renderContributionCity({ id, width: w, height: h, weeks: stats.weeks, primary: node.accentPrimary, secondary: node.accentSecondary, tertiary: node.accentTertiary, base: node.baseColor, label: node.labelColor, fontFamily: node.fontFamily }) +
      `<text x="16" y="24" fill="${esc(node.accentPrimary)}" font-family="${esc(node.fontFamily)}" font-size="10.5" font-weight="700">${esc(node.title)}</text>` +
      `<text x="${w - 16}" y="24" text-anchor="end" fill="${esc(node.labelColor)}" font-family="${esc(node.fontFamily)}" font-size="10">${fmt(stats.totalContributions)} total · ${stats.activeDays}d active</text>`;
  } else if (node.type === "snake") {
    const dur = Math.max(4, node.sweepSeconds / Math.max(0.2, speedMult));
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      renderContributionGame({
        id,
        ...(node.game ? { game: node.game } : {}),
        width: w,
        height: h,
        weeks: stats.weeks,
        primary: node.snakeColor,
        secondary: node.accentSecondary,
        tertiary: node.accentTertiary,
        emptyCell: node.emptyCellColor,
        label: node.labelColor,
        title: node.title,
        fontFamily: node.fontFamily,
        duration: dur,
        animate: animationsEnabled,
        maxWeeks: 34,
      });
  } else if (node.type === "pond") {
    const dur = Math.max(6, node.speedSeconds / Math.max(0.2, speedMult));
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      renderContributionPond({
        id,
        width: w,
        height: h,
        weeks: stats.weeks,
        waterColor: node.waterColor,
        deepColor: node.deepColor,
        fishPrimary: node.fishPrimary,
        fishSecondary: node.fishSecondary,
        fishTertiary: node.fishTertiary,
        labelColor: node.labelColor,
        title: node.title,
        fontFamily: node.fontFamily,
        speedSeconds: dur,
        animate: animationsEnabled,
      });
  } else if (node.type === "computer") {
    const dur = Math.max(3, node.speedSeconds / Math.max(0.2, speedMult));
    content =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      renderCodeComputer(
        {
          id,
          width: w,
          height: h,
          variant: node.variant,
          language: node.language,
          seed: node.seed,
          title: node.title,
          primary: node.primaryColor,
          secondary: node.secondaryColor,
          accent: node.accentColor,
          screen: node.screenColor,
          label: node.labelColor,
          fontFamily: node.fontFamily,
          speedSeconds: dur,
          animate: animationsEnabled,
        },
        defs,
      );
  } else if (node.type === "link") {
    content = renderLinkNodeSvg(node, {
      id,
      width: w,
      height: h,
      fillRef,
      strokeAttr,
      defs,
    });
  }

  const anim = animationsEnabled ? buildAnimCss(id, node.animation, speedMult) : { css: "", styleAttr: "" };
  if (anim.css) cssList.push(anim.css);

  const transform = `translate(${node.x.toFixed(1)}, ${node.y.toFixed(1)})${node.rotation ? ` rotate(${node.rotation} ${w / 2} ${h / 2})` : ""}`;
  return `<g data-gitskin-node="${esc(node.id)}" transform="${transform}" opacity="${node.opacity.toFixed(2)}" ${glowFilter}>` +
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
