export interface TechLogoMeta {
  id: string;
  label: string;
  defaultColor: string;
  paths: (color: string) => string; // 24x24 viewBox inline SVG markup
}

export const TECH_LOGOS: TechLogoMeta[] = [
  {
    id: "python",
    label: "Python",
    defaultColor: "#38bdf8",
    paths: (c) =>
      `<rect x="5" y="3" width="10" height="8" rx="3" stroke="${c}" stroke-width="1.8" fill="none"/><rect x="9" y="13" width="10" height="8" rx="3" stroke="${c}" stroke-width="1.8" fill="none"/><circle cx="8" cy="6.8" r="1.2" fill="${c}"/><circle cx="16" cy="17.2" r="1.2" fill="${c}"/>`,
  },
  {
    id: "javascript",
    label: "JavaScript",
    defaultColor: "#facc15",
    paths: (c) =>
      `<rect x="3" y="3" width="18" height="18" rx="3" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M10.5 9v6c0 1.4-1 2.2-2.5 1.8M14.5 16c.8.8 2.6.9 3-.3.5-1.3-1.2-1.8-2-2.4-.9-.7-.5-2.6 1.2-2.6.8 0 1.5.3 2 .7" stroke="${c}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: "typescript",
    label: "TypeScript",
    defaultColor: "#3b82f6",
    paths: (c) =>
      `<rect x="3" y="3" width="18" height="18" rx="3" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M6.5 9.5h5.5M9.2 9.5V17M14.5 16c.8.8 2.6.9 3-.3.5-1.3-1.2-1.8-2-2.4-.9-.7-.5-2.6 1.2-2.6.8 0 1.5.3 2 .7" stroke="${c}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`,
  },
  {
    id: "react",
    label: "React",
    defaultColor: "#22d3ee",
    paths: (c) =>
      `<circle cx="12" cy="12" r="2.2" fill="${c}"/><ellipse cx="12" cy="12" rx="9.2" ry="3.7" stroke="${c}" stroke-width="1.5" fill="none"/><ellipse cx="12" cy="12" rx="9.2" ry="3.7" transform="rotate(60 12 12)" stroke="${c}" stroke-width="1.5" fill="none"/><ellipse cx="12" cy="12" rx="9.2" ry="3.7" transform="rotate(120 12 12)" stroke="${c}" stroke-width="1.5" fill="none"/>`,
  },
  {
    id: "nextjs",
    label: "Next.js",
    defaultColor: "#f8fafc",
    paths: (c) =>
      `<circle cx="12" cy="12" r="9" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M8.5 16V8.5l8 9.5M15.5 8.5v4.5" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
  {
    id: "nodejs",
    label: "Node.js",
    defaultColor: "#34d399",
    paths: (c) =>
      `<polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" stroke="${c}" stroke-width="1.8" fill="none"/><circle cx="12" cy="12" r="3" fill="${c}"/>`,
  },
  {
    id: "docker",
    label: "Docker",
    defaultColor: "#38bdf8",
    paths: (c) =>
      `<rect x="4" y="10" width="3.8" height="3.2" stroke="${c}" stroke-width="1.5" fill="none"/><rect x="8.8" y="10" width="3.8" height="3.2" stroke="${c}" stroke-width="1.5" fill="none"/><rect x="8.8" y="5.8" width="3.8" height="3.2" stroke="${c}" stroke-width="1.5" fill="none"/><rect x="13.6" y="10" width="3.8" height="3.2" stroke="${c}" stroke-width="1.5" fill="none"/><path d="M2.5 14.5c1.5 4 5 5.6 10 5.6 5.2 0 7.8-2 9-5.6H2.5z" stroke="${c}" stroke-width="1.6" fill="none"/>`,
  },
  {
    id: "git",
    label: "Git",
    defaultColor: "#f97316",
    paths: (c) =>
      `<circle cx="7" cy="6" r="2.2" stroke="${c}" stroke-width="1.7" fill="none"/><circle cx="17" cy="7" r="2.2" stroke="${c}" stroke-width="1.7" fill="none"/><circle cx="7" cy="18" r="2.2" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M7 8.2v7.6M17 9.2c0 4-4.5 3.8-10 6.8" stroke="${c}" stroke-width="1.7" fill="none"/>`,
  },
  {
    id: "github",
    label: "GitHub",
    defaultColor: "#e2e8f0",
    paths: (c) =>
      `<path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.7.4-1.1.7-1.4-2.2-.3-4.6-1.1-4.6-5a4 4 0 0 1 1-2.7c-.1-.2-.5-1.3.1-2.7 0 0 .8-.3 2.8 1a9.5 9.5 0 0 1 5 0c2-1.3 2.8-1 2.8-1 .6 1.4.2 2.5.1 2.7a4 4 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7 1 .7 2v3c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5z" fill="${c}"/>`,
  },
  {
    id: "cpp",
    label: "C++",
    defaultColor: "#f472b6",
    paths: (c) =>
      `<polygon points="12,2.5 20.2,7.2 20.2,16.8 12,21.5 3.8,16.8 3.8,7.2" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M11 9a3.5 3.5 0 1 0 0 6M14.5 10.2v3.6M12.7 12h3.6" stroke="${c}" stroke-width="1.7" stroke-linecap="round" fill="none"/>`,
  },
  {
    id: "esp8266",
    label: "ESP8266",
    defaultColor: "#fbbf24",
    paths: (c) =>
      `<rect x="6.5" y="6.5" width="11" height="11" rx="2" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M9.5 2.5v4M14.5 2.5v4M9.5 17.5v4M14.5 17.5v4M2.5 9.5h4M2.5 14.5h4M17.5 9.5h4M17.5 14.5h4" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/><rect x="9.5" y="9.5" width="5" height="5" rx="0.8" fill="${c}"/>`,
  },
  {
    id: "postgresql",
    label: "PostgreSQL",
    defaultColor: "#60a5fa",
    paths: (c) =>
      `<ellipse cx="12" cy="6" rx="7.5" ry="2.8" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" stroke="${c}" stroke-width="1.7" fill="none"/>`,
  },
  {
    id: "mongodb",
    label: "MongoDB",
    defaultColor: "#4ade80",
    paths: (c) =>
      `<path d="M12 2.5c3.8 4.2 5.5 7.5 5.5 11.2a5.5 5.5 0 0 1-11 0C6.5 10 8.2 6.7 12 2.5z" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M12 7v14" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>`,
  },
  {
    id: "linux",
    label: "Linux",
    defaultColor: "#e2e8f0",
    paths: (c) =>
      `<path d="M4 6.5l5.5 5.5L4 17.5M12 18h8" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
  {
    id: "tailwind",
    label: "Tailwind CSS",
    defaultColor: "#38bdf8",
    paths: (c) =>
      `<path d="M6 10c1-3.5 3-5 6-5 4 0 4.5 3 6.5 3.5 1.3.3 2.5-.2 3.5-1.5-1 3.5-3 5-6 5-4 0-4.5-3-6.5-3.5C8.2 8.2 7 8.7 6 10zm-4 6c1-3.5 3-5 6-5 4 0 4.5 3 6.5 3.5 1.3.3 2.5-.2 3.5-1.5-1 3.5-3 5-6 5-4 0-4.5-3-6.5-3.5C4.2 14.2 3 14.7 2 16z" stroke="${c}" stroke-width="1.5" fill="none"/>`,
  },
  {
    id: "html5",
    label: "HTML5",
    defaultColor: "#fb7185",
    paths: (c) =>
      `<path d="M4 3l1.5 15.5L12 21l6.5-2.5L20 3H4z" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M8 8h8M8.5 12h6.8l-.5 4-2.8 1-2.8-1" stroke="${c}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  },
  {
    id: "css3",
    label: "CSS3",
    defaultColor: "#818cf8",
    paths: (c) =>
      `<polygon points="12,2.5 19.5,6.8 19.5,17.2 12,21.5 4.5,17.2 4.5,6.8" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M8.5 9.5h7l-6.5 5h6.5" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  },
  {
    id: "rust",
    label: "Rust",
    defaultColor: "#fb923c",
    paths: (c) =>
      `<circle cx="12" cy="12" r="7.5" stroke="${c}" stroke-width="2" stroke-dasharray="3 2" fill="none"/><text x="12" y="15.5" text-anchor="middle" fill="${c}" font-family="monospace" font-size="9.5" font-weight="800">R</text>`,
  },
  {
    id: "go",
    label: "Go",
    defaultColor: "#22d3ee",
    paths: (c) =>
      `<rect x="2.5" y="7" width="19" height="10" rx="5" stroke="${c}" stroke-width="1.7" fill="none"/><text x="12" y="15" text-anchor="middle" fill="${c}" font-family="monospace" font-size="8.5" font-weight="800">GO</text>`,
  },
  {
    id: "java",
    label: "Java",
    defaultColor: "#f87171",
    paths: (c) =>
      `<path d="M6 12h9.5v3.5A4.5 4.5 0 0 1 11 20h-.5A4.5 4.5 0 0 1 6 15.5V12zM15.5 13h2a2 2 0 1 1 0 4h-2" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M9 8.5c0-1.8 1.5-1.8 1.5-3.5M12.8 8.5c0-1.8 1.5-1.8 1.5-3.5" stroke="${c}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`,
  },
  {
    id: "ai",
    label: "AI / LLM",
    defaultColor: "#c084fc",
    paths: (c) =>
      `<path d="M12 2.5l2.4 7L21.5 12l-7.1 2.5L12 21.5l-2.4-7L2.5 12l7.1-2.5L12 2.5z" stroke="${c}" stroke-width="1.7" fill="none"/><circle cx="12" cy="12" r="2" fill="${c}"/>`,
  },
  {
    id: "aws",
    label: "Cloud / AWS",
    defaultColor: "#fbbf24",
    paths: (c) =>
      `<path d="M6.5 16.5h11a3.8 3.8 0 0 0 .8-7.5A5.5 5.5 0 0 0 7.6 8.2a3.7 3.7 0 0 0-1.1 8.3z" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M5 19.5c4 2 10 2 14 0" stroke="${c}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  },
  {
    id: "firebase",
    label: "Firebase",
    defaultColor: "#facc15",
    paths: (c) =>
      `<path d="M6 17.5L8.2 4l4 7 3.2-4L18.5 17.5 12 21l-6-3.5z" stroke="${c}" stroke-width="1.7" stroke-linejoin="round" fill="none"/>`,
  },
  {
    id: "arduino",
    label: "Arduino",
    defaultColor: "#2dd4bf",
    paths: (c) =>
      `<path d="M7.5 8.5a3.5 3.5 0 1 0 0 7c3 0 6-7 9-7a3.5 3.5 0 1 1 0 7c-3 0-6-7-9-7z" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M6.2 12h2.6M16.5 10.7v2.6M15.2 12h2.6" stroke="${c}" stroke-width="1.5" stroke-linecap="round"/>`,
  },
];

export function getTechLogo(id: string): TechLogoMeta {
  const logo=TECH_LOGOS.find((t) => t.id === id) ?? TECH_LOGOS[0];
  if(!logo) throw new Error("Technology catalog is empty");
  return logo;
}
