import type {
  CanvasBlock,
  GitHubProfileData,
  SkinRecord,
  SkinTheme,
  ThemePalette,
} from "@/types/skin";

const MONO =
  "'JetBrains Mono','Cascadia Code','Fira Code','SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace";
const SANS =
  "'Inter','Segoe UI',-apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif";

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
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
}

function fmt(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}

function pickAccent(p: ThemePalette, key?: "primary" | "secondary" | "tertiary"): string {
  if (key === "secondary") return p.accentSecondary;
  if (key === "tertiary") return p.accentTertiary;
  return p.accentPrimary;
}

function fontFor(theme: SkinTheme, kind: "mono" | "sans"): string {
  if (theme.fontStyle === "sans" && kind === "mono") return SANS;
  return kind === "mono" ? MONO : SANS;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function spriteSvg(name: string, x: number, y: number, size: number, c1: string, c2: string, bg: string): string {
  const seed = hashSeed(name);
  const n = 6;
  const pad = 5;
  const cell = (size - pad * 2) / n;
  const out = [
    `<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="8" fill="${bg}" stroke="${c1}" stroke-opacity="0.35" stroke-width="1"/>`,
  ];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n / 2; c++) {
      const bit = (seed >>> ((r * 3 + c) % 28)) & 3;
      if (bit !== 0) {
        const fill = bit & 1 ? c1 : c2;
        const op = bit & 2 ? "0.92" : "0.62";
        for (const mc of [c, n - 1 - c]) {
          out.push(
            `<rect x="${(x + pad + mc * cell + 0.5).toFixed(1)}" y="${(y + pad + r * cell + 0.5).toFixed(1)}" width="${(cell - 1).toFixed(1)}" height="${(cell - 1).toFixed(1)}" rx="1.2" fill="${fill}" opacity="${op}"/>`
          );
        }
      }
    }
  }
  return out.join("");
}

