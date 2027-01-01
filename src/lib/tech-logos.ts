import {
  siAngular,
  siArduino,
  siBun,
  siC,
  siCloudflare,
  siCplusplus,
  siCss,
  siDeno,
  siDjango,
  siDocker,
  siEspressif,
  siExpress,
  siFastapi,
  siFigma,
  siFirebase,
  siFlask,
  siFlutter,
  siGit,
  siGithub,
  siGo,
  siGooglecloud,
  siGraphql,
  siHtml5,
  siHuggingface,
  siIntellijidea,
  siJavascript,
  siKotlin,
  siKubernetes,
  siLinux,
  siMongodb,
  siMysql,
  siNextdotjs,
  siNginx,
  siNodedotjs,
  siNpm,
  siNvidia,
  siOpenjdk,
  siPnpm,
  siPostgresql,
  siPostman,
  siPrisma,
  siPython,
  siPytorch,
  siRaspberrypi,
  siReact,
  siRedis,
  siRust,
  siStripe,
  siSupabase,
  siSvelte,
  siSwift,
  siTailwindcss,
  siTensorflow,
  siTypescript,
  siVercel,
  siVite,
  siVscodium,
  siVuedotjs,
} from "simple-icons";
import type { LogoStyle } from "@/types/scene";

export type TechLogoCategory = "Languages" | "Web" | "Backend" | "DevOps" | "AI & IoT";

export interface TechLogoMeta {
  id: string;
  label: string;
  category: TechLogoCategory;
  defaultColor: string;
  brandColor: string;
  brandSecondary?: string;
  path?: string; // Real official 24x24 viewBox SVG path
  paths: (color: string) => string; // 24x24 viewBox inline SVG markup
}

function makeSiLogo(
  id: string,
  label: string,
  category: TechLogoCategory,
  si: { path: string; hex: string },
  overrides?: {
    defaultColor?: string;
    brandColor?: string;
    brandSecondary?: string;
  },
): TechLogoMeta {
  const brandColor = overrides?.brandColor ?? `#${si.hex}`;
  const defaultColor = overrides?.defaultColor ?? brandColor;
  return {
    id,
    label,
    category,
    defaultColor,
    brandColor,
    ...(overrides?.brandSecondary ? { brandSecondary: overrides.brandSecondary } : {}),
    path: si.path,
    paths: (color) => `<path d="${si.path}" fill="${color}"/>`,
  };
}

