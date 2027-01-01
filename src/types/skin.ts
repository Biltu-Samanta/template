export type BlockType =
  | "hero"
  | "nav_pills"
  | "divider"
  | "hud"
  | "projects"
  | "stack"
  | "city"
  | "snake"
  | "pond"
  | "custom_text"
  | "footer";

export interface ThemePalette {
  canvasBg: string;
  panelStart: string;
  panelEnd: string;
  cardBg: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentPrimary: string;
  accentSecondary: string;
  accentTertiary: string;
  windowBar: string;
}

export interface SkinTheme {
  radius: number;
  cardRadius: number;
  scanlines: boolean;
  showGrid: boolean;
  glowIntensity: number; // 0..100
  fontStyle: "mono" | "sans";
  dark: ThemePalette;
  light: ThemePalette;
}

export interface CanvasBlock {
  id: string;
  type: BlockType;
  label: string;
  visible: boolean;
  x: number; // Free-canvas offset X (px)
  y: number; // Free-canvas offset Y (px)
  width: number; // px (max 860)
  props: {
    title?: string;
    subtitle?: string;
    badge?: string;
    accent?: "primary" | "secondary" | "tertiary";
    typingRoles?: string[];
    avatarStyle?: "photo" | "initials";
    align?: "left" | "center" | "right";
    links?: { label: string; url: string; primary?: boolean }[];
    ctaText?: string;
    ctaUrl?: string;
    height?: number;
    fontSize?: number;
    bgOpacity?: number;
    showWindowDots?: boolean;
    missionText?: string;
    buildingText?: string;
    stackTags?: string[];
    game?: ContributionGame;
  };
}

import type { ContributionGame, SceneDocument } from "./scene";

export interface SkinRecord {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  category: "Terminal" | "Studio" | "Hardware" | "Minimal" | "Custom";
  priceCents: number; // 0 = Free
  status: "published" | "draft";
  featured: boolean;
  authorName: string;
  authorId: string;
  salesCount: number;
  layoutMode: "stack" | "free";
  theme: SkinTheme;
  blocks: CanvasBlock[];
  scene?: SceneDocument; // v2 atomic Canva/Figma-level scene graph
  createdAt: string;
  updatedAt: string;
}

export interface OrderRecord {
  id: string;
  skinId: string;
  skinSlug: string;
  skinName: string;
  buyerUserId: string;
  buyerEmail: string;
  amountCents: number;
  status: "unlocked" | "demo_paid";
  createdAt: string;
}

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GitHubRepoSummary {
  name: string;
  description: string;
  url: string;
  language: string;
  stars: number;
  forks: number;
  pushedAt: string;
}

export interface GitHubLanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface GitHubProfileData {
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  avatarDataUri: string | null;
  publicRepos: number;
  ownRepos: number;
  followers: number;
  following: number;
  totalStars: number;
  totalForks: number;
  totalPrs: number;
  totalContributions: number;
  activeDays: number;
  bestStreak: number;
  currentStreak: number;
  maxDayCount: number;
  languages: GitHubLanguageStat[];
  topRepos: GitHubRepoSummary[];
  weeks: ContributionDay[][];
  dataSource: "live" | "fallback";
}
