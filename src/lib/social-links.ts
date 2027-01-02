import {
  siBehance,
  siBluesky,
  siDevdotto,
  siDiscord,
  siDribbble,
  siFacebook,
  siFigma,
  siGithub,
  siGitlab,
  siGmail,
  siHackerrank,
  siHashnode,
  siHuggingface,
  siInstagram,
  siKaggle,
  siLeetcode,
  siLinktree,
  siMastodon,
  siMedium,
  siNotion,
  siNpm,
  siPinterest,
  siReddit,
  siSnapchat,
  siSpotify,
  siStackoverflow,
  siSubstack,
  siTelegram,
  siThreads,
  siTiktok,
  siTwitch,
  siWhatsapp,
  siX,
  siYoutube,
} from "simple-icons";
import type { LinkNode, LinkPlatform, LinkStyle, SceneDocument } from "@/types/scene";

export type LinkCategory = "Core" | "Social" | "Dev" | "Content" | "Contact";

export interface LinkPlatformMeta {
  id: LinkPlatform;
  label: string;
  category: LinkCategory;
  brandColor: string;
  placeholder: string;
  shieldsLogo?: string;
  path?: string;
  markup?: (color: string) => string;
}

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

// Custom 24x24 vector marks for platforms not exported by this simple-icons version
const LINKEDIN_PATH =
  "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z";

const GLOBE_MARKUP = (c: string) =>
  `<circle cx="12" cy="12" r="9.5" fill="none" stroke="${esc(c)}" stroke-width="2"/>` +
  `<ellipse cx="12" cy="12" rx="4.2" ry="9.5" fill="none" stroke="${esc(c)}" stroke-width="1.6"/>` +
  `<line x1="2.8" y1="12" x2="21.2" y2="12" stroke="${esc(c)}" stroke-width="1.6"/>` +
  `<path d="M4.2 7.5H19.8M4.2 16.5H19.8" stroke="${esc(c)}" stroke-width="1.3" opacity="0.85"/>`;

const CODEPEN_MARKUP = (c: string) =>
  `<polygon points="12,2 22,8.5 22,15.5 12,22 2,15.5 2,8.5" fill="none" stroke="${esc(c)}" stroke-width="1.8" stroke-linejoin="round"/>` +
  `<path d="M12 2V8.5M12 15.5V22M2 8.5L12 15.5L22 8.5M2 15.5L12 8.5L22 15.5" fill="none" stroke="${esc(c)}" stroke-width="1.6" stroke-linejoin="round"/>`;

const RESUME_MARKUP = (c: string) =>
  `<path d="M6 2.5h8.5L19 7v14.5H6z" fill="none" stroke="${esc(c)}" stroke-width="1.9" stroke-linejoin="round"/>` +
  `<path d="M14 2.5V7.5H19M9 12h7M9 15.5h7M9 19h4.5" fill="none" stroke="${esc(c)}" stroke-width="1.6" stroke-linecap="round"/>`;

const BLOG_MARKUP = (c: string) =>
  `<circle cx="6" cy="18" r="2.2" fill="${esc(c)}"/>` +
  `<path d="M4 11a9 9 0 0 1 9 9M4 5a15 15 0 0 1 15 15" fill="none" stroke="${esc(c)}" stroke-width="2.1" stroke-linecap="round"/>`;

const CHAIN_MARKUP = (c: string) =>
  `<path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.5 1.5M14 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.5-1.5" fill="none" stroke="${esc(c)}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;

function siPlatform(
  id: LinkPlatform,
  label: string,
  category: LinkCategory,
  si: { path: string; hex: string },
  placeholder: string,
  overrides?: { brandColor?: string; shieldsLogo?: string },
): LinkPlatformMeta {
  return {
    id,
    label,
    category,
    brandColor: overrides?.brandColor ?? `#${si.hex}`,
    placeholder,
    ...(overrides?.shieldsLogo ? { shieldsLogo: overrides.shieldsLogo } : {}),
    path: si.path,
  };
}