const AWS_PATH =
  "M6.763 10.036c0 .296.032.535.088.71.064.176.144.368.256.576.04.063.056.127.056.183 0 .08-.048.16-.152.24l-.503.335a.383.383 0 0 1-.208.072c-.08 0-.16-.04-.239-.112a2.47 2.47 0 0 1-.287-.375 6.18 6.18 0 0 1-.248-.471c-.622.734-1.405 1.101-2.347 1.101-.67 0-1.205-.191-1.596-.574-.391-.384-.59-.894-.59-1.533 0-.678.239-1.23.726-1.644.487-.415 1.133-.623 1.955-.623.272 0 .551.024.846.064.296.04.6.104.918.176v-.583c0-.607-.127-1.03-.375-1.277-.255-.248-.686-.367-1.3-.367-.28 0-.568.031-.863.103-.295.072-.583.16-.862.272a2.287 2.287 0 0 1-.28.104.488.488 0 0 1-.127.023c-.112 0-.168-.08-.168-.247v-.391c0-.128.016-.224.056-.28a.597.597 0 0 1 .224-.167c.279-.144.614-.264 1.005-.36a4.84 4.84 0 0 1 1.246-.151c.95 0 1.644.216 2.091.647.439.43.662 1.085.662 1.963v2.586zm-3.24 1.214c.263 0 .534-.048.822-.144.287-.096.543-.271.758-.51.128-.152.224-.32.272-.512.047-.191.08-.423.08-.694v-.335a6.66 6.66 0 0 0-.735-.136 6.02 6.02 0 0 0-.75-.048c-.535 0-.926.104-1.19.32-.263.215-.39.518-.39.917 0 .375.095.655.295.846.191.2.47.296.838.296zm6.41.862c-.144 0-.24-.024-.304-.08-.064-.048-.12-.16-.168-.311L7.586 5.55a1.398 1.398 0 0 1-.072-.32c0-.128.064-.2.191-.2h.783c.151 0 .255.025.31.08.065.048.113.16.16.312l1.342 5.284 1.245-5.284c.04-.16.088-.264.151-.312a.549.549 0 0 1 .32-.08h.638c.152 0 .256.025.32.08.063.048.12.16.151.312l1.261 5.348 1.381-5.348c.048-.16.104-.264.16-.312a.52.52 0 0 1 .311-.08h.743c.127 0 .2.065.2.2 0 .04-.009.08-.017.128a1.137 1.137 0 0 1-.056.2l-1.923 6.17c-.048.16-.104.263-.168.311a.51.51 0 0 1-.303.08h-.687c-.151 0-.255-.024-.32-.08-.063-.056-.119-.16-.15-.32l-1.238-5.148-1.23 5.14c-.04.16-.087.264-.15.32-.065.056-.177.08-.32.08zm10.256.215c-.415 0-.83-.048-1.229-.143-.399-.096-.71-.2-.918-.32-.128-.071-.215-.151-.247-.223a.563.563 0 0 1-.048-.224v-.407c0-.167.064-.247.183-.247.048 0 .096.008.144.024.048.016.12.048.2.08.271.12.566.215.878.279.319.064.63.096.95.096.502 0 .894-.088 1.165-.264a.86.86 0 0 0 .415-.758.777.777 0 0 0-.215-.559c-.144-.151-.416-.287-.807-.415l-1.157-.36c-.583-.183-1.014-.454-1.277-.813a1.902 1.902 0 0 1-.4-1.158c0-.335.073-.63.216-.886.144-.255.335-.479.575-.654.24-.184.51-.32.83-.415.32-.096.655-.136 1.006-.136.175 0 .359.008.535.032.183.024.35.056.518.088.16.04.312.08.455.127.144.048.256.096.336.144a.69.69 0 0 1 .24.2.43.43 0 0 1 .071.263v.375c0 .168-.064.256-.184.256a.83.83 0 0 1-.303-.096 3.652 3.652 0 0 0-1.532-.311c-.455 0-.815.071-1.062.223-.248.152-.375.383-.375.71 0 .224.08.416.24.567.159.152.454.304.878.44l1.134.358c.574.184.99.44 1.237.767.247.327.367.702.367 1.117 0 .343-.072.655-.207.926-.144.272-.336.511-.583.703-.248.2-.543.343-.886.447-.36.111-.734.167-1.142.167zm1.589 4.542c-2.618 1.932-6.417 2.962-9.687 2.962-4.582 0-8.71-1.692-11.829-4.502-.247-.223-.024-.527.271-.351 3.368 1.956 7.534 3.136 11.837 3.136 2.905 0 6.097-.6 9.031-1.844.44-.192.814.288.377.6zm1.093-1.245c-.335-.431-2.219-.207-3.065-.104-.255.032-.295-.191-.064-.359 1.501-1.053 3.96-.75 4.247-.399.287.359-.08 2.825-1.485 4.006-.216.184-.423.088-.327-.152.311-.782 1.029-2.561.694-2.992z";

const AI_SPARKLE_PATH =
  "M12 1.8c.6 4.7 3.1 7.6 8.2 8.7-5.1 1.1-7.6 4-8.2 8.7-.6-4.7-3.1-7.6-8.2-8.7 5.1-1.1 7.6-4 8.2-8.7zm7.2 13.7c.3 1.9 1.2 3 3.1 3.4-1.9.4-2.8 1.5-3.1 3.4-.3-1.9-1.2-3-3.1-3.4 1.9-.4 2.8-1.5 3.1-3.4zM5.1 3.4c.2 1.3.9 2.1 2.2 2.4-1.3.3-2 1.1-2.2 2.4-.2-1.3-.9-2.1-2.2-2.4 1.3-.3 2-1.1 2.2-2.4z";