function panelShell(id: string, w: number, h: number, theme: SkinTheme, p: ThemePalette, mode: "dark" | "light"): string {
  const glow = ((theme.glowIntensity / 100) * (mode === "dark" ? 0.55 : 0.24)).toFixed(2);
  const r = theme.radius;
  const defs = `
    <linearGradient id="${id}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.panelStart}"/>
      <stop offset="100%" stop-color="${p.panelEnd}"/>
    </linearGradient>
    <radialGradient id="${id}-ga" cx="15%" cy="15%" r="55%">
      <stop offset="0%" stop-color="${p.accentPrimary}" stop-opacity="${glow}"/>
      <stop offset="100%" stop-color="${p.accentPrimary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gb" cx="88%" cy="85%" r="52%">
      <stop offset="0%" stop-color="${p.accentSecondary}" stop-opacity="${(Number(glow) * 0.72).toFixed(2)}"/>
      <stop offset="100%" stop-color="${p.accentSecondary}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${id}-grid" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="${p.border}" stroke-width="0.65" opacity="0.35"/>
    </pattern>
    <pattern id="${id}-scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="${p.textPrimary}" opacity="${mode === "dark" ? "0.04" : "0.02"}"/>
    </pattern>`;
  const bgRects = [
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-bg)"/>`,
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-ga)"/>`,
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-gb)"/>`,
    theme.showGrid ? `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-grid)" opacity="0.65"/>` : "",
    theme.scanlines ? `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-scan)"/>` : "",
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="none" stroke="${p.border}" stroke-width="1.15"/>`,
    `<line x1="28" y1="1.5" x2="${w - 28}" y2="1.5" stroke="${p.accentPrimary}" stroke-opacity="0.55" stroke-width="1.4"/>`,
  ].join("");
  return { defs, bgRects } as unknown as string;
}

function getShellParts(id: string, w: number, h: number, theme: SkinTheme, p: ThemePalette, mode: "dark" | "light") {
  void panelShell;
  const glow = ((theme.glowIntensity / 100) * (mode === "dark" ? 0.55 : 0.24)).toFixed(2);
  const r = theme.radius;
  const defs = `
    <linearGradient id="${id}-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${p.panelStart}"/>
      <stop offset="100%" stop-color="${p.panelEnd}"/>
    </linearGradient>
    <radialGradient id="${id}-ga" cx="14%" cy="16%" r="56%">
      <stop offset="0%" stop-color="${p.accentPrimary}" stop-opacity="${glow}"/>
      <stop offset="100%" stop-color="${p.accentPrimary}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-gb" cx="88%" cy="84%" r="52%">
      <stop offset="0%" stop-color="${p.accentSecondary}" stop-opacity="${(Number(glow) * 0.72).toFixed(2)}"/>
      <stop offset="100%" stop-color="${p.accentSecondary}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${id}-grid" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M 28 0 L 0 0 0 28" fill="none" stroke="${p.border}" stroke-width="0.65" opacity="0.35"/>
    </pattern>
    <pattern id="${id}-scan" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="${p.textPrimary}" opacity="${mode === "dark" ? "0.04" : "0.02"}"/>
    </pattern>`;
  const body = `
    <rect x="0" y="0" width="${w}" height="${h}" fill="${p.canvasBg}"/>
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-bg)"/>
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-ga)"/>
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-gb)"/>
    ${theme.showGrid ? `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-grid)" opacity="0.62"/>` : ""}
    ${theme.scanlines ? `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="url(#${id}-scan)"/>` : ""}
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="${r}" fill="none" stroke="${p.border}" stroke-width="1.15"/>
    <rect x="26" y="1" width="${Math.min(180, w * 0.25)}" height="2" rx="1" fill="${p.accentPrimary}" opacity="0.85"/>`;
  return { defs, body };
}

export function blockIntrinsicHeight(block: CanvasBlock): number {
  switch (block.type) {
    case "hero":
      return 368;
    case "nav_pills":
      return 44;
    case "divider":
      return 30;
    case "hud":
      return 216;
    case "projects":
      return 346;
    case "stack":
      return 210;
    case "city":
      return 350;
    case "snake":
      return 184;
    case "custom_text":
      return block.props.height ?? 116;
    case "footer":
      return 86;
  }
}

export function renderBlockInner(
  block: CanvasBlock,
  theme: SkinTheme,
  stats: GitHubProfileData,
  mode: "dark" | "light"
): { width: number; height: number; defs: string; css: string; body: string } {
  const p = mode === "dark" ? theme.dark : theme.light;
  const w = Math.max(320, Math.min(860, block.width || 860));
  const h = blockIntrinsicHeight(block);
  const id = `${block.id.replace(/[^a-zA-Z0-9_-]/g, "")}-${mode}`;
  const accent = pickAccent(p, block.props.accent);
  const fMono = fontFor(theme, "mono");
  const fSans = SANS;

  if (block.type === "hero") {
    const sh = getShellParts(id, w, h, theme, p, mode);
    const roles = (block.props.typingRoles?.length ? block.props.typingRoles : ["Full-Stack Developer"]).slice(0, 4);
    const cycle = 3.8;
    const total = cycle * roles.length;
    const roleCss = roles
      .map((role, i) => {
        const t0 = (i / roles.length) * 100;
        const t1 = ((i + 0.3) / roles.length) * 100;
        const t2 = ((i + 0.78) / roles.length) * 100;
        const t3 = ((i + 0.94) / roles.length) * 100;
        const ew = Math.max(110, Math.round(role.length * 8.4 + 22));
        return `@keyframes tw-${id}-${i}{0%,${t0.toFixed(1)}%{width:0} ${t1.toFixed(1)}%,${t2.toFixed(1)}%{width:${ew}px} ${t3.toFixed(1)}%,100%{width:0}}` +
          `@keyframes tv-${id}-${i}{0%,${Math.max(0, t0 - 0.1).toFixed(1)}%{opacity:0} ${t0.toFixed(1)}%,${t3.toFixed(1)}%{opacity:1} ${Math.min(100, t3 + 0.1).toFixed(1)}%,100%{opacity:0}}`;
      })
      .join("\n");

    const roleMarkup = roles
      .map((r, i) => {
        const clip = `rc-${id}-${i}`;
        return `<defs><clipPath id="${clip}"><rect x="316" y="108" width="0" height="24" style="animation:tw-${id}-${i} ${total}s steps(22,end) infinite"/></clipPath></defs>` +
          `<text x="316" y="124" clip-path="url(#${clip})" fill="${p.accentPrimary}" font-family="${fMono}" font-size="13.5" font-weight="700" style="opacity:0;animation:tv-${id}-${i} ${total}s linear infinite">${esc(trunc(r, 28))}</text>`;
      })
      .join("");

    const initials = stats.displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() || "")
      .join("");

    const avatarBlock =
      block.props.avatarStyle !== "initials" && stats.avatarDataUri
        ? `<defs><clipPath id="av-${id}"><rect x="64" y="80" width="144" height="144" rx="10"/></clipPath></defs>
           <rect x="64" y="80" width="144" height="144" rx="10" fill="${p.cardBg}"/>
           <image x="64" y="80" width="144" height="144" preserveAspectRatio="xMidYMid slice" clip-path="url(#av-${id})" href="${stats.avatarDataUri}"/>
           <rect x="64" y="80" width="144" height="144" rx="10" fill="none" stroke="${p.accentPrimary}" stroke-opacity="0.55" stroke-width="1.2"/>`
        : `<rect x="64" y="80" width="144" height="144" rx="12" fill="${p.cardBg}" stroke="${p.accentPrimary}" stroke-width="1.4"/>
           <text x="136" y="168" text-anchor="middle" fill="${p.accentPrimary}" font-family="${fSans}" font-size="44" font-weight="800">${esc(initials || "GS")}</text>`;

    const infoRows: [string, string, string][] = [
      ["os", "HumanOS · Developer", p.textPrimary],
      ["stack", trunc(stats.languages.slice(0, 4).map((l) => l.name).join(", "), 42), p.accentSecondary],
      ["repos", `${stats.publicRepos} public (${stats.ownRepos} original)`, p.textPrimary],
      ["activity", `${fmt(stats.totalContributions)} contribs / 1y · ${stats.bestStreak}d streak`, p.accentPrimary],
      ["building", trunc(block.props.buildingText || stats.bio, 42), p.textSecondary],
      ["mission", trunc(block.props.missionText || "Build systems from silicon to cloud", 42), p.accentTertiary],
    ];
    const rows = infoRows
      .map(
        ([k, v, col], idx) =>
          `<text x="296" y="${174 + idx * 21}" fill="${p.accentPrimary}" font-family="${fMono}" font-size="11.5" font-weight="700">${esc(k)}</text>` +
          `<text x="366" y="${174 + idx * 21}" fill="${p.textMuted}" font-family="${fMono}" font-size="11.5">:</text>` +
          `<text x="380" y="${174 + idx * 21}" fill="${col}" font-family="${fMono}" font-size="11.5">${esc(v)}</text>`
      )
      .join("");

    const ansiColors = [p.border, "#fb7185", p.accentPrimary, "#fbbf24", p.accentSecondary, p.accentTertiary, "#2dd4bf", p.textPrimary];
    const ansi = ansiColors.map((col, i) => `<rect x="${296 + i * 28}" y="309" width="22" height="9" rx="2.5" fill="${col}"/>`).join("");

    const dots =
      block.props.showWindowDots !== false
        ? `<circle cx="22" cy="19" r="4.8" fill="#ff5f56"/><circle cx="38" cy="19" r="4.8" fill="#ffbd2e"/><circle cx="54" cy="19" r="4.8" fill="#27c93f"/>`
        : "";

    return {
      width: w,
      height: h,
      defs: `${sh.defs}<linearGradient id="${id}-ttl" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${p.textPrimary}"/><stop offset="65%" stop-color="${p.accentPrimary}"/><stop offset="100%" stop-color="${p.accentSecondary}"/></linearGradient>`,
      css: `@keyframes pulse-${id}{0%,100%{opacity:1}50%{opacity:.35}}@keyframes blink-${id}{0%,49%{opacity:1}50%,100%{opacity:.1}}@keyframes float-${id}{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}${roleCss}`,
      body: `${sh.body}
        <path d="M 1 ${theme.radius} A ${theme.radius} ${theme.radius} 0 0 1 ${theme.radius} 1 L ${w - theme.radius} 1 A ${theme.radius} ${theme.radius} 0 0 1 ${w - 1} ${theme.radius} L ${w - 1} 37 L 1 37 Z" fill="${p.windowBar}"/>
        <line x1="1" y1="37" x2="${w - 1}" y2="37" stroke="${p.border}"/>
        ${dots}
        <text x="${w / 2}" y="23" text-anchor="middle" fill="${p.textSecondary}" font-family="${fMono}" font-size="11">${esc(stats.username.toLowerCase())}@github: ~/profile — zsh</text>
        <rect x="${w - 160}" y="9" width="144" height="19" rx="9.5" fill="${p.cardBg}" stroke="${p.accentPrimary}" stroke-opacity="0.45"/>
        <circle cx="${w - 146}" cy="18.5" r="3" fill="${p.accentPrimary}" style="animation:pulse-${id} 2.2s infinite"/>
        <text x="${w - 136}" y="22" fill="${p.accentPrimary}" font-family="${fMono}" font-size="9" font-weight="700">${esc(trunc(block.props.badge || "ONLINE", 20))}</text>
        <circle cx="804" cy="84" r="1.7" fill="${p.accentPrimary}" opacity="0.65" style="animation:float-${id} 5.2s ease-in-out infinite"/>
        <circle cx="772" cy="276" r="1.5" fill="${p.accentSecondary}" opacity="0.55" style="animation:float-${id} 6.4s ease-in-out infinite"/>
        <line x1="266" y1="54" x2="266" y2="324" stroke="${p.border}" stroke-dasharray="3 4"/>
        <text x="34" y="64" fill="${p.textMuted}" font-family="${fMono}" font-size="9.5" letter-spacing="0.9">[PANE 0 : IDENTITY]</text>
        <rect x="57" y="73" width="158" height="158" rx="13" fill="${p.cardBg}" stroke="${p.border}" stroke-width="1.2"/>
        ${avatarBlock}
        <text x="48" y="260" fill="${p.accentPrimary}" font-family="${fMono}" font-size="11.5" font-weight="700">$ whoami</text>
        <rect x="112" y="249" width="7" height="13" rx="1.2" fill="${p.accentPrimary}" style="animation:blink-${id} 1s steps(2,start) infinite"/>
        <text x="136" y="290" text-anchor="middle" fill="${p.textPrimary}" font-family="${fSans}" font-size="18.5" font-weight="700">${esc(trunc(stats.displayName, 20))}</text>
        <text x="136" y="309" text-anchor="middle" fill="${p.accentPrimary}" font-family="${fMono}" font-size="11">@${esc(stats.username)}</text>
        <text x="296" y="64" fill="${p.textMuted}" font-family="${fMono}" font-size="9.5" letter-spacing="0.9">[PANE 1 : NEOFETCH]</text>
        <text x="296" y="99" fill="url(#${id}-ttl)" font-family="${fSans}" font-size="27" font-weight="800">${esc(trunc(stats.displayName, 26))}</text>
        <text x="296" y="124" fill="${p.accentSecondary}" font-family="${fMono}" font-size="13.5" font-weight="700">&gt;</text>
        ${roleMarkup}
        <line x1="296" y1="143" x2="${w - 28}" y2="143" stroke="${p.border}"/>
        <rect x="296" y="142" width="108" height="2" rx="1" fill="${p.accentPrimary}"/>
        ${rows}
        ${ansi}
        <text x="${w - 28}" y="317" text-anchor="end" fill="${p.textMuted}" font-family="${fMono}" font-size="9.5">src: ${stats.dataSource} · GitSkin Studio</text>
        <path d="M 1 338 L ${w - 1} 338 L ${w - 1} ${h - theme.radius} A ${theme.radius} ${theme.radius} 0 0 1 ${w - theme.radius} ${h - 1} L ${theme.radius} ${h - 1} A ${theme.radius} ${theme.radius} 0 0 1 1 ${h - theme.radius} Z" fill="${p.windowBar}"/>
        <line x1="1" y1="338" x2="${w - 1}" y2="338" stroke="${p.border}"/>
        <rect x="12" y="344" width="60" height="17" rx="4" fill="${p.accentPrimary}"/>
        <text x="42" y="356" text-anchor="middle" fill="${mode === "dark" ? "#031510" : "#ffffff"}" font-family="${fMono}" font-size="9.2" font-weight="800">NORMAL</text>
        <text x="86" y="356" fill="${p.accentPrimary}" font-family="${fMono}" font-size="10.2" font-weight="700">0:profile*</text>
        <text x="164" y="356" fill="${p.textMuted}" font-family="${fMono}" font-size="10.2">1:repos  2:stack  3:city</text>
        <text x="${w - 16}" y="356" text-anchor="end" fill="${p.textMuted}" font-family="${fMono}" font-size="9.8">utf-8 · git:(main)</text>`,
    };
  }

  if (block.type === "nav_pills") {
    const links = (block.props.links?.length ? block.props.links : [{ label: "GitHub", url: `https://github.com/${stats.username}`, primary: true }]).slice(0, 6);
    const pillWidths = links.map((l) => Math.max(96, Math.round(l.label.length * 7.2 + 38)));
    const gap = 10;
    const totalW = pillWidths.reduce((a, b) => a + b, 0) + gap * (links.length - 1);
    let cx = block.props.align === "left" ? 10 : block.props.align === "right" ? w - totalW - 10 : (w - totalW) / 2;
    const pills = links
      .map((l, i) => {
        const pw = pillWidths[i];
        const bg = l.primary ? p.accentPrimary : p.cardBg;
        const st = l.primary ? p.accentPrimary : p.border;
        const tx = l.primary ? (mode === "dark" ? "#031510" : "#ffffff") : p.textPrimary;
        const dot = l.primary ? tx : p.accentPrimary;
        const out = `<rect x="${cx.toFixed(1)}" y="5" width="${pw}" height="34" rx="9" fill="${bg}" stroke="${st}" stroke-width="1.1"/>` +
          `<rect x="${(cx + 14).toFixed(1)}" y="18" width="7" height="7" rx="2" fill="${dot}"/>` +
          `<text x="${(cx + 28).toFixed(1)}" y="26" fill="${tx}" font-family="${fMono}" font-size="11.2" font-weight="700">${esc(trunc(l.label, 18))}</text>`;
        cx += pw + gap;
        return out;
      })
      .join("");
    return { width: w, height: h, defs: "", css: "", body: `<rect width="${w}" height="${h}" fill="${p.canvasBg}"/>${pills}` };
  }

  if (block.type === "divider") {
    const path = `M 16 11 L 195 11 L 207 19 L 372 19 L 384 11 L 476 11 L 488 19 L 653 19 L 665 11 L ${w - 16} 11`;
    return {
      width: w,
      height: h,
      defs: `<linearGradient id="${id}-ln" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="${p.border}" stop-opacity="0.2"/><stop offset="50%" stop-color="${accent}"/><stop offset="100%" stop-color="${p.border}" stop-opacity="0.2"/></linearGradient>`,
      css: "",
      body: `<rect width="${w}" height="${h}" fill="${p.canvasBg}"/>
        <path d="${path}" fill="none" stroke="url(#${id}-ln)" stroke-width="1.45"/>
        <circle cx="195" cy="11" r="2.6" fill="${p.canvasBg}" stroke="${accent}" stroke-width="1.2"/>
        <circle cx="384" cy="11" r="2.6" fill="${p.canvasBg}" stroke="${p.accentSecondary}" stroke-width="1.2"/>
        <circle cx="665" cy="11" r="2.6" fill="${p.canvasBg}" stroke="${p.accentTertiary}" stroke-width="1.2"/>
        <circle r="2.8" fill="${accent}"><animateMotion dur="4.2s" repeatCount="indefinite" path="${path}"/></circle>`,
    };
  }

  if (block.type === "hud") {
    const sh = getShellParts(id, w, h, theme, p, mode);
    const kpis: [string, string, string, string][] = [
      ["CONTRIBUTIONS (1Y)", fmt(stats.totalContributions), `${stats.activeDays} active days`, p.accentPrimary],
      ["PUBLIC REPOS", fmt(stats.publicRepos), `${stats.ownRepos} original`, p.accentSecondary],
      ["BEST STREAK", `${stats.bestStreak}d`, `current: ${stats.currentStreak}d`, p.accentTertiary],
      ["STARS · FORKS", `${stats.totalStars} · ${stats.totalForks}`, `${stats.followers} followers`, "#fbbf24"],
    ];
    const gap = 12;
    const tw = (w - 40 - gap * 3) / 4;
    const tiles = kpis
      .map(([lbl, val, sub, col], i) => {
        const tx = 20 + i * (tw + gap);
        return `<rect x="${tx.toFixed(1)}" y="44" width="${tw.toFixed(1)}" height="94" rx="${theme.cardRadius}" fill="${p.cardBg}" stroke="${p.border}"/>
          <rect x="${(tx + 12).toFixed(1)}" y="44" width="46" height="2.4" rx="1.2" fill="${col}"/>
          <text x="${(tx + 14).toFixed(1)}" y="68" fill="${p.textMuted}" font-family="${fMono}" font-size="9.2" font-weight="700">${esc(lbl)}</text>
          <text x="${(tx + 14).toFixed(1)}" y="106" fill="${p.textPrimary}" font-family="${fSans}" font-size="25" font-weight="800">${esc(val)}</text>
          <circle cx="${(tx + 17).toFixed(1)}" cy="123" r="2.4" fill="${col}"/>
          <text x="${(tx + 25).toFixed(1)}" y="126.5" fill="${p.textSecondary}" font-family="${fMono}" font-size="9.8">${esc(sub)}</text>`;
      })
      .join("");

    const langs = stats.languages.slice(0, 6);
    const totalPct = langs.reduce((a, l) => a + l.percentage, 0) || 100;
    const barW = w - 40;
    let bx = 20;
    const segs = langs
      .map((l, i) => {
        const sw = i === langs.length - 1 ? 20 + barW - bx : (l.percentage / totalPct) * barW;
        const rStr = `<rect x="${bx.toFixed(1)}" y="168" width="${Math.max(2, sw - 1.5).toFixed(1)}" height="11" fill="${l.color}"/>`;
        bx += sw;
        return rStr;
      })
      .join("");
    const legStep = barW / Math.max(1, langs.length);
    const legend = langs
      .map((l, i) => {
        const lx = 20 + i * legStep;
        return `<circle cx="${lx + 5}" cy="197" r="3.4" fill="${l.color}"/><text x="${lx + 13}" y="200.5" fill="${p.textPrimary}" font-family="${fMono}" font-size="10" font-weight="600">${esc(l.name)} ${l.percentage}%</text>`;
      })
      .join("");

    return {
      width: w,
      height: h,
      defs: `${sh.defs}<clipPath id="${id}-bar"><rect x="20" y="168" width="${barW}" height="11" rx="5.5"/></clipPath>`,
      css: "",
      body: `${sh.body}
        <text x="20" y="29" fill="${accent}" font-family="${fMono}" font-size="10.5" font-weight="700">&gt; ${esc(block.props.title || "TELEMETRY.HUD")}</text>
        <text x="165" y="29" fill="${p.textMuted}" font-family="${fMono}" font-size="9.8">// ${esc(block.props.subtitle || "LIVE GITHUB METRICS")}</text>
        ${tiles}
        <text x="20" y="159" fill="${p.textMuted}" font-family="${fMono}" font-size="9.2" font-weight="700">LANGUAGE DISTRIBUTION</text>
        <rect x="20" y="168" width="${barW}" height="11" rx="5.5" fill="${p.cardBg}" stroke="${p.border}"/>
        <g clip-path="url(#${id}-bar)">${segs}</g>
        ${legend}`,
    };
  }

  if (block.type === "projects") {
    const sh = getShellParts(id, w, h, theme, p, mode);
    const repos = stats.topRepos.slice(0, 4);
    const cw = (w - 52) / 2;
    const ch = 136;
    const accents = [p.accentPrimary, p.accentSecondary, p.accentTertiary, "#fbbf24"];
    const cards = repos
      .map((repo, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const cx = 20 + col * (cw + 12);
        const cy = 48 + row * (ch + 12);
        const ac = accents[i % accents.length];
        return `<rect x="${cx.toFixed(1)}" y="${cy}" width="${cw.toFixed(1)}" height="${ch}" rx="${theme.cardRadius}" fill="${p.cardBg}" stroke="${p.border}"/>
          <rect x="${(cx + 14).toFixed(1)}" y="${cy}" width="64" height="2.4" rx="1.2" fill="${ac}"/>
          ${spriteSvg(repo.name, cx + 16, cy + 16, 42, ac, accents[(i + 1) % 4], p.windowBar)}
          <text x="${(cx + 70).toFixed(1)}" y="${cy + 36}" fill="${p.textPrimary}" font-family="${fSans}" font-size="${repo.name.length > 20 ? 13 : 15}" font-weight="700">${esc(trunc(repo.name, 26))}</text>
          <text x="${(cx + 70).toFixed(1)}" y="${cy + 52}" fill="${p.textMuted}" font-family="${fMono}" font-size="9.5">updated ${esc(repo.pushedAt)}</text>
          <text x="${(cx + 16).toFixed(1)}" y="${cy + 82}" fill="${p.textSecondary}" font-family="${fSans}" font-size="11">${esc(trunc(repo.description, 60))}</text>
          <line x1="${(cx + 16).toFixed(1)}" y1="${cy + 102}" x2="${(cx + cw - 16).toFixed(1)}" y2="${cy + 102}" stroke="${p.border}" stroke-width="0.8"/>
          <text x="${(cx + 16).toFixed(1)}" y="${cy + 121}" fill="${p.textPrimary}" font-family="${fMono}" font-size="9.8" font-weight="600">● ${esc(repo.language)}</text>
          <text x="${(cx + cw - 18).toFixed(1)}" y="${cy + 121}" text-anchor="end" fill="${p.textSecondary}" font-family="${fMono}" font-size="10">★ ${repo.stars}   ⑂ ${repo.forks}   ↗</text>`;
      })
      .join("");
    return {
      width: w,
      height: h,
      defs: sh.defs,
      css: "",
      body: `${sh.body}
        <text x="20" y="30" fill="${accent}" font-family="${fMono}" font-size="10.5" font-weight="700">&gt; ${esc(block.props.title || "SELECTED PROJECTS")}</text>
        <text x="190" y="30" fill="${p.textMuted}" font-family="${fMono}" font-size="9.8">// ${esc(block.props.subtitle || "Live metadata & procedural sprites")}</text>
        ${cards}`,
    };
  }

  if (block.type === "stack") {
    const sh = getShellParts(id, w, h, theme, p, mode);
    const tags = (block.props.stackTags?.length
      ? block.props.stackTags
      : ["Node.js", "Python", "Docker", "TypeScript", "React", "ESP8266", "C++", "AI / RAG", "PostgreSQL", "Linux"]
    ).slice(0, 12);
    const cols = 4;
    const gap = 10;
    const pw = (w - 40 - gap * (cols - 1)) / cols;
    const palette = [p.accentPrimary, p.accentSecondary, p.accentTertiary, "#fbbf24"];
    const chips = tags
      .map((tag, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = 20 + col * (pw + gap);
        const y = 52 + row * 46;
        const ac = palette[i % palette.length];
        return `<rect x="${x.toFixed(1)}" y="${y}" width="${pw.toFixed(1)}" height="36" rx="${theme.cardRadius}" fill="${p.cardBg}" stroke="${p.border}"/>
          <rect x="${x.toFixed(1)}" y="${y + 8}" width="3" height="20" rx="1.5" fill="${ac}"/>
          <circle cx="${(x + 20).toFixed(1)}" cy="${y + 18}" r="4.2" fill="${ac}" opacity="0.85"/>
          <text x="${(x + 32).toFixed(1)}" y="${y + 22}" fill="${p.textPrimary}" font-family="${fMono}" font-size="11" font-weight="700">${esc(trunc(tag, 16))}</text>`;
      })
      .join("");
    return {
      width: w,
      height: h,
      defs: sh.defs,
      css: "",
      body: `${sh.body}
        <text x="20" y="30" fill="${p.accentPrimary}" font-family="${fMono}" font-size="10.5" font-weight="700">&gt; ${esc(block.props.title || "STACK.ARCHITECTURE")}</text>
        <text x="195" y="30" fill="${p.textMuted}" font-family="${fMono}" font-size="9.8">// ${esc(block.props.subtitle || "Core engineering tools")}</text>
        ${chips}`,
    };
  }

  if (block.type === "city") {
    const sh = getShellParts(id, w, h, theme, p, mode);
    const weeks = stats.weeks.slice(-52);
    const sx = 12.2;
    const sy = 3.0;
    const dx = 13.0;
    const dyStep = 6.8;
    const ox = 152;
    const oy = 114;
    const ux = sx * 0.43;
    const uy = sy * 0.43;
    const vx = -dx * 0.43;
    const vy = dyStep * 0.43;
    const lvlColors: [string, string, string][] =
      mode === "dark"
        ? [
            [p.cardBg, p.windowBar, p.canvasBg],
            ["#0f513f", "#0b3d30", "#082d23"],
            [p.accentPrimary, p.accentPrimary, "#047857"],
            [p.accentSecondary, p.accentPrimary, "#059669"],
            [p.accentTertiary, p.accentSecondary, p.accentPrimary],
          ]
        : [
            ["#e2ecea", "#cbd9d6", "#b8cac6"],
            ["#a7f3d0", "#6ee7b7", "#34d399"],
            [p.accentPrimary, p.accentPrimary, "#059669"],
            [p.accentSecondary, p.accentPrimary, "#0284c7"],
            [p.accentTertiary, p.accentSecondary, p.accentPrimary],
          ];
    const hb = [3, 14, 26, 40, 56];
    const maxC = Math.max(1, stats.maxDayCount);
    const towers: string[] = [];
    for (let wx = 0; wx < weeks.length; wx++) {
      const wk = weeks[wx] || [];
      for (let d = 0; d < Math.min(7, wk.length); d++) {
        const day = wk[d];
        const lvl = Math.max(0, Math.min(4, day.level));
        const [tc, lc, rc] = lvlColors[lvl];
        const bh = lvl === 0 ? hb[0] : Math.min(68, hb[lvl] + (day.count / maxC) * 12);
        const cx = ox + wx * sx - d * dx;
        const cy = oy + wx * sy + d * dyStep;
        const cn = [cx - ux - vx, cy - uy - vy];
        const ce = [cx + ux - vx, cy + uy - vy];
        const cs = [cx + ux + vx, cy + uy + vy];
        const cw = [cx - ux + vx, cy - uy + vy];
        const tn = [cn[0], cn[1] - bh];
        const te = [ce[0], ce[1] - bh];
        const ts = [cs[0], cs[1] - bh];
        const twp = [cw[0], cw[1] - bh];
        const poly = (pts: number[][]) => pts.map((pt) => `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`).join(" ");
        if (lvl === 0) {
          towers.push(`<polygon points="${poly([tn, te, ts, twp])}" fill="${tc}" stroke="${p.border}" stroke-width="0.35" opacity="0.85"/>`);
        } else {
          towers.push(
            `<polygon points="${poly([twp, ts, cs, cw])}" fill="${lc}" opacity="0.86"/>` +
              `<polygon points="${poly([te, ts, cs, ce])}" fill="${rc}" opacity="0.96"/>` +
              `<polygon points="${poly([tn, te, ts, twp])}" fill="${tc}"/>`
          );
        }
      }
    }
    return {
      width: w,
      height: h,
      defs: sh.defs,
      css: "",
      body: `${sh.body}
        <text x="20" y="29" fill="${accent}" font-family="${fMono}" font-size="10.5" font-weight="700">&gt; ${esc(block.props.title || "CONTRIBUTION.CITY")}</text>
        <text x="180" y="29" fill="${p.textMuted}" font-family="${fMono}" font-size="9.8">// ${esc(block.props.subtitle || "52-week isometric voxel skyline")}</text>
        <text x="${w - 20}" y="29" text-anchor="end" fill="${p.accentSecondary}" font-family="${fMono}" font-size="10" font-weight="700">${fmt(stats.totalContributions)} total · ${stats.activeDays}d active</text>
        ${towers.join("")}
        <text x="20" y="330" fill="${p.textMuted}" font-family="${fMono}" font-size="9.4">pure-math SVG isometric projection · every tower = 1 day</text>`,
    };
  }

  if (block.type === "snake") {
    const sh = getShellParts(id, w, h, theme, p, mode);
    const weeks = stats.weeks.slice(-36);
    const cell = 15.8;
    const gap = 4.0;
    const step = cell + gap;
    const gx0 = (w - (weeks.length * step - gap)) / 2;
    const gy0 = 40;
    const route: [number, number][] = [];
    for (let c = 0; c < weeks.length; c++) {
      if (c % 2 === 0) for (let r = 0; r < 7; r++) route.push([c, r]);
      else for (let r = 6; r >= 0; r--) route.push([c, r]);
    }
    const idxMap = new Map(route.map((pt, i) => [`${pt[0]},${pt[1]}`, i]));
    const totalSteps = Math.max(1, route.length - 1);
    const pathD = "M " + route.map(([c, r]) => `${(gx0 + c * step + cell / 2).toFixed(1)} ${(gy0 + r * step + cell / 2).toFixed(1)}`).join(" L ");
    const baseCol = mode === "dark" ? "#132224" : "#e2ecea";
    const cells: string[] = [];
    for (let c = 0; c < weeks.length; c++) {
      const wk = weeks[c] || [];
      for (let r = 0; r < Math.min(7, wk.length); r++) {
        const lvl = wk[r].level;
        const x = gx0 + c * step;
        const y = gy0 + r * step;
        if (lvl > 0) {
          const fill = lvl === 4 ? p.accentSecondary : p.accentPrimary;
          const op = (0.35 + lvl * 0.16).toFixed(2);
          const t = Math.max(0.01, Math.min(0.95, (idxMap.get(`${c},${r}`) ?? 0) / totalSteps));
          cells.push(
            `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="3.5" fill="${baseCol}"/>` +
              `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="3.5" fill="${fill}" opacity="${op}">` +
              `<animate attributeName="opacity" dur="24s" repeatCount="indefinite" keyTimes="0;${t.toFixed(3)};${Math.min(0.97, t + 0.012).toFixed(3)};0.99;1" values="${op};${op};0.08;0.08;${op}"/></rect>`
          );
        } else {
          cells.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${cell}" height="${cell}" rx="3.5" fill="${baseCol}"/>`);
        }
      }
    }
    const segs = [
      [0.64, 3.0, p.accentTertiary],
      [0.48, 3.7, p.accentSecondary],
      [0.32, 4.4, p.accentSecondary],
      [0.16, 5.1, p.accentPrimary],
      [0.0, 5.9, p.accentPrimary],
    ]
      .map(
        ([lag, rad, col]) =>
          `<rect x="${-Number(rad)}" y="${-Number(rad)}" width="${Number(rad) * 2}" height="${Number(rad) * 2}" rx="2.5" fill="${col}"><animateMotion dur="24s" begin="${-Number(lag)}s" repeatCount="indefinite" path="${pathD}"/></rect>`
      )
      .join("");
    return {
      width: w,
      height: h,
      defs: sh.defs,
      css: "",
      body: `${sh.body}
        <text x="20" y="25" fill="${p.accentPrimary}" font-family="${fMono}" font-size="10.5" font-weight="700">&gt; ${esc(block.props.title || "SNAKE.STREAM")}</text>
        <text x="152" y="25" fill="${p.textMuted}" font-family="${fMono}" font-size="9.8">// ${esc(block.props.subtitle || "Animated sweep across live commits")}</text>
        ${cells.join("")}${segs}`,
    };
  }

  if (block.type === "custom_text") {
    const sh = getShellParts(id, w, h, theme, p, mode);
    const align = block.props.align || "left";
    const tx = align === "center" ? w / 2 : align === "right" ? w - 26 : 26;
    const anchor = align === "center" ? "middle" : align === "right" ? "end" : "start";
    const fs = block.props.fontSize || 20;
    const cta = block.props.ctaText
      ? `<rect x="${align === "center" ? w / 2 - 68 : align === "right" ? w - 162 : 26}" y="${h - 40}" width="136" height="26" rx="7" fill="${accent}"/>
         <text x="${align === "center" ? w / 2 : align === "right" ? w - 94 : 94}" y="${h - 23}" text-anchor="middle" fill="${mode === "dark" ? "#031510" : "#ffffff"}" font-family="${fMono}" font-size="10.5" font-weight="700">${esc(trunc(block.props.ctaText, 18))}</text>`
      : "";
    return {
      width: w,
      height: h,
      defs: sh.defs,
      css: "",
      body: `${sh.body}
        <text x="${tx}" y="${block.props.ctaText ? 38 : h / 2 - 4}" text-anchor="${anchor}" fill="${p.textPrimary}" font-family="${fSans}" font-size="${fs}" font-weight="800">${esc(block.props.title || "Custom Heading")}</text>
        <text x="${tx}" y="${block.props.ctaText ? 60 : h / 2 + 18}" text-anchor="${anchor}" fill="${p.textSecondary}" font-family="${fMono}" font-size="11.5">${esc(trunc(block.props.subtitle || "Edit this block freely from the right inspector.", 80))}</text>
        ${cta}`,
    };
  }

  // Footer
  const sh = getShellParts(id, w, h, theme, p, mode);
  const wave = Array.from({ length: 41 }, (_, i) => {
    const x = (i / 40) * w;
    const y = 26 + Math.sin((i / 40) * Math.PI * 6) * 6;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" L ");
  const waveShift = Array.from({ length: 41 }, (_, i) => {
    const x = (i / 40) * w;
    const y = 26 + Math.sin((i / 40) * Math.PI * 6 + Math.PI) * 6;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" L ");
  return {
    width: w,
    height: h,
    defs: sh.defs,
    css: "",
    body: `${sh.body}
      <path d="M ${wave}" fill="none" stroke="${p.accentPrimary}" stroke-opacity="0.7" stroke-width="1.5"><animate attributeName="d" dur="6s" repeatCount="indefinite" values="M ${wave};M ${waveShift};M ${wave}"/></path>
      <text x="${w / 2}" y="55" text-anchor="middle" fill="${p.textPrimary}" font-family="${fMono}" font-size="11" font-weight="700">${esc(block.props.title || stats.username)}</text>
      <text x="${w / 2}" y="72" text-anchor="middle" fill="${p.textMuted}" font-family="${fMono}" font-size="9.5">${esc(block.props.subtitle || "Built with GitSkin Studio · 100% Free Stack")}</text>`,
  };
}

export function compileBlockSvg(
  block: CanvasBlock,
  theme: SkinTheme,
  stats: GitHubProfileData,
  mode: "dark" | "light"
): string {
  const res = renderBlockInner(block, theme, stats, mode);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${res.width}" height="${res.height}" viewBox="0 0 ${res.width} ${res.height}" role="img">
  <title>${esc(block.label)}</title>
  <defs>${res.defs}</defs>
  <style>${res.css}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
  ${res.body}
</svg>`;
}

export function compileFullSkinSvg(
  skin: Pick<SkinRecord, "name" | "theme" | "blocks" | "layoutMode">,
  stats: GitHubProfileData,
  mode: "dark" | "light"
): string {
  const visible = skin.blocks.filter((b) => b.visible);
  const p = mode === "dark" ? skin.theme.dark : skin.theme.light;
  const masterW = 860;
  let yCursor = 0;
  const defs: string[] = [];
  const css: string[] = [];
  const groups: string[] = [];

  for (const blk of visible) {
    const inner = renderBlockInner(blk, skin.theme, stats, mode);
    const tx = skin.layoutMode === "free" ? blk.x : (masterW - inner.width) / 2;
    const ty = skin.layoutMode === "free" ? blk.y : yCursor;
    defs.push(inner.defs);
    if (inner.css) css.push(inner.css);
    groups.push(`<g transform="translate(${tx.toFixed(1)}, ${ty.toFixed(1)})">${inner.body}</g>`);
    yCursor = Math.max(yCursor + inner.height + 14, ty + inner.height + 14);
  }

  const totalH = Math.max(120, yCursor - 14);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${masterW}" height="${totalH}" viewBox="0 0 ${masterW} ${totalH}" role="img">
  <title>${esc(skin.name)} — ${esc(stats.username)}</title>
  <defs>${defs.join("\n")}</defs>
  <style>${css.join("\n")}@media (prefers-reduced-motion: reduce){*{animation:none!important}}</style>
  <rect width="${masterW}" height="${totalH}" fill="${p.canvasBg}"/>
  ${groups.join("\n")}
</svg>`;
}

export function compileReadmeMarkdown(
  skin: Pick<SkinRecord, "slug" | "name" | "blocks">,
  username: string,
  originUrl: string
): string {
  const cleanOrigin = originUrl.replace(/\/+$/, "");
  const u = encodeURIComponent(username.trim().replace(/^@/, "") || "Biltu-Samanta");
  const slug = encodeURIComponent(skin.slug);
  const lines: string[] = [];

  for (const blk of skin.blocks.filter((b) => b.visible)) {
    const darkUrl = `${cleanOrigin}/api/render?slug=${slug}&username=${u}&block=${encodeURIComponent(blk.id)}&mode=dark`;
    const lightUrl = `${cleanOrigin}/api/render?slug=${slug}&username=${u}&block=${encodeURIComponent(blk.id)}&mode=light`;
    lines.push(
      `<p align="center">`,
      `  <a href="https://github.com/${u}"><picture>`,
      `    <source media="(prefers-color-scheme: light)" srcset="${lightUrl}" />`,
      `    <img src="${darkUrl}" width="100%" alt="${esc(blk.label)}" />`,
      `  </picture></a>`,
      `</p>`,
      ``
    );
  }

  lines.push(
    `<p align="center"><sub>Generated with <b>GitSkin Studio</b> · Skin: <code>${esc(skin.name)}</code></sub></p>`,
    ``
  );
  return lines.join("\n");
}