export const LINK_PLATFORMS: LinkPlatformMeta[] = [
  // ── Core ──
  {
    id: "portfolio",
    label: "Portfolio",
    category: "Core",
    brandColor: "#10b981",
    placeholder: "https://yourname.dev",
    markup: GLOBE_MARKUP,
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    category: "Core",
    brandColor: "#0a66c2",
    placeholder: "https://linkedin.com/in/username",
    path: LINKEDIN_PATH,
  },
  siPlatform("instagram", "Instagram", "Core", siInstagram, "https://instagram.com/username", {
    brandColor: "#e4405f",
    shieldsLogo: "instagram",
  }),
  siPlatform("x", "X / Twitter", "Core", siX, "https://x.com/username", {
    brandColor: "#e2e8f0",
    shieldsLogo: "x",
  }),
  siPlatform("youtube", "YouTube", "Core", siYoutube, "https://youtube.com/@channel", {
    brandColor: "#ff0000",
    shieldsLogo: "youtube",
  }),
  siPlatform("github", "GitHub", "Core", siGithub, "https://github.com/username", {
    brandColor: "#e2e8f0",
    shieldsLogo: "github",
  }),
  {
    id: "email",
    label: "Email",
    category: "Core",
    brandColor: "#ea4335",
    placeholder: "mailto:you@domain.com",
    shieldsLogo: "gmail",
    path: siGmail.path,
  },
  {
    id: "resume",
    label: "Resume / CV",
    category: "Core",
    brandColor: "#38bdf8",
    placeholder: "https://yourname.dev/resume.pdf",
    markup: RESUME_MARKUP,
  },
  {
    id: "custom",
    label: "Custom Link",
    category: "Core",
    brandColor: "#a78bfa",
    placeholder: "https://any-platform.com/you",
    markup: CHAIN_MARKUP,
  },

  // ── Social ──
  siPlatform("discord", "Discord", "Social", siDiscord, "https://discord.gg/invite", {
    brandColor: "#5865f2",
    shieldsLogo: "discord",
  }),
  siPlatform("telegram", "Telegram", "Social", siTelegram, "https://t.me/username", {
    brandColor: "#26a5e4",
    shieldsLogo: "telegram",
  }),
  siPlatform("whatsapp", "WhatsApp", "Social", siWhatsapp, "https://wa.me/15551234567", {
    brandColor: "#25d366",
    shieldsLogo: "whatsapp",
  }),
  siPlatform("threads", "Threads", "Social", siThreads, "https://threads.net/@username", {
    brandColor: "#f8fafc",
    shieldsLogo: "threads",
  }),
  siPlatform("bluesky", "Bluesky", "Social", siBluesky, "https://bsky.app/profile/you.bsky.social", {
    brandColor: "#1185fe",
    shieldsLogo: "bluesky",
  }),
  siPlatform("mastodon", "Mastodon", "Social", siMastodon, "https://mastodon.social/@username", {
    brandColor: "#6364ff",
    shieldsLogo: "mastodon",
  }),
  siPlatform("reddit", "Reddit", "Social", siReddit, "https://reddit.com/u/username", {
    brandColor: "#ff4500",
    shieldsLogo: "reddit",
  }),
  siPlatform("facebook", "Facebook", "Social", siFacebook, "https://facebook.com/username", {
    brandColor: "#0866ff",
    shieldsLogo: "facebook",
  }),
  siPlatform("tiktok", "TikTok", "Social", siTiktok, "https://tiktok.com/@username", {
    brandColor: "#f43f5e",
    shieldsLogo: "tiktok",
  }),
  siPlatform("snapchat", "Snapchat", "Social", siSnapchat, "https://snapchat.com/add/username", {
    brandColor: "#facc15",
    shieldsLogo: "snapchat",
  }),
  siPlatform("pinterest", "Pinterest", "Social", siPinterest, "https://pinterest.com/username", {
    brandColor: "#e60023",
    shieldsLogo: "pinterest",
  }),

  // ── Dev ──
  siPlatform("gitlab", "GitLab", "Dev", siGitlab, "https://gitlab.com/username", {
    shieldsLogo: "gitlab",
  }),
  {
    id: "codepen",
    label: "CodePen",
    category: "Dev",
    brandColor: "#e2e8f0",
    placeholder: "https://codepen.io/username",
    markup: CODEPEN_MARKUP,
  },
  siPlatform("stackoverflow", "Stack Overflow", "Dev", siStackoverflow, "https://stackoverflow.com/users/id", {
    shieldsLogo: "stackoverflow",
  }),
  siPlatform("leetcode", "LeetCode", "Dev", siLeetcode, "https://leetcode.com/u/username", {
    shieldsLogo: "leetcode",
  }),
  siPlatform("hackerrank", "HackerRank", "Dev", siHackerrank, "https://hackerrank.com/profile/username", {
    shieldsLogo: "hackerrank",
  }),
  siPlatform("kaggle", "Kaggle", "Dev", siKaggle, "https://kaggle.com/username", {
    shieldsLogo: "kaggle",
  }),
  siPlatform("huggingface", "Hugging Face", "Dev", siHuggingface, "https://huggingface.co/username", {
    shieldsLogo: "huggingface",
  }),
  siPlatform("npm", "npm", "Dev", siNpm, "https://npmjs.com/~username", {
    shieldsLogo: "npm",
  }),

  // ── Content & Design ──
  siPlatform("medium", "Medium", "Content", siMedium, "https://medium.com/@username", {
    brandColor: "#f8fafc",
    shieldsLogo: "medium",
  }),
  siPlatform("devto", "Dev.to", "Content", siDevdotto, "https://dev.to/username", {
    brandColor: "#e2e8f0",
    shieldsLogo: "devdotto",
  }),
  siPlatform("hashnode", "Hashnode", "Content", siHashnode, "https://hashnode.com/@username", {
    shieldsLogo: "hashnode",
  }),
  siPlatform("substack", "Substack", "Content", siSubstack, "https://you.substack.com", {
    shieldsLogo: "substack",
  }),
  {
    id: "blog",
    label: "Blog / RSS",
    category: "Content",
    brandColor: "#fb923c",
    placeholder: "https://blog.yourname.dev",
    markup: BLOG_MARKUP,
  },
  siPlatform("dribbble", "Dribbble", "Content", siDribbble, "https://dribbble.com/username", {
    shieldsLogo: "dribbble",
  }),
  siPlatform("behance", "Behance", "Content", siBehance, "https://behance.net/username", {
    shieldsLogo: "behance",
  }),
  siPlatform("figma", "Figma", "Content", siFigma, "https://figma.com/@username", {
    shieldsLogo: "figma",
  }),
  siPlatform("twitch", "Twitch", "Content", siTwitch, "https://twitch.tv/username", {
    shieldsLogo: "twitch",
  }),
  siPlatform("spotify", "Spotify", "Content", siSpotify, "https://open.spotify.com/user/id", {
    shieldsLogo: "spotify",
  }),

  // ── Contact / Hubs ──
  siPlatform("linktree", "Linktree", "Contact", siLinktree, "https://linktr.ee/username", {
    shieldsLogo: "linktree",
  }),
  siPlatform("notion", "Notion", "Contact", siNotion, "https://you.notion.site", {
    brandColor: "#f8fafc",
    shieldsLogo: "notion",
  }),
];