export const TECH_LOGOS: TechLogoMeta[] = [
  // ── Core 24 (exact legacy IDs preserved!) ──
  makeSiLogo("python", "Python", "Languages", siPython, {
    defaultColor: "#38bdf8",
    brandColor: "#3776ab",
    brandSecondary: "#ffd43b",
  }),
  makeSiLogo("javascript", "JavaScript", "Languages", siJavascript, {
    defaultColor: "#f7df1e",
    brandColor: "#f7df1e",
  }),
  makeSiLogo("typescript", "TypeScript", "Languages", siTypescript, {
    defaultColor: "#3178c6",
    brandColor: "#3178c6",
  }),
  makeSiLogo("react", "React", "Web", siReact, {
    defaultColor: "#61dafb",
    brandColor: "#61dafb",
  }),
  makeSiLogo("nextjs", "Next.js", "Web", siNextdotjs, {
    defaultColor: "#f8fafc",
    brandColor: "#f8fafc",
  }),
  makeSiLogo("nodejs", "Node.js", "Backend", siNodedotjs, {
    defaultColor: "#5fa04e",
    brandColor: "#5fa04e",
  }),
  makeSiLogo("docker", "Docker", "DevOps", siDocker, {
    defaultColor: "#2496ed",
    brandColor: "#2496ed",
  }),
  makeSiLogo("git", "Git", "DevOps", siGit, {
    defaultColor: "#f05032",
    brandColor: "#f05032",
  }),
  makeSiLogo("github", "GitHub", "DevOps", siGithub, {
    defaultColor: "#f0f6fc",
    brandColor: "#f0f6fc",
  }),
  makeSiLogo("cpp", "C++", "Languages", siCplusplus, {
    defaultColor: "#659ad2",
    brandColor: "#00599c",
    brandSecondary: "#659ad2",
  }),
  makeSiLogo("esp8266", "ESP8266", "AI & IoT", siEspressif, {
    defaultColor: "#e7352c",
    brandColor: "#e7352c",
  }),
  makeSiLogo("postgresql", "PostgreSQL", "Backend", siPostgresql, {
    defaultColor: "#60a5fa",
    brandColor: "#4169e1",
    brandSecondary: "#60a5fa",
  }),
  makeSiLogo("mongodb", "MongoDB", "Backend", siMongodb, {
    defaultColor: "#47a248",
    brandColor: "#47a248",
  }),
  makeSiLogo("linux", "Linux", "DevOps", siLinux, {
    defaultColor: "#fcc624",
    brandColor: "#fcc624",
  }),
  makeSiLogo("tailwind", "Tailwind CSS", "Web", siTailwindcss, {
    defaultColor: "#06b6d4",
    brandColor: "#06b6d4",
    brandSecondary: "#38bdf8",
  }),
  makeSiLogo("html5", "HTML5", "Web", siHtml5, {
    defaultColor: "#e34f26",
    brandColor: "#e34f26",
  }),
  makeSiLogo("css3", "CSS3", "Web", siCss, {
    defaultColor: "#663399",
    brandColor: "#7c3aed",
    brandSecondary: "#38bdf8",
  }),
  makeSiLogo("rust", "Rust", "Languages", siRust, {
    defaultColor: "#f97316",
    brandColor: "#f97316",
  }),
  makeSiLogo("go", "Go", "Languages", siGo, {
    defaultColor: "#00add8",
    brandColor: "#00add8",
  }),
  makeSiLogo("java", "Java", "Languages", siOpenjdk, {
    defaultColor: "#f89820",
    brandColor: "#f89820",
    brandSecondary: "#5382a1",
  }),
  {
    id: "ai",
    label: "AI / LLM",
    category: "AI & IoT",
    defaultColor: "#c084fc",
    brandColor: "#a855f7",
    brandSecondary: "#38bdf8",
    path: AI_SPARKLE_PATH,
    paths: (c) => `<path d="${AI_SPARKLE_PATH}" fill="${c}"/>`,
  },
  {
    id: "aws",
    label: "Cloud / AWS",
    category: "DevOps",
    defaultColor: "#ff9900",
    brandColor: "#ff9900",
    brandSecondary: "#fbbf24",
    path: AWS_PATH,
    paths: (c) => `<path d="${AWS_PATH}" fill="${c}"/>`,
  },
  makeSiLogo("firebase", "Firebase", "Backend", siFirebase, {
    defaultColor: "#ffca28",
    brandColor: "#ff9100",
    brandSecondary: "#ffca28",
  }),
  makeSiLogo("arduino", "Arduino", "AI & IoT", siArduino, {
    defaultColor: "#00979d",
    brandColor: "#00979d",
  }),

  // ── Extended Real Brand Marks ──
  makeSiLogo("c", "C", "Languages", siC, { defaultColor: "#a8b9cc", brandColor: "#659ad2" }),
  makeSiLogo("kotlin", "Kotlin", "Languages", siKotlin, {
    defaultColor: "#7f52ff",
    brandColor: "#7f52ff",
    brandSecondary: "#f88909",
  }),
  makeSiLogo("swift", "Swift", "Languages", siSwift, { defaultColor: "#f05138", brandColor: "#f05138" }),
  makeSiLogo("vue", "Vue.js", "Web", siVuedotjs, {
    defaultColor: "#4fc08d",
    brandColor: "#4fc08d",
    brandSecondary: "#35495e",
  }),
  makeSiLogo("svelte", "Svelte", "Web", siSvelte, { defaultColor: "#ff3e00", brandColor: "#ff3e00" }),
  makeSiLogo("angular", "Angular", "Web", siAngular, {
    defaultColor: "#dd0031",
    brandColor: "#dd0031",
    brandSecondary: "#f43f5e",
  }),
  makeSiLogo("vite", "Vite", "Web", siVite, {
    defaultColor: "#a78bfa",
    brandColor: "#646cff",
    brandSecondary: "#ffd62e",
  }),
  makeSiLogo("flutter", "Flutter", "Web", siFlutter, {
    defaultColor: "#54c5f8",
    brandColor: "#02569b",
    brandSecondary: "#54c5f8",
  }),
  makeSiLogo("figma", "Figma", "Web", siFigma, {
    defaultColor: "#f24e1e",
    brandColor: "#f24e1e",
    brandSecondary: "#a259ff",
  }),
  makeSiLogo("express", "Express", "Backend", siExpress, { defaultColor: "#e2e8f0", brandColor: "#e2e8f0" }),
  makeSiLogo("fastapi", "FastAPI", "Backend", siFastapi, { defaultColor: "#009688", brandColor: "#009688" }),
  makeSiLogo("django", "Django", "Backend", siDjango, { defaultColor: "#44b78b", brandColor: "#44b78b" }),
  makeSiLogo("flask", "Flask", "Backend", siFlask, { defaultColor: "#3babc3", brandColor: "#3babc3" }),
  makeSiLogo("redis", "Redis", "Backend", siRedis, { defaultColor: "#ff4438", brandColor: "#ff4438" }),
  makeSiLogo("mysql", "MySQL", "Backend", siMysql, { defaultColor: "#4479a1", brandColor: "#4479a1" }),
  makeSiLogo("graphql", "GraphQL", "Backend", siGraphql, { defaultColor: "#e10098", brandColor: "#e10098" }),
  makeSiLogo("supabase", "Supabase", "Backend", siSupabase, { defaultColor: "#3fcf8e", brandColor: "#3fcf8e" }),
  makeSiLogo("prisma", "Prisma", "Backend", siPrisma, { defaultColor: "#cbd5e1", brandColor: "#38bdf8" }),
  makeSiLogo("stripe", "Stripe", "Backend", siStripe, { defaultColor: "#635bff", brandColor: "#635bff" }),
  makeSiLogo("bun", "Bun", "Backend", siBun, { defaultColor: "#fbf0df", brandColor: "#fbf0df" }),
  makeSiLogo("deno", "Deno", "Backend", siDeno, { defaultColor: "#70ffaf", brandColor: "#70ffaf" }),
  makeSiLogo("kubernetes", "Kubernetes", "DevOps", siKubernetes, { defaultColor: "#326ce5", brandColor: "#326ce5" }),
  makeSiLogo("vercel", "Vercel", "DevOps", siVercel, { defaultColor: "#f8fafc", brandColor: "#f8fafc" }),
  makeSiLogo("cloudflare", "Cloudflare", "DevOps", siCloudflare, { defaultColor: "#f38020", brandColor: "#f38020" }),
  makeSiLogo("gcp", "Google Cloud", "DevOps", siGooglecloud, {
    defaultColor: "#4285f4",
    brandColor: "#4285f4",
    brandSecondary: "#34a853",
  }),
  makeSiLogo("nginx", "NGINX", "DevOps", siNginx, { defaultColor: "#009639", brandColor: "#009639" }),
  makeSiLogo("npm", "npm", "DevOps", siNpm, { defaultColor: "#cb3837", brandColor: "#cb3837" }),
  makeSiLogo("pnpm", "pnpm", "DevOps", siPnpm, { defaultColor: "#f69220", brandColor: "#f69220" }),
  makeSiLogo("postman", "Postman", "DevOps", siPostman, { defaultColor: "#ff6c37", brandColor: "#ff6c37" }),
  makeSiLogo("vscodium", "VS Code", "DevOps", siVscodium, { defaultColor: "#2f80ed", brandColor: "#2f80ed" }),
  makeSiLogo("intellij", "IntelliJ", "DevOps", siIntellijidea, {
    defaultColor: "#fe315d",
    brandColor: "#fe315d",
    brandSecondary: "#087cfa",
  }),
  makeSiLogo("pytorch", "PyTorch", "AI & IoT", siPytorch, { defaultColor: "#ee4c2c", brandColor: "#ee4c2c" }),
  makeSiLogo("tensorflow", "TensorFlow", "AI & IoT", siTensorflow, { defaultColor: "#ff6f00", brandColor: "#ff6f00" }),
  makeSiLogo("huggingface", "Hugging Face", "AI & IoT", siHuggingface, { defaultColor: "#ffd21e", brandColor: "#ffd21e" }),
  makeSiLogo("nvidia", "NVIDIA", "AI & IoT", siNvidia, { defaultColor: "#76b900", brandColor: "#76b900" }),
  makeSiLogo("raspberrypi", "Raspberry Pi", "AI & IoT", siRaspberrypi, { defaultColor: "#c51a4a", brandColor: "#c51a4a" }),
];

