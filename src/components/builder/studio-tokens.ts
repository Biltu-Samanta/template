import type { GradientSpec } from "@/types/scene";

export const PRO_COLORS = [
  "#e6edf3",
  "#94a3b8",
  "#34d399",
  "#10b981",
  "#22d3ee",
  "#38bdf8",
  "#60a5fa",
  "#818cf8",
  "#a78bfa",
  "#c084fc",
  "#f472b6",
  "#fb7185",
  "#fbbf24",
  "#fb923c",
  "#0b1516",
  "#0d1117",
];

export interface GradientPreset {
  id: string;
  name: string;
  spec: GradientSpec;
}

export const GRADIENT_PRESETS: GradientPreset[] = [
  {
    id: "cyber-mint",
    name: "Cyber Mint",
    spec: {
      type: "linear",
      angle: 135,
      stops: [
        { color: "#0c1d19", offset: 0 },
        { color: "#071214", offset: 52 },
        { color: "#090f16", offset: 100 },
      ],
    },
  },
  {
    id: "aurora-night",
    name: "Aurora Night",
    spec: {
      type: "linear",
      angle: 135,
      stops: [
        { color: "#131738", offset: 0 },
        { color: "#0a1628", offset: 55 },
        { color: "#0b1120", offset: 100 },
      ],
    },
  },
  {
    id: "emerald-pulse",
    name: "Emerald Cyan",
    spec: {
      type: "linear",
      angle: 90,
      stops: [
        { color: "#34d399", offset: 0 },
        { color: "#22d3ee", offset: 55 },
        { color: "#818cf8", offset: 100 },
      ],
    },
  },
  {
    id: "neon-violet",
    name: "Neon Violet",
    spec: {
      type: "linear",
      angle: 90,
      stops: [
        { color: "#f472b6", offset: 0 },
        { color: "#c084fc", offset: 50 },
        { color: "#60a5fa", offset: 100 },
      ],
    },
  },
  {
    id: "sunset-gold",
    name: "Sunset Gold",
    spec: {
      type: "linear",
      angle: 120,
      stops: [
        { color: "#fbbf24", offset: 0 },
        { color: "#fb923c", offset: 55 },
        { color: "#f43f5e", offset: 100 },
      ],
    },
  },
  {
    id: "pcb-matrix",
    name: "PCB Matrix",
    spec: {
      type: "linear",
      angle: 135,
      stops: [
        { color: "#0a1f13", offset: 0 },
        { color: "#07140d", offset: 55 },
        { color: "#0b120e", offset: 100 },
      ],
    },
  },
  {
    id: "obsidian",
    name: "Matte Obsidian",
    spec: {
      type: "linear",
      angle: 145,
      stops: [
        { color: "#161b22", offset: 0 },
        { color: "#0d1117", offset: 100 },
      ],
    },
  },
  {
    id: "clean-light",
    name: "Clean Studio",
    spec: {
      type: "linear",
      angle: 135,
      stops: [
        { color: "#f8fafc", offset: 0 },
        { color: "#eef2ff", offset: 55 },
        { color: "#ecfeff", offset: 100 },
      ],
    },
  },
];

export const TEXT_GRADIENT_PRESETS: GradientPreset[] = [
  GRADIENT_PRESETS[2],
  GRADIENT_PRESETS[3],
  GRADIENT_PRESETS[4],
  {
    id: "ice-white",
    name: "Ice White",
    spec: {
      type: "linear",
      angle: 90,
      stops: [
        { color: "#ffffff", offset: 0 },
        { color: "#93c5fd", offset: 100 },
      ],
    },
  },
];

export function gradientToCss(g: GradientSpec): string {
  const stops = g.stops.map((s) => `${s.color} ${s.offset}%`).join(", ");
  return g.type === "radial"
    ? `radial-gradient(circle, ${stops})`
    : `linear-gradient(${g.angle}deg, ${stops})`;
}

export const SPEED_PRESETS = [
  { label: "Slow", value: 4.5 },
  { label: "Normal", value: 2.2 },
  { label: "Snappy", value: 1.1 },
  { label: "Fast", value: 0.6 },
];

export const CANVAS_SIZES = [
  { label: "Hero Banner", w: 860, h: 340 },
  { label: "Compact Card", w: 860, h: 620 },
  { label: "Full Profile", w: 860, h: 1484 },
];