export const LINK_CATEGORIES: LinkCategory[] = ["Core", "Social", "Dev", "Content", "Contact"];

export function getLinkPlatform(id: LinkPlatform): LinkPlatformMeta {
  return (
    LINK_PLATFORMS.find((p) => p.id === id) ??
    LINK_PLATFORMS.find((p) => p.id === "custom")!
  );
}

/**
 * Renders the 24x24 icon markup for a platform.
 */
export function renderLinkIconMarkup(platform: LinkPlatformMeta, color: string): string {
  const safeColor = color || platform.brandColor;
  if (platform.markup) return platform.markup(safeColor);
  if (platform.path) return `<path d="${platform.path}" fill="${esc(safeColor)}"/>`;
  return CHAIN_MARKUP(safeColor);
}

/**
 * Normalizes and validates user-entered URLs so SVG/README exports never allow unsafe schemes.
 * Allows https:, http:, and mailto: links only.
 */
export function sanitizeLinkUrl(raw: string | undefined | null): string | null {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;

  // Check explicit schemes first so mailto: never gets double-prefixed and unsafe schemes are blocked
  const schemeMatch = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(trimmed);
  if (schemeMatch) {
    const scheme = schemeMatch[1]!.toLowerCase();
    if (scheme !== "http" && scheme !== "https" && scheme !== "mailto") {
      return null;
    }
    try {
      const parsed = new URL(trimmed);
      if (scheme === "mailto") {
        return parsed.pathname && parsed.pathname.includes("@") ? parsed.toString() : null;
      }
      return parsed.hostname ? parsed.toString() : null;
    } catch {
      return null;
    }
  }

  // Bare email address -> mailto:
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return `mailto:${trimmed}`;
  }

  // No scheme provided (e.g., "instagram.com/alex" or "alex.dev")
  if (/\s/.test(trimmed) || !trimmed.includes(".")) return null;
  try {
    const parsed = new URL(`https://${trimmed}`);
    return parsed.hostname && parsed.hostname.includes(".") ? parsed.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Auto-detects the closest social/developer platform from a pasted URL.
 */
export function detectPlatformFromUrl(raw: string): LinkPlatform {
  const clean = sanitizeLinkUrl(raw);
  if (!clean) return "custom";
  if (clean.startsWith("mailto:")) return "email";

  let host = "";
  let path = "";
  try {
    const u = new URL(clean);
    host = u.hostname.toLowerCase().replace(/^www\./, "");
    path = u.pathname.toLowerCase();
  } catch {
    return "custom";
  }

  if (host.includes("instagram.com")) return "instagram";
  if (host.includes("linkedin.com")) return "linkedin";
  if (host === "x.com" || host.endsWith(".x.com") || host.includes("twitter.com")) return "x";
  if (host.includes("youtube.com") || host === "youtu.be") return "youtube";
  if (host === "github.com" || host.endsWith(".github.io")) return host.endsWith(".github.io") ? "portfolio" : "github";
  if (host.includes("gitlab.com")) return "gitlab";
  if (host.includes("discord.gg") || host.includes("discord.com")) return "discord";
  if (host === "t.me" || host.includes("telegram.me")) return "telegram";
  if (host === "wa.me" || host.includes("whatsapp.com")) return "whatsapp";
  if (host.includes("threads.net")) return "threads";
  if (host.includes("bsky.app")) return "bluesky";
  if (host.includes("mastodon.")) return "mastodon";
  if (host.includes("reddit.com")) return "reddit";
  if (host.includes("facebook.com") || host === "fb.com") return "facebook";
  if (host.includes("tiktok.com")) return "tiktok";
  if (host.includes("snapchat.com")) return "snapchat";
  if (host.includes("pinterest.com")) return "pinterest";
  if (host.includes("codepen.io")) return "codepen";
  if (host.includes("stackoverflow.com")) return "stackoverflow";
  if (host.includes("leetcode.com")) return "leetcode";
  if (host.includes("hackerrank.com")) return "hackerrank";
  if (host.includes("kaggle.com")) return "kaggle";
  if (host.includes("huggingface.co")) return "huggingface";
  if (host.includes("npmjs.com")) return "npm";
  if (host.includes("medium.com")) return "medium";
  if (host === "dev.to") return "devto";
  if (host.includes("hashnode.")) return "hashnode";
  if (host.includes("substack.com")) return "substack";
  if (host.includes("dribbble.com")) return "dribbble";
  if (host.includes("behance.net")) return "behance";
  if (host.includes("figma.com")) return "figma";
  if (host.includes("twitch.tv")) return "twitch";
  if (host.includes("spotify.com")) return "spotify";
  if (host === "linktr.ee") return "linktree";
  if (host.includes("notion.so") || host.includes("notion.site")) return "notion";
  if (path.endsWith(".pdf") && path.includes("resume")) return "resume";
  if (host.startsWith("blog.")) return "blog";
  return "portfolio";
}

export function formatLinkHost(url: string): string {
  const safe = sanitizeLinkUrl(url);
  if (!safe) return "";
  if (safe.startsWith("mailto:")) return safe.slice(7);
  try {
    const parsed = new URL(safe);
    const host = parsed.hostname.replace(/^www\./, "");
    const path = parsed.pathname === "/" ? "" : parsed.pathname.replace(/\/$/, "");
    return trunc(`${host}${path}`, 28);
  } catch {
    return "";
  }
}

export function defaultSizeForLinkStyle(
  style: LinkStyle,
  label: string,
  hasSubtitle = false,
): { width: number; height: number } {
  const cleanLen = Math.max(4, (label || "Link").length);
  if (style === "icon_only") return { width: 44, height: 44 };
  if (style === "card") return { width: Math.max(196, Math.min(280, cleanLen * 9 + 112)), height: 64 };
  if (style === "minimal") return { width: Math.max(118, cleanLen * 8 + (hasSubtitle ? 58 : 48)), height: 34 };
  return { width: Math.max(132, Math.min(260, cleanLen * 7.8 + (hasSubtitle ? 96 : 64))), height: 38 };
}

/**
 * Renders a single custom link node as SVG wrapped in a clickable <a> tag when URL is valid.
 */
export function renderLinkNodeSvg(
  node: LinkNode,
  opts: {
    id: string;
    width: number;
    height: number;
    fillRef: string;
    strokeAttr: string;
    defs: string[];
  },
): string {
  const { id, width: w, height: h, fillRef, strokeAttr, defs } = opts;
  const platform = getLinkPlatform(node.platform);
  const iconCol = node.iconColor || platform.brandColor;
  const safeUrl = sanitizeLinkUrl(node.url);
  const style: LinkStyle = node.linkStyle ?? "pill";
  const r = style === "pill" || style === "neon" ? Math.min(node.borderRadius || h / 2, h / 2) : Math.max(0, node.borderRadius);
  const label = node.label || platform.label;
  const rawSub = (node.subtitle || "").trim() || (style === "card" ? formatLinkHost(node.url) : "");
  const showSub = node.showSubtitle && Boolean(rawSub);
  const font = esc(node.fontFamily);
  const fs = Math.max(9, node.fontSize || 12);
  const iconMarkup = renderLinkIconMarkup(platform, iconCol);

  const arrow = (x: number, y: number, color: string) =>
    `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">` +
      `<path d="M 1 7 L 7 1 M 2.5 1 L 7 1 L 7 5.5" fill="none" stroke="${esc(color)}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.82"/>` +
    `</g>`;

  let filterAttr = "";
  if (style === "neon") {
    const fid = `ln-neon-${id}`;
    defs.push(
      `<filter id="${fid}" x="-22%" y="-35%" width="144%" height="170%">` +
        `<feDropShadow dx="0" dy="0" stdDeviation="3.2" flood-color="${esc(iconCol)}" flood-opacity="0.72"/>` +
      `</filter>`,
    );
    filterAttr = ` filter="url(#${fid})"`;
  }

  let inner = "";
  const borderCol = (node.borderColor || "").trim().toLowerCase();
  const explicitNoBorder =
    node.borderWidth <= 0 || borderCol === "" || borderCol === "transparent" || borderCol === "none";
  if (style === "icon_only") {
    const iconSz = Math.max(14, Math.min(w, h) * 0.52);
    const ix = (w - iconSz) / 2;
    const iy = (h - iconSz) / 2;
    const iconStroke = explicitNoBorder ? `stroke="none"` : strokeAttr;
    inner =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${iconStroke}/>` +
      `<g transform="translate(${ix.toFixed(1)},${iy.toFixed(1)}) scale(${(iconSz / 24).toFixed(3)})">${iconMarkup}</g>`;
  } else if (style === "card") {
    const iconBox = Math.min(36, Math.max(24, h - 22));
    const ix = 13;
    const iy = (h - iconBox) / 2;
    const iconSz = iconBox * 0.58;
    const tx = ix + iconBox + 11;
    inner =
      `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${strokeAttr}/>` +
      `<rect x="14" y="0" width="${Math.min(54, w * 0.35)}" height="2.4" rx="1.2" fill="${esc(iconCol)}"/>` +
      `<rect x="${ix}" y="${iy.toFixed(1)}" width="${iconBox}" height="${iconBox}" rx="8" fill="${esc(iconCol)}" fill-opacity="0.16" stroke="${esc(iconCol)}" stroke-opacity="0.38" stroke-width="1"/>` +
      `<g transform="translate(${(ix + (iconBox - iconSz) / 2).toFixed(1)},${(iy + (iconBox - iconSz) / 2).toFixed(1)}) scale(${(iconSz / 24).toFixed(3)})">${iconMarkup}</g>` +
      `<text x="${tx}" y="${showSub ? h / 2 - 2 : h / 2 + fs * 0.35}" fill="${esc(node.textColor)}" font-family="${font}" font-size="${fs}" font-weight="700">${esc(trunc(label, 22))}</text>` +
      (showSub
        ? `<text x="${tx}" y="${h / 2 + 13}" fill="${esc(node.subTextColor)}" font-family="${font}" font-size="${Math.max(8.5, fs - 2.2)}">${esc(trunc(rawSub, 28))}</text>`
        : "") +
      (node.showArrow ? arrow(w - 20, h / 2 - 4, iconCol) : "");
  } else if (style === "minimal") {
    const iconSz = Math.min(18, Math.max(13, h * 0.52));
    const iy = (h - iconSz) / 2;
    const tx = iconSz + 9;
    inner =
      `<rect width="${w}" height="${h}" rx="${r}" fill="transparent"/>` +
      `<g transform="translate(2,${iy.toFixed(1)}) scale(${(iconSz / 24).toFixed(3)})">${iconMarkup}</g>` +
      `<text x="${tx}" y="${h / 2 + fs * 0.34}" fill="${esc(node.textColor)}" font-family="${font}" font-size="${fs}" font-weight="700">${esc(trunc(label, 22))}</text>` +
      (node.showArrow ? arrow(w - 14, h / 2 - 4, iconCol) : "") +
      `<line x1="2" y1="${h - 2}" x2="${w - 2}" y2="${h - 2}" stroke="${esc(iconCol)}" stroke-opacity="0.72" stroke-width="1.5" stroke-linecap="round"/>`;
  } else {
    // "pill" or "neon"
    const iconSz = Math.min(20, Math.max(13, h - 16));
    const ix = 11;
    const iy = (h - iconSz) / 2;
    const tx = ix + iconSz + 9;
    const pillStroke = explicitNoBorder
      ? `stroke="none"`
      : style === "neon"
        ? `stroke="${esc(iconCol)}" stroke-width="1.5"`
        : strokeAttr;
    const neonSheen =
      style === "neon"
        ? `<rect width="${w}" height="${Math.max(4, h * 0.45)}" rx="${r}" fill="#ffffff" opacity="0.06"/>`
        : "";
    inner =
      `<g${filterAttr}>` +
        `<rect width="${w}" height="${h}" rx="${r}" fill="${fillRef}" ${pillStroke}/>` +
        neonSheen +
      `</g>` +
      `<g transform="translate(${ix},${iy.toFixed(1)}) scale(${(iconSz / 24).toFixed(3)})">${iconMarkup}</g>` +
      `<text x="${tx}" y="${showSub ? h / 2 - 1 : h / 2 + fs * 0.35}" fill="${esc(node.textColor)}" font-family="${font}" font-size="${fs}" font-weight="700">${esc(trunc(label, 20))}</text>` +
      (showSub
        ? `<text x="${tx}" y="${h / 2 + 11.5}" fill="${esc(node.subTextColor)}" font-family="${font}" font-size="${Math.max(8, fs - 2.6)}">${esc(trunc(rawSub, 24))}</text>`
        : "") +
      (node.showArrow ? arrow(w - 18, h / 2 - 4, style === "neon" ? iconCol : node.subTextColor || iconCol) : "");
  }

  const metaAttrs = `data-link-node="true" data-link-platform="${esc(node.platform)}"${safeUrl ? ` data-link-url="${esc(safeUrl)}"` : ""}`;
  const titleTag = `<title>${esc(label)}${safeUrl ? ` — ${esc(safeUrl)}` : ""}</title>`;
  if (safeUrl) {
    return `<a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer" ${metaAttrs}>${titleTag}${inner}</a>`;
  }
  return `<g ${metaAttrs}>${titleTag}${inner}</g>`;
}

export interface ReadmeLinkEntry {
  label: string;
  url: string;
  platform?: LinkPlatform;
  color?: string;
}

function encodeShieldsSegment(value: string): string {
  return encodeURIComponent(value.trim().replace(/-/g, "--").replace(/_/g, "__"));
}

/**
 * Generates clickable GitHub-safe HTML badge links for README.md export.
 * (GitHub strips clickable SVG <a> tags inside <img>, so README exports render native <a> badges below the banner.)
 */
export function compileReadmeLinkBadges(links: ReadmeLinkEntry[]): string {
  const valid = links
    .map((item) => {
      const safeUrl = sanitizeLinkUrl(item.url);
      if (!safeUrl) return null;
      const meta = item.platform ? getLinkPlatform(item.platform) : getLinkPlatform(detectPlatformFromUrl(safeUrl));
      const label = (item.label || meta.label).trim() || meta.label;
      const rawHex = (item.color || meta.brandColor || "#10b981").replace(/^#/, "");
      const hex = /^[0-9a-fA-F]{6}$/.test(rawHex) ? rawHex.toUpperCase() : "10B981";
      const logoPart = meta.shieldsLogo
        ? `&logo=${encodeURIComponent(meta.shieldsLogo)}&logoColor=${hex === "F8FAFC" || hex === "E2E8F0" || hex === "FACC15" ? "0F172A" : "FFFFFF"}`
        : "";
      const badgeSrc = `https://img.shields.io/badge/${encodeShieldsSegment(label)}-${hex}?style=for-the-badge${logoPart}`;
      return `  <a href="${esc(safeUrl)}" target="_blank" rel="noopener noreferrer"><img src="${badgeSrc}" alt="${esc(label)}" /></a>`;
    })
    .filter((line): line is string => Boolean(line));

  if (!valid.length) return "";
  return `<p align="center">\n${valid.join("\n")}\n</p>\n`;
}

export interface SceneReadmeOptions {
  /** Render from a server-stored Studio draft ID so unpublished edits appear immediately. */
  draftId?: string;
  /** Cache-busting revision token appended to /api/render URLs. */
  version?: number | string;
  /** Relative SVG filename (e.g. "my-skin.svg") for zero-hosting GitHub repo embeds. */
  staticSvgFile?: string;
}

export function toSvgFileName(skinName: string): string {
  const base = skinName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${base || "gitskin"}.svg`;
}

/**
 * Shared README.md compiler for v2 scene documents (banner + clickable custom links strip).
 */
export function compileSceneReadme(
  scene: SceneDocument,
  username: string,
  originUrl: string,
  skinName: string,
  slug: string,
  options?: SceneReadmeOptions,
): string {
  const cleanOrigin = originUrl.replace(/\/+$/, "");
  const u = encodeURIComponent(username.trim().replace(/^@/, "") || "Biltu-Samanta");
  const vPart = options?.version !== undefined && options.version !== "" ? `&v=${encodeURIComponent(String(options.version))}` : "";

  let imgSrc: string;
  if (options?.staticSvgFile) {
    const safeFile = options.staticSvgFile.replace(/^\.?\//, "").replace(/[^a-zA-Z0-9._-]/g, "-") || "gitskin.svg";
    imgSrc = `./${safeFile}`;
  } else if (options?.draftId) {
    imgSrc = `${cleanOrigin}/api/render?draft=${encodeURIComponent(options.draftId)}&username=${u}&block=scene${vPart}`;
  } else {
    const s = encodeURIComponent(slug);
    imgSrc = `${cleanOrigin}/api/render?slug=${s}&username=${u}&block=scene${vPart}`;
  }

  const banner = `<p align="center">\n  <a href="https://github.com/${u}">\n    <img src="${imgSrc}" width="100%" alt="${esc(skinName)}" />\n  </a>\n</p>\n`;

  const linkNodes = scene.nodes
    .filter((n): n is LinkNode => n.type === "link" && n.visible)
    .map((n) => ({
      label: n.label,
      url: n.url,
      platform: n.platform,
      color: n.iconColor,
    }));

  const badges = compileReadmeLinkBadges(linkNodes);
  return badges ? `${banner}\n${badges}` : banner;
}