export const TECH_LOGO_CATEGORIES: TechLogoCategory[] = [
  "Languages",
  "Web",
  "Backend",
  "DevOps",
  "AI & IoT",
];

export interface RenderTechLogoOptions {
  style?: LogoStyle;
  color?: string;
  uid?: string;
}

/**
 * Renders an official 24x24 brand logo with selectable quality/finish styles.
 */
export function renderTechLogoSvg(
  logo: TechLogoMeta,
  options?: RenderTechLogoOptions,
): { defs: string; markup: string; filterAttr: string } {
  const style: LogoStyle = options?.style ?? "brand";
  const color = options?.color || logo.defaultColor;
  const uid = (options?.uid ?? logo.id).replace(/[^a-zA-Z0-9_-]/g, "");

  if (style === "outline") {
    return {
      defs: "",
      filterAttr: "",
      markup: logo.path
        ? `<path d="${logo.path}" fill="none" stroke="${color}" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"/>`
        : logo.paths(color),
    };
  }

  if (style === "mono") {
    return { defs: "", filterAttr: "", markup: logo.paths(color) };
  }

  const gradId = `lg-brand-${uid}`;
  const hasDualTone = !!logo.brandSecondary && logo.path;
  const defs: string[] = [];
  let fillValue = style === "brand" || style === "glossy" || style === "neon" ? logo.brandColor : color;

  if (hasDualTone) {
    defs.push(
      `<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
        `<stop offset="0%" stop-color="${logo.brandColor}"/>` +
        `<stop offset="100%" stop-color="${logo.brandSecondary}"/>` +
      `</linearGradient>`,
    );
    fillValue = `url(#${gradId})`;
  }

  let filterAttr = "";
  if (style === "neon") {
    const fid = `lg-neon-${uid}`;
    defs.push(
      `<filter id="${fid}" x="-45%" y="-45%" width="190%" height="190%">` +
        `<feDropShadow dx="0" dy="0" stdDeviation="1.8" flood-color="${logo.brandColor}" flood-opacity="0.95"/>` +
      `</filter>`,
    );
    filterAttr = ` filter="url(#${fid})"`;
  }

  const inner = logo.path
    ? `<path d="${logo.path}" fill="${fillValue}"/>`
    : logo.paths(fillValue);

  if (style === "glossy") {
    return {
      defs:
        defs.join("") +
        `<linearGradient id="lg-gl-${uid}" x1="0%" y1="0%" x2="0%" y2="100%">` +
          `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.34"/>` +
          `<stop offset="52%" stop-color="#ffffff" stop-opacity="0.05"/>` +
          `<stop offset="100%" stop-color="#000000" stop-opacity="0.26"/>` +
        `</linearGradient>`,
      filterAttr,
      markup:
        `<rect x="-2" y="-2" width="28" height="28" rx="6.5" fill="#0f172a" stroke="${logo.brandColor}" stroke-opacity="0.58" stroke-width="1"/>` +
        inner +
        `<rect x="-2" y="-2" width="28" height="14" rx="6.5" fill="url(#lg-gl-${uid})"/>`,
    };
  }

  if (style === "cyber") {
    return {
      defs: defs.join(""),
      filterAttr,
      markup:
        `<polygon points="2,-2 22,-2 26,2 26,22 22,26 2,26 -2,22 -2,2" fill="#050b10" stroke="${logo.brandColor}" stroke-opacity="0.72" stroke-width="1.1"/>` +
        `<path d="M -2 5 L -2 -2 L 5 -2 M 19 -2 L 26 -2 L 26 5 M -2 19 L -2 26 L 5 26 M 19 26 L 26 26 L 26 19" fill="none" stroke="#22d3ee" stroke-width="1.2"/>` +
        inner +
        `<path d="M 0 4 H 24 M 0 10 H 24 M 0 16 H 24 M 0 22 H 24" stroke="#ffffff" stroke-opacity="0.07" stroke-width="0.6"/>`,
    };
  }

  if (style === "duotone") {
    const dtId = `lg-dt-${uid}`;
    const c2 = logo.brandSecondary ?? "#0f172a";
    return {
      defs:
        `<linearGradient id="${dtId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
          `<stop offset="0%" stop-color="${logo.brandColor}"/>` +
          `<stop offset="100%" stop-color="${c2}"/>` +
        `</linearGradient>`,
      filterAttr,
      markup:
        `<rect x="-2" y="-2" width="28" height="28" rx="7" fill="url(#${dtId})" stroke="#ffffff" stroke-opacity="0.28" stroke-width="0.8"/>` +
        `<g transform="translate(2.4,2.4) scale(0.8)">${logo.path ? `<path d="${logo.path}" fill="#ffffff"/>` : logo.paths("#ffffff")}</g>`,
    };
  }

  if (style === "metallic") {
    const mtId = `lg-mt-${uid}`;
    return {
      defs:
        `<linearGradient id="${mtId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
          `<stop offset="0%" stop-color="#f8fafc"/>` +
          `<stop offset="38%" stop-color="#94a3b8"/>` +
          `<stop offset="62%" stop-color="#e2e8f0"/>` +
          `<stop offset="100%" stop-color="#475569"/>` +
        `</linearGradient>`,
      filterAttr,
      markup:
        `<rect x="-2" y="-2" width="28" height="28" rx="6.5" fill="url(#${mtId})" stroke="#ffffff" stroke-opacity="0.7" stroke-width="0.9"/>` +
        `<rect x="-0.5" y="-0.5" width="25" height="25" rx="5.2" fill="none" stroke="#1e293b" stroke-opacity="0.35" stroke-width="0.8"/>` +
        `<g transform="translate(2.2,2.2) scale(0.82)">${logo.path ? `<path d="${logo.path}" fill="#0f172a"/>` : logo.paths("#0f172a")}</g>`,
    };
  }

  if (style === "glass") {
    const gsId = `lg-gs-${uid}`;
    return {
      defs:
        defs.join("") +
        `<linearGradient id="${gsId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
          `<stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>` +
          `<stop offset="50%" stop-color="${logo.brandColor}" stop-opacity="0.16"/>` +
          `<stop offset="100%" stop-color="#ffffff" stop-opacity="0.06"/>` +
        `</linearGradient>`,
      filterAttr,
      markup:
        `<rect x="-2" y="-2" width="28" height="28" rx="7.5" fill="url(#${gsId})" stroke="#ffffff" stroke-opacity="0.48" stroke-width="1"/>` +
        `<g transform="translate(1.8,1.8) scale(0.85)">${inner}</g>`,
    };
  }

  if (style === "pixel") {
    return {
      defs: defs.join(""),
      filterAttr,
      markup:
        `<rect x="0" y="0" width="27" height="27" fill="#000000" opacity="0.65"/>` +
        `<rect x="-2" y="-2" width="27" height="27" fill="#0d1117" stroke="${logo.brandColor}" stroke-width="1.8"/>` +
        `<rect x="0" y="0" width="23" height="23" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="0.8" stroke-dasharray="2 1.5"/>` +
        `<g transform="translate(2.4,2.4) scale(0.8)">${inner}</g>`,
    };
  }

  if (style === "holo") {
    const hlId = `lg-hl-${uid}`;
    return {
      defs:
        `<linearGradient id="${hlId}" x1="0%" y1="0%" x2="100%" y2="100%">` +
          `<stop offset="0%" stop-color="#22d3ee"/>` +
          `<stop offset="36%" stop-color="#a855f7"/>` +
          `<stop offset="70%" stop-color="#f472b6"/>` +
          `<stop offset="100%" stop-color="#fde047"/>` +
        `</linearGradient>`,
      filterAttr,
      markup:
        `<rect x="-2" y="-2" width="28" height="28" rx="7" fill="url(#${hlId})" stroke="#ffffff" stroke-opacity="0.6" stroke-width="0.9"/>` +
        `<g transform="translate(2.2,2.2) scale(0.82)">${logo.path ? `<path d="${logo.path}" fill="#0b1020"/>` : logo.paths("#0b1020")}</g>`,
    };
  }

  if (style === "badge3d") {
    return {
      defs: defs.join(""),
      filterAttr,
      markup:
        `<rect x="-2" y="1" width="28" height="26.5" rx="6" fill="#020617"/>` +
        `<rect x="-2" y="-2" width="28" height="25.5" rx="6" fill="#1e293b" stroke="${logo.brandColor}" stroke-opacity="0.82" stroke-width="1.2"/>` +
        `<rect x="-0.5" y="-0.8" width="25" height="6" rx="4" fill="#ffffff" opacity="0.14"/>` +
        `<g transform="translate(2,1.6) scale(0.83)">${inner}</g>`,
    };
  }

  return { defs: defs.join(""), filterAttr, markup: inner };
}

export function getTechLogo(id: string): TechLogoMeta {
  const logo = TECH_LOGOS.find((t) => t.id === id) ?? TECH_LOGOS[0];
  if (!logo) throw new Error("Technology catalog is empty");
  return logo;
}
