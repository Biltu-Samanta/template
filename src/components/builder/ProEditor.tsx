import { studioFetch } from "@/lib/api-fetch";
"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/StudioLink";
import {
  AlignHorizontalJustifyCenter,
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  BarChart3,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  Fish,
  Folder,
  FolderGit2,
  FolderPlus,
  Gamepad2,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Link2,
  Lock,
  Magnet,
  Maximize2,
  Minus,
  Monitor,
  MonitorPlay,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  Plus,
  Redo2,
  Rocket,
  Search,
  Shapes,
  Sparkles,
  Square,
  Star,
  Terminal,
  Trash2,
  Type,
  Undo2,
  SlidersHorizontal,
  Unlock,
  Waves,
  X,
} from "lucide-react";
import type { GitHubProfileData, SkinRecord } from "@/types/skin";
import {
  COMPUTER_VARIANTS,
  CONTRIBUTION_GAMES,
  DEFAULT_ANIM,
  DEFAULT_FAVORITE_FOLDER,
  FONT_OPTIONS,
  LINK_STYLES,
  LOGO_MOTIONS,
  LOGO_STYLES,
  gradientFill,
  solidFill,
  type ComputerVariant,
  type ContributionGame,
  type FavoriteItem,
  type FavoritesState,
  type LinkNode,
  type LinkPlatform,
  type LinkStyle,
  type LogoMotion,
  type LogoStyle,
  type SceneCanvasConfig,
  type SceneDocument,
  type SceneNode,
} from "@/types/scene";
import {
  LINK_CATEGORIES,
  LINK_PLATFORMS,
  compileSceneReadme,
  defaultSizeForLinkStyle,
  detectPlatformFromUrl,
  formatLinkHost,
  getLinkPlatform,
  renderLinkIconMarkup,
  sanitizeLinkUrl,
  toSvgFileName,
  type LinkCategory,
} from "@/lib/social-links";
import {
  TECH_LOGO_CATEGORIES,
  TECH_LOGOS,
  renderTechLogoSvg,
  type TechLogoCategory,
} from "@/lib/tech-logos";
import { ANIMATED_GIF_CATALOG, loadGifDataUri, type GifCatalogItem } from "@/lib/gif-catalog";
import { fitImportedSize, importCustomImage, importCustomLogo } from "@/lib/image-import";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { buildAtomicPreset } from "@/lib/scene-presets";
import { ReadmeExportModal } from "@/components/ReadmeExportModal";
import { validCanvasDimension, withBlankCanvasText, withTemplateFont } from "./template-customization";
import { canvasFitZoom } from "./canvas-fit";
import { ContextualToolbar } from "./ContextualToolbar";
import { FontPicker } from "./FontPicker";
import { GradientPicker, ProInspector } from "./ProInspector";
import { reorderLayers, type LayerMove } from "./layer-order";
import { SIMPLE_THEMES, type ThemeShuffle } from "./SimpleStudioPanel";
import { CANVAS_SIZES } from "./studio-tokens";
import {
  ElementMiniPreview,
  LayerThumb,
  describeNodeSummary,
  type LayerFilterCategory,
} from "./StudioElementPreview";

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

type ElementCategory = "text" | "shapes" | "pcb" | "stats" | "charts" | "repos" | "scenes" | "games";

const ELEMENT_GROUPS: { id: ElementCategory; label: string; short: string }[] = [
  { id: "text", label: "Text & Notes", short: "Text" },
  { id: "shapes", label: "Shapes, Media & Links", short: "Shapes" },
  { id: "pcb", label: "PCB & Dividers", short: "PCB" },
  { id: "stats", label: "Stat & KPI Cards", short: "Stats" },
  { id: "charts", label: "Language Charts", short: "Charts" },
  { id: "repos", label: "Repository Cards", short: "Repos" },
  { id: "scenes", label: "Scenes & Computers", short: "Scenes" },
  { id: "games", label: "Contribution Games", short: "Games" },
];

const ELEMENT_ITEMS: {
  kind: string;
  category: ElementCategory;
  icon: typeof Type;
  title: string;
  sub: string;
}[] = [
  { kind: "heading", category: "text", icon: Type, title: "Heading", sub: "Big gradient title" },
  { kind: "text", category: "text", icon: Type, title: "Text Note", sub: "Live {{vars}} text" },
  { kind: "typing", category: "text", icon: Terminal, title: "Typing Text", sub: "Animated roles" },
  { kind: "image", category: "shapes", icon: ImageIcon, title: "Photo", sub: "Avatar or upload" },
  { kind: "rect", category: "shapes", icon: Square, title: "Card", sub: "Glass / gradient" },
  { kind: "circle", category: "shapes", icon: Circle, title: "Glow Orb", sub: "Floating circle" },
  { kind: "pill", category: "shapes", icon: Minus, title: "Pill", sub: "Button / badge" },
  { kind: "link", category: "shapes", icon: Link2, title: "Custom Link", sub: "Social & web link" },
  { kind: "divider", category: "pcb", icon: Minus, title: "PCB Line", sub: "10 line styles" },
  { kind: "divider_bus", category: "pcb", icon: Minus, title: "4-Lane Bus", sub: "Parallel PCB trace" },
  { kind: "divider_ic", category: "pcb", icon: Minus, title: "IC Bridge", sub: "Chip pins & LED" },
  { kind: "divider_ecg", category: "pcb", icon: Waves, title: "ECG Pulse", sub: "Heartbeat wave" },
  { kind: "divider_hex", category: "pcb", icon: Shapes, title: "Hex Link", sub: "Honeycomb nodes" },
  { kind: "stat", category: "stats", icon: BarChart3, title: "Stat Card", sub: "7 KPI variants" },
  { kind: "stat_gauge", category: "stats", icon: Circle, title: "KPI Gauge", sub: "Arc progress ring" },
  { kind: "stat_spark", category: "stats", icon: BarChart3, title: "Sparkline", sub: "Commit trend wave" },
  { kind: "stat_hud", category: "stats", icon: Terminal, title: "KPI HUD", sub: "Bracket readout" },
  { kind: "stat_pill", category: "stats", icon: Minus, title: "KPI Ribbon", sub: "Split value pill" },
  { kind: "lang_bar", category: "charts", icon: BarChart3, title: "Lang Bar", sub: "6 chart styles" },
  { kind: "lang_donut", category: "charts", icon: Circle, title: "Lang Donut", sub: "Radial donut ring" },
  { kind: "lang_list", category: "charts", icon: BarChart3, title: "Lang Bars", sub: "Ranked rows" },
  { kind: "lang_cols", category: "charts", icon: BarChart3, title: "Lang Cols", sub: "Vertical columns" },
  { kind: "lang_radar", category: "charts", icon: Sparkles, title: "Lang Radar", sub: "Hex spider chart" },
  { kind: "repo", category: "repos", icon: FolderGit2, title: "Repo Card", sub: "6 card layouts" },
  { kind: "repo_term", category: "repos", icon: Terminal, title: "Repo Term", sub: "Terminal window" },
  { kind: "repo_bp", category: "repos", icon: Shapes, title: "Repo CAD", sub: "Blueprint grid" },
  { kind: "repo_split", category: "repos", icon: FolderGit2, title: "Repo KPI", sub: "Split stat pane" },
  { kind: "city", category: "scenes", icon: Sparkles, title: "3D City", sub: "Voxel skyline" },
  { kind: "pond", category: "scenes", icon: Fish, title: "Koi Pond", sub: "Commits as fish" },
  { kind: "computer", category: "scenes", icon: MonitorPlay, title: "Code PC", sub: "Random code SVG" },
  { kind: "snake", category: "games", icon: Waves, title: "Snake", sub: "Commit sweep" },
  { kind: "fighter_jet", category: "games", icon: Gamepad2, title: "Fighter Jet", sub: "Laser commit game" },
  { kind: "space_invaders", category: "games", icon: Gamepad2, title: "Invaders", sub: "Alien wave game" },
  { kind: "breakout", category: "games", icon: Gamepad2, title: "Breakout", sub: "Brick bounce game" },
  { kind: "pacman", category: "games", icon: Gamepad2, title: "Pac-Man", sub: "Maze pellet game" },
  { kind: "pong", category: "games", icon: Gamepad2, title: "Pong", sub: "Retro rally game" },
];

type LogoDisplayMode = "both" | "logo" | "text";

function computeLogoBadgeWidth(
  label: string,
  displayMode: LogoDisplayMode,
  fontSize = 11,
  iconSize = 18,
  gap = 8,
): number {
  if (displayMode === "logo") return Math.max(40, iconSize + 20);
  if (displayMode === "text") return Math.max(74, Math.round(label.length * fontSize * 0.72 + 26));
  return Math.max(98, Math.round(label.length * fontSize * 0.65 + iconSize + gap + 22));
}

function makeNode(
  kind: string,
  techId?: string,
  extra?: string,
  logoPrefs?: { style: LogoStyle; motion: LogoMotion; displayMode?: LogoDisplayMode },
  linkOpts?: {
    platform?: LinkPlatform;
    label?: string;
    url?: string;
    subtitle?: string;
    linkStyle?: LinkStyle;
  },
): SceneNode {
  const id = `n-${kind}-${Math.random().toString(36).slice(2, 7)}`;
  const common = {
    id,
    x: 120,
    y: 120,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    borderRadius: 10,
    borderColor: "#1b3a34",
    borderWidth: 1,
    borderDashed: false,
    shadowGlow: 0,
    glowColor: "#34d399",
    fill: solidFill("#0b1516"),
    animation: { ...DEFAULT_ANIM },
  };
  if (kind === "heading") {
    return {
      ...common,
      name: "Heading",
      type: "text",
      width: 360,
      height: 54,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      text: "New Heading",
      fontFamily: (FONT_OPTIONS[1]?.value ?? "monospace"),
      fontSize: 34,
      fontWeight: 800,
      letterSpacing: -0.5,
      lineHeight: 1.15,
      textColor: "#e6edf3",
      align: "left",
      paddingX: 0,
    };
  }
  if (kind === "text") {
    return {
      ...common,
      name: "Text",
      type: "text",
      width: 280,
      height: 36,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      text: "{{contributions}} contributions this year",
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
      fontSize: 13,
      fontWeight: 600,
      letterSpacing: 0.2,
      lineHeight: 1.3,
      textColor: "#34d399",
      align: "left",
      paddingX: 0,
    };
  }
  if (kind === "typing") {
    return {
      ...common,
      name: "Typing Text",
      type: "typing_text",
      width: 380,
      height: 32,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      prefix: "> ",
      roles: ["Backend Engineer", "Full-Stack Developer", "AI Explorer"],
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
      fontSize: 15,
      fontWeight: 700,
      textColor: "#34d399",
      cursorColor: "#38bdf8",
      cycleSeconds: 3.2,
    };
  }
  if (kind === "image") {
    return {
      ...common,
      name: "Photo",
      type: "image",
      width: 140,
      height: 140,
      borderRadius: 14,
      borderColor: "#34d399",
      borderWidth: 1.5,
      sourceMode: "github_avatar",
      customDataUri: null,
      objectFit: "cover",
      altText: "Photo Layer",
      showReticles: true,
    };
  }
  if (kind === "circle") {
    return {
      ...common,
      name: "Glow Orb",
      type: "shape",
      shapeKind: "circle",
      width: 90,
      height: 90,
      borderWidth: 0,
      fill: gradientFill("#34d399", "#38bdf8", 135),
      opacity: 0.35,
      shadowGlow: 55,
      glowColor: "#34d399",
      animation: { preset: "float", duration: 4.5, delay: 0, easing: "ease-in-out", alternate: true },
    };
  }
  if (kind === "pill") {
    return {
      ...common,
      name: "Pill",
      type: "shape",
      shapeKind: "pill",
      width: 180,
      height: 38,
      borderRadius: 99,
      fill: gradientFill("#10b981", "#0284c7", 90),
      borderWidth: 0,
    };
  }
  if (kind === "rect") {
    return {
      ...common,
      name: "Card",
      type: "shape",
      shapeKind: "rect",
      width: 300,
      height: 150,
      borderRadius: 14,
      borderColor: "#1b3a34",
      borderWidth: 1.2,
      fill: gradientFill("#0d181a", "#090f16", 145),
    };
  }
  if (kind === "tech") {
    const logo = TECH_LOGOS.find((t) => t.id === techId) || TECH_LOGOS[0];
    if (!logo) throw new Error("No technology logos available");
    const displayMode: LogoDisplayMode = logoPrefs?.displayMode ?? "both";
    const width = computeLogoBadgeWidth(logo.label, displayMode, 11, 18, 8);
    return {
      ...common,
      name: logo.label,
      type: "tech_badge",
      width,
      height: displayMode === "logo" ? 36 : 34,
      borderRadius: 9,
      techId: logo.id,
      label: logo.label,
      displayMode,
      logoStyle: logoPrefs?.style ?? "brand",
      logoMotion: logoPrefs?.motion ?? "static",
      customIconDataUri: null,
      iconColor: logo.defaultColor,
      iconSize: 18,
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
      fontSize: 11,
      textColor: "#e6edf3",
      gap: 8,
    };
  }
  if (
    kind === "stat" ||
    kind === "stat_gauge" ||
    kind === "stat_spark" ||
    kind === "stat_hud" ||
    kind === "stat_pill"
  ) {
    const variantMap = {
      stat: "classic",
      stat_gauge: "gauge",
      stat_spark: "sparkline",
      stat_hud: "hud",
      stat_pill: "pill_badge",
    } as const;
    const variant = variantMap[kind];
    const names = {
      stat: "Stat Card",
      stat_gauge: "KPI Gauge",
      stat_spark: "Sparkline KPI",
      stat_hud: "HUD KPI",
      stat_pill: "Ribbon KPI",
    } as const;
    return {
      ...common,
      name: names[kind],
      type: "stat_card",
      variant,
      width: variant === "pill_badge" ? 232 : variant === "gauge" ? 216 : 196,
      height: variant === "pill_badge" ? 64 : 96,
      metric: "contributions",
      label: "Contributions",
      sublabel: "{{activeDays}} active days",
      accentColor: "#34d399",
      valueColor: "#e6edf3",
      labelColor: "#9fb1ad",
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
      valueSize: 28,
    };
  }
  if (
    kind === "lang_bar" ||
    kind === "lang_donut" ||
    kind === "lang_list" ||
    kind === "lang_cols" ||
    kind === "lang_radar"
  ) {
    const variantMap = {
      lang_bar: "bar",
      lang_donut: "donut",
      lang_list: "bars_list",
      lang_cols: "vertical_cols",
      lang_radar: "radar",
    } as const;
    const variant = variantMap[kind];
    const names = {
      lang_bar: "Language Bar",
      lang_donut: "Lang Donut",
      lang_list: "Ranked Langs",
      lang_cols: "Lang Columns",
      lang_radar: "Lang Radar",
    } as const;
    return {
      ...common,
      name: names[kind],
      type: "lang_bar",
      variant,
      width: variant === "donut" || variant === "radar" ? 390 : 520,
      height: variant === "bar" ? 70 : 140,
      title: "LANGUAGES",
      barHeight: 11,
      showLegend: true,
      labelColor: "#cbd5e1",
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
    };
  }
  if (kind === "repo" || kind === "repo_term" || kind === "repo_bp" || kind === "repo_split") {
    const variantMap = {
      repo: "classic",
      repo_term: "terminal",
      repo_bp: "blueprint",
      repo_split: "split_stats",
    } as const;
    const variant = variantMap[kind];
    const names = {
      repo: "Repo Card",
      repo_term: "Repo Terminal",
      repo_bp: "Repo Blueprint",
      repo_split: "Repo Split KPI",
    } as const;
    return {
      ...common,
      name: names[kind],
      type: "repo_card",
      variant,
      width: 400,
      height: 132,
      repoIndex: 0,
      accentColor: "#34d399",
      titleColor: "#e6edf3",
      descColor: "#9fb1ad",
      metaColor: "#64748b",
      showSprite: true,
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
    };
  }
  if (
    kind === "divider" ||
    kind === "divider_bus" ||
    kind === "divider_ic" ||
    kind === "divider_ecg" ||
    kind === "divider_hex"
  ) {
    const variantMap = {
      divider: "pcb",
      divider_bus: "bus_4",
      divider_ic: "circuit_nodes",
      divider_ecg: "zigzag_pulse",
      divider_hex: "hex_link",
    } as const;
    const variant = variantMap[kind];
    const names = {
      divider: "PCB Line",
      divider_bus: "4-Lane Bus",
      divider_ic: "IC Bridge",
      divider_ecg: "ECG Pulse",
      divider_hex: "Hex Link",
    } as const;
    return {
      ...common,
      name: names[kind],
      type: "divider",
      width: 780,
      height: variant === "bus_4" || variant === "circuit_nodes" || variant === "zigzag_pulse" ? 32 : 26,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      strokeColor: "#34d399",
      secondaryColor: "#38bdf8",
      strokeWidth: 1.8,
      packetSpeed: 3.6,
      showPackets: true,
      variant,
    };
  }
  if (kind === "city") {
    return {
      ...common,
      name: "3D City",
      type: "city",
      width: 780,
      height: 290,
      title: "CONTRIBUTION.CITY",
      accentPrimary: "#34d399",
      accentSecondary: "#38bdf8",
      accentTertiary: "#818cf8",
      baseColor: "#142124",
      labelColor: "#9fb1ad",
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
    };
  }
  if (kind === "pond") {
    return {
      ...common,
      name: "Koi Pond",
      type: "pond",
      width: 780,
      height: 290,
      title: "CONTRIBUTION.POND",
      waterColor: "#0e4d5a",
      deepColor: "#041b22",
      fishPrimary: "#34d399",
      fishSecondary: "#38bdf8",
      fishTertiary: "#fb923c",
      labelColor: "#cbd5e1",
      speedSeconds: 18,
      fontFamily: FONT_OPTIONS[0]?.value ?? "monospace",
    };
  }
  if (kind === "link") {
    const platformId = (linkOpts?.platform ?? (extra as LinkPlatform | undefined)) || "portfolio";
    const meta = getLinkPlatform(platformId);
    const label = (linkOpts?.label ?? "").trim() || meta.label;
    const url = (linkOpts?.url ?? "").trim() || meta.placeholder;
    const subtitle = (linkOpts?.subtitle ?? "").trim();
    const linkStyle: LinkStyle = linkOpts?.linkStyle ?? "pill";
    const size = defaultSizeForLinkStyle(linkStyle, label, Boolean(subtitle));
    return {
      ...common,
      name: `${label} Link`,
      type: "link",
      width: size.width,
      height: size.height,
      borderRadius: linkStyle === "card" ? 12 : linkStyle === "icon_only" ? 12 : 99,
      borderColor: meta.brandColor,
      borderWidth: linkStyle === "minimal" ? 0 : 1,
      platform: meta.id,
      label,
      url,
      subtitle,
      linkStyle,
      iconColor: meta.brandColor,
      textColor: "#f8fafc",
      subTextColor: "#94a3b8",
      fontFamily: FONT_OPTIONS[1]?.value ?? FONT_OPTIONS[0]?.value ?? "sans-serif",
      fontSize: linkStyle === "card" ? 13 : 12,
      showArrow: linkStyle !== "icon_only",
      showSubtitle: Boolean(subtitle) || linkStyle === "card",
    };
  }
  if (kind === "computer") {
    const variant = (extra as ComputerVariant) || "terminal_desktop";
    const meta = COMPUTER_VARIANTS.find((v) => v.id === variant) ?? COMPUTER_VARIANTS[0];
    return {
      ...common,
      name: meta?.label ?? "Desktop Monitor",
      type: "computer",
      width: 460,
      height: 230,
      borderRadius: 12,
      borderColor: "#1b3a34",
      borderWidth: 1,
      variant,
      language: variant === "server_rack" ? "shell" : variant === "cyber_rig" ? "matrix" : "typescript",
      seed: Math.floor(Math.random() * 999999) + 1,
      title: variant === "server_rack" ? "prod-node-01:journald" : "dev@gitskin:~/src",
      primaryColor: "#34d399",
      secondaryColor: "#38bdf8",
      accentColor: "#f59e0b",
      screenColor: "#061014",
      labelColor: "#cbd5e1",
      speedSeconds: 9,
      fontFamily: FONT_OPTIONS[0]?.value ?? "monospace",
    };
  }
  const gameMeta = CONTRIBUTION_GAMES.find((g) => g.id === kind);
  return {
    ...common,
    name: gameMeta?.label ?? "Snake",
    type: "snake",
    game: gameMeta?.id ?? "snake",
    width: 780,
    height: 190,
    title: gameMeta?.defaultTitle ?? "SNAKE.STREAM",
    snakeColor: "#34d399",
    accentSecondary: "#38bdf8",
    accentTertiary: "#818cf8",
    emptyCellColor: "#132224",
    labelColor: "#9fb1ad",
    sweepSeconds: 22,
    fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
  };
}

export function ProEditor({
  initialSkin,
  initialStats,
  isNew = false,
}: {
  initialSkin: SkinRecord;
  initialStats: GitHubProfileData;
  isNew?: boolean;
}) {
  const initialScene: SceneDocument = useMemo(() => {
    if (initialSkin.scene) return initialSkin.scene;
    if (initialSkin.slug.includes("aurora")) return buildAtomicPreset("aurora-studio");
    if (initialSkin.slug.includes("pcb")) return buildAtomicPreset("pcb-hardware");
    return buildAtomicPreset("dieter-braun");
  }, [initialSkin]);

  const [skinId, setSkinId] = useState<string | undefined>(isNew ? undefined : initialSkin.id);
  const [skinName, setSkinName] = useState(isNew ? `${initialSkin.name} Studio` : initialSkin.name);
  const [tagline, setTagline] = useState(initialSkin.tagline);
  const [category, setCategory] = useState<SkinRecord["category"]>(initialSkin.category);
  const [priceDollars, setPriceDollars] = useState((initialSkin.priceCents / 100).toFixed(2));
  const [featured, setFeatured] = useState(initialSkin.featured);

  const [scene, setScene] = useState<SceneDocument>(initialScene);
  const [history, setHistory] = useState<SceneDocument[]>([]);
  const [future, setFuture] = useState<SceneDocument[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isolatedNodeId, setIsolatedNodeId] = useState<string | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<"elements" | "media" | "logos" | "links" | "saved" | "templates" | "layers">("templates");
  const [addCategory, setAddCategory] = useState<"All" | ElementCategory>("All");
  const [mediaFilter, setMediaFilter] = useState<"all" | "upload" | "gifs" | "computers" | "scenes" | "games">("all");
  const [layerFilter, setLayerFilter] = useState<"all" | LayerFilterCategory | "hidden">("all");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [logoCategory, setLogoCategory] = useState<"All" | TechLogoCategory>("All");
  const [logoStyleChoice, setLogoStyleChoice] = useState<LogoStyle>("brand");
  const [logoMotionChoice, setLogoMotionChoice] = useState<LogoMotion>("static");
  const [logoDisplayModeChoice, setLogoDisplayModeChoice] = useState<LogoDisplayMode>("both");
  const [canvasSettingsOpen, setCanvasSettingsOpen] = useState(false);
  const [linkCategory, setLinkCategory] = useState<"All" | LinkCategory>("All");
  const [linkPlatformDraft, setLinkPlatformDraft] = useState<LinkPlatform>("portfolio");
  const [linkLabelDraft, setLinkLabelDraft] = useState("");
  const [linkUrlDraft, setLinkUrlDraft] = useState("");
  const [linkSubtitleDraft, setLinkSubtitleDraft] = useState("");
  const [linkStyleDraft, setLinkStyleDraft] = useState<LinkStyle>("pill");
  const [linkFormError, setLinkFormError] = useState("");
  const [linkLabelTouched, setLinkLabelTouched] = useState(false);
  const [favorites, setFavorites] = useState<FavoritesState>({
    folders: [DEFAULT_FAVORITE_FOLDER],
    items: [],
  });
  const [activeFavFolder, setActiveFavFolder] = useState<string>("All");
  const [saveTargetFolder, setSaveTargetFolder] = useState<string>(DEFAULT_FAVORITE_FOLDER);
  const [newFolderName, setNewFolderName] = useState("");
  const [favError, setFavError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(max-width: 760px)").matches) setDrawerOpen(false);
  }, []);
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectorTab, setInspectorTab] = useState<"design" | "animate" | "position">("design");
  const [ghPreviewOpen, setGhPreviewOpen] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const [stats, setStats] = useState<GitHubProfileData>(initialStats);
  const [usernameInput, setUsernameInput] = useState(initialStats.username);
  const [loadingUser, setLoadingUser] = useState(false);

  const [zoom, setZoom] = useState(0.76);
  const [animatePreview, setAnimatePreview] = useState(true);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [panMode, setPanMode] = useState<"idle" | "ready" | "panning">("idle");
  const [dropGhost, setDropGhost] = useState<{ x: number; y: number } | null>(null);
  const [toast, setToast] = useState<{ msg: string; canUndo?: boolean } | null>(null);

  const [exportOpen, setExportOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const guideXRef = useRef<HTMLDivElement | null>(null);
  const guideYRef = useRef<HTMLDivElement | null>(null);
  const liveHudRef = useRef<HTMLDivElement | null>(null);
  const hitboxMapRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const snapEnabledRef = useRef(snapEnabled);
  snapEnabledRef.current = snapEnabled;
  const pendingClearRef = useRef<{
    boxes: { el: HTMLDivElement; resetGeometry: boolean; x: number; y: number; w: number; h: number }[];
    svgs: { el: SVGGElement; baseTransform: string; resetAttr: boolean }[];
  } | null>(null);
  const hasAutoFitRef = useRef(false);
  const spaceDownRef = useRef(false);
  const panRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origScrollLeft: number;
    origScrollTop: number;
  } | null>(null);
  const nudgeSnapshotRef = useRef<SceneDocument | null>(null);
  const nudgeTimerRef = useRef<number | null>(null);
  const interactionRef = useRef<{
    kind: "move" | "resize";
    handle?: ResizeHandle;
    id: string;
    moveIds: string[];
    origPositions: Record<string, { x: number; y: number }>;
    origNodes: Record<string, { x: number; y: number; width: number; height: number; rotation: number }>;
    svgNodes: Record<string, SVGGElement>;
    baseTransforms: Record<string, string>;
    hitboxNodes: Record<string, HTMLDivElement>;
    startClientX: number;
    startClientY: number;
    latestClientX: number;
    latestClientY: number;
    origScrollLeft: number;
    origScrollTop: number;
    shiftKey: boolean;
    altKey: boolean;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    curX: number;
    curY: number;
    curW: number;
    curH: number;
    activated: boolean;
    rafId: number | null;
    snapshot: SceneDocument;
  } | null>(null);

  // Flush post-drop GPU overrides synchronously after React paints the committed scene (zero 1-frame snap-back flash)
  useLayoutEffect(() => {
    const pending = pendingClearRef.current;
    if (!pending) return;
    pendingClearRef.current = null;
    for (const b of pending.boxes) {
      b.el.style.transform = "";
      b.el.style.willChange = "";
      if (b.resetGeometry) {
        b.el.style.left = `${b.x}px`;
        b.el.style.top = `${b.y}px`;
        b.el.style.width = `${b.w}px`;
        b.el.style.height = `${b.h}px`;
      }
    }
    for (const s of pending.svgs) {
      s.el.style.translate = "";
      s.el.style.willChange = "";
      if (s.resetAttr) {
        s.el.setAttribute("transform", s.baseTransform);
      }
    }
  }, [scene]);

  const showToast = useCallback((msg: string, canUndo = false) => {
    setToast({ msg, canUndo });
    window.setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), 2800);
  }, []);

  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const applyZoom = useCallback((rawNext: number, anchorClientX?: number, anchorClientY?: number) => {
    const el = mainRef.current;
    const old = zoomRef.current;
    const next = Math.max(0.15, Math.min(3, Math.round(rawNext * 1000) / 1000));
    if (Math.abs(next - old) < 0.0005) return;
    zoomRef.current = next;
    if (el) {
      const rect = el.getBoundingClientRect();
      const px = anchorClientX !== undefined ? anchorClientX - rect.left : el.clientWidth / 2;
      const py = anchorClientY !== undefined ? anchorClientY - rect.top : el.clientHeight / 2;
      const sx = ((el.scrollLeft + px) * next) / old - px;
      const sy = ((el.scrollTop + py) * next) / old - py;
      setZoom(next);
      requestAnimationFrame(() => {
        el.scrollLeft = sx;
        el.scrollTop = sy;
      });
    } else {
      setZoom(next);
    }
  }, []);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1);
      const factor = Math.exp(-delta * 0.0018);
      applyZoom(zoomRef.current * factor, e.clientX, e.clientY);
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [applyZoom]);

  const fitZoom = useCallback(() => {
    const el = mainRef.current;
    if (!el) return;
    const padding = window.getComputedStyle(el);
    const availW = el.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight);
    const availH = el.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom);
    const fitted = canvasFitZoom(availW, availH, sceneRef.current.canvas.width, sceneRef.current.canvas.height);
    zoomRef.current = fitted;
    setZoom(fitted);
  }, []);

  // Auto-fit once on initial canvas mount only so toggling sidebars never wipes out user zoom
  useEffect(() => {
    const el = mainRef.current;
    if (!el || hasAutoFitRef.current) return;
    const run = () => {
      if (hasAutoFitRef.current) return;
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        hasAutoFitRef.current = true;
        fitZoom();
      }
    };
    run();
    const observer = new ResizeObserver(run);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fitZoom]);

  useEffect(() => {
    let active = true;
    void studioFetch("/api/favorites")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { favorites?: FavoritesState } | null) => {
        if (active && data?.favorites) setFavorites(data.favorites);
      })
      .catch(() => {
        // Keep empty in-memory fallback if offline
      });
    return () => {
      active = false;
    };
  }, []);

  const isFavorited = useCallback(
    (id: string) => favorites.items.some((item) => item.id === id),
    [favorites.items],
  );

  async function toggleFavorite(
    item: Omit<FavoriteItem, "createdAt" | "folder">,
    folder?: string,
  ) {
    setFavError("");
    const exists = favorites.items.some((x) => x.id === item.id);
    try {
      const res = exists
        ? await studioFetch(`/api/favorites/${encodeURIComponent(item.id)}`, { method: "DELETE" })
        : await studioFetch("/api/favorites", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...item,
              folder: folder || saveTargetFolder || DEFAULT_FAVORITE_FOLDER,
            }),
          });
      if (!res.ok) {
        setFavError("Could not update favorites.");
        return;
      }
      const data = (await res.json()) as { favorites?: FavoritesState };
      if (data.favorites) setFavorites(data.favorites);
      showToast(
        exists
          ? `Removed "${item.label}" from Saved`
          : `Saved "${item.label}" to ${folder || saveTargetFolder || DEFAULT_FAVORITE_FOLDER}`,
      );
    } catch {
      setFavError("Could not reach server to update favorites.");
    }
  }

  async function createFavFolder(e?: React.FormEvent) {
    e?.preventDefault();
    const clean = newFolderName.trim();
    if (!clean) return;
    setFavError("");
    try {
      const res = await studioFetch("/api/favorites/folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: clean }),
      });
      if (!res.ok) {
        setFavError("Could not create folder.");
        return;
      }
      const data = (await res.json()) as { favorites?: FavoritesState };
      if (data.favorites) {
        setFavorites(data.favorites);
        const created = data.favorites.folders.find((f) => f.toLowerCase() === clean.toLowerCase()) ?? clean;
        setActiveFavFolder(created);
        setSaveTargetFolder(created);
        setNewFolderName("");
        showToast(`Created folder "${created}"`);
      }
    } catch {
      setFavError("Could not create folder.");
    }
  }

  async function deleteFavFolder(name: string) {
    if (name.toLowerCase() === DEFAULT_FAVORITE_FOLDER.toLowerCase()) return;
    setFavError("");
    try {
      const res = await studioFetch(`/api/favorites/folders/${encodeURIComponent(name)}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      const data = (await res.json()) as { favorites?: FavoritesState };
      if (data.favorites) {
        setFavorites(data.favorites);
        if (activeFavFolder.toLowerCase() === name.toLowerCase()) setActiveFavFolder("All");
        if (saveTargetFolder.toLowerCase() === name.toLowerCase()) setSaveTargetFolder(DEFAULT_FAVORITE_FOLDER);
        showToast(`Removed folder "${name}" (items kept in ${DEFAULT_FAVORITE_FOLDER})`);
      }
    } catch {
      setFavError("Could not delete folder.");
    }
  }

  async function moveFavoriteToFolder(id: string, folder: string) {
    setFavError("");
    try {
      const res = await studioFetch(`/api/favorites/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { favorites?: FavoritesState };
      if (data.favorites) setFavorites(data.favorites);
      showToast(`Moved to "${folder}"`);
    } catch {
      setFavError("Could not move favorite.");
    }
  }

  function placeFavoriteItem(item: FavoriteItem, dropCoords?: { x: number; y: number }) {
    if (item.kind === "gif" && item.payload.gifId) {
      const asset = ANIMATED_GIF_CATALOG.find((g) => g.id === item.payload.gifId);
      if (asset) void placeGifAsset(asset, dropCoords);
      return;
    }
    if (item.kind === "logo" && item.payload.techId) {
      placeNode("tech", item.payload.techId, dropCoords);
      return;
    }
    if (item.kind === "link" && item.payload.platform) {
      placeCustomLink({ platform: item.payload.platform as LinkPlatform, linkStyle: linkStyleDraft }, dropCoords);
      return;
    }
    if (item.kind === "computer" && item.payload.variant) {
      placeNode("computer", undefined, dropCoords, item.payload.variant);
      return;
    }
    if (item.kind === "template" && item.payload.templateKey) {
      const preset = buildAtomicPreset(
        item.payload.templateKey as Parameters<typeof buildAtomicPreset>[0],
      );
      commit(preset);
      setSkinName(item.label);
      setSelectedId(null);
      setIsolatedNodeId(null);
      setEditingTextId(null);
      showToast(`Loaded "${item.label}"`, true);
      return;
    }
    if (item.kind === "node" && item.payload.node) {
      const copy: SceneNode = {
        ...(JSON.parse(JSON.stringify(item.payload.node)) as SceneNode),
        id: `n-fav-${Math.random().toString(36).slice(2, 7)}`,
      };
      if (dropCoords) {
        copy.x = Math.max(0, Math.round(dropCoords.x - copy.width / 2));
        copy.y = Math.max(0, Math.round(dropCoords.y - copy.height / 2));
      } else {
        copy.x = Math.max(16, Math.round((scene.canvas.width - copy.width) / 2));
        copy.y = Math.max(24, Math.min(scene.canvas.height - copy.height - 20, 260));
      }
      const neededH = Math.max(scene.canvas.height, copy.y + copy.height + 36);
      commit({
        ...scene,
        canvas: neededH > scene.canvas.height ? { ...scene.canvas, height: neededH } : scene.canvas,
        nodes: [...scene.nodes, copy],
      });
      setSelectedId(copy.id);
      setInspectorTab("design");
      showToast(`Added saved "${copy.name}"`, true);
      return;
    }
    if (item.payload.elementKind) {
      placeNode(item.payload.elementKind, undefined, dropCoords);
    }
  }

  function showToastSaveSelected(node: SceneNode) {
    void toggleFavorite({
      id: `node:${node.id}`,
      kind: "node",
      label: node.name,
      subtitle: node.type.replace("_", " "),
      payload: { node: JSON.parse(JSON.stringify(node)) as SceneNode },
    });
  }

  const [draftReady, setDraftReady] = useState(false);
  const draftKey = isNew ? "new" : initialSkin.slug;
  const localDraftKey = `gitskin-draft:${draftKey}`;
  const [serverDraftId, setServerDraftId] = useState<string>(() =>
    `${draftKey.toLowerCase().replace(/[^a-z0-9-]+/g, "-") || "draft"}-edit`,
  );
  const [exportDraftVersion, setExportDraftVersion] = useState<number>(0);
  const [exportSyncStatus, setExportSyncStatus] = useState<"idle" | "syncing" | "synced" | "error">("idle");
  const [isDirtyAfterPublish, setIsDirtyAfterPublish] = useState(true);
  const lastPublishedRef = useRef<{ scene: string; name: string } | null>(null);

  const syncDraftToServer = useCallback(
    async (targetId: string, name: string, doc: SceneDocument): Promise<boolean> => {
      try {
        const res = await studioFetch(`/api/drafts/${encodeURIComponent(targetId)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, scene: doc }),
        });
        if (res.ok) {
          setExportDraftVersion(Date.now());
          return true;
        }
        return false;
      } catch {
        return false;
      }
    },
    [],
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(localDraftKey);
      if (raw) {
        const draft = JSON.parse(raw) as { name?: string; scene?: SceneDocument; draftId?: string };
        if (draft?.scene?.version === 2) {
          setScene(draft.scene);
          if (draft.name) setSkinName(draft.name);
        }
        if (draft?.draftId) {
          setServerDraftId(draft.draftId);
        }
      }
    } catch {
      // Ignore storage errors in restricted browser contexts.
    } finally {
      setDraftReady(true);
    }
  }, [localDraftKey]);
  useEffect(() => {
    if (!draftReady) return;
    if (lastPublishedRef.current) {
      const dirty =
        lastPublishedRef.current.name !== skinName ||
        lastPublishedRef.current.scene !== JSON.stringify(scene);
      setIsDirtyAfterPublish(dirty);
    }
    const id = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          localDraftKey,
          JSON.stringify({ scene, name: skinName, draftId: serverDraftId }),
        );
        setSavedAt("Saved locally");
      } catch {
        setSavedAt("Save failed");
      }
      void syncDraftToServer(serverDraftId, skinName, scene).then((ok) => {
        if (ok) setSavedAt("Synced");
      });
    }, 600);
    return () => window.clearTimeout(id);
  }, [scene, skinName, localDraftKey, draftReady, serverDraftId, syncDraftToServer]);

  function applySimpleTheme(th: ThemeShuffle) {
    commit({
      ...scene,
      canvas: {
        ...scene.canvas,
        background: gradientFill(th.bg1, th.bg2, 135),
        borderColor: th.accent,
      },
      nodes: scene.nodes.map((n) => {
        if (n.type === "text") {
          return { ...n, textColor: n.fontSize >= 20 ? th.ink : th.muted, textGradient: null };
        }
        if (n.type === "typing_text") return { ...n, textColor: th.ink, cursorColor: th.accent };
        if (n.type === "tech_badge") return { ...n, textColor: th.ink, iconColor: th.accent };
        if (n.type === "lang_bar") return { ...n, labelColor: th.muted };
        if (n.type === "shape") return { ...n, fill: solidFill(th.card), borderColor: th.accent };
        if (n.type === "stat_card") {
          return { ...n, fill: solidFill(th.card), borderColor: th.accent, accentColor: th.accent, valueColor: th.ink, labelColor: th.muted };
        }
        if (n.type === "repo_card") {
          return { ...n, fill: solidFill(th.card), accentColor: th.accent, titleColor: th.ink, descColor: th.muted };
        }
        if (n.type === "city") {
          return { ...n, fill: solidFill(th.card), accentPrimary: th.accent, accentSecondary: th.accent2, labelColor: th.muted };
        }
        if (n.type === "pond") {
          return { ...n, fill: solidFill(th.card), fishPrimary: th.accent, fishSecondary: th.accent2, labelColor: th.muted, borderColor: th.accent };
        }
        if (n.type === "snake") {
          return { ...n, fill: solidFill(th.card), snakeColor: th.accent, accentSecondary: th.accent2, labelColor: th.muted };
        }
        if (n.type === "computer") {
          return { ...n, fill: solidFill(th.card), primaryColor: th.accent, secondaryColor: th.accent2, labelColor: th.ink, borderColor: th.accent };
        }
        if (n.type === "link") {
          return { ...n, fill: solidFill(th.card), textColor: th.ink, subTextColor: th.muted, borderColor: n.iconColor || th.accent };
        }
        if (n.type === "divider") {
          return { ...n, strokeColor: th.accent, secondaryColor: th.accent2 };
        }
        return n;
      }),
    });
    showToast(`Applied "${th.name}" theme`, true);
  }

  function applySimpleFont(fontFamily: string) {
    commit({
      ...scene,
      nodes: withTemplateFont(scene.nodes, fontFamily),
    });
    showToast("Updated font pairing", true);
  }

  function autoTidy() {
    commit({
      ...scene,
      nodes: scene.nodes.map((n) => ({
        ...n,
        x: Math.round(n.x / 4) * 4,
        y: Math.round(n.y / 4) * 4,
      })),
    });
    showToast("Aligned all elements cleanly to grid");
  }

  const selectedNode = useMemo(
    () => scene.nodes.find((n) => n.id === selectedId) ?? null,
    [scene.nodes, selectedId]
  );

  function commit(next: SceneDocument) {
    setHistory((h) => [...h.slice(-24), scene]);
    setFuture([]);
    setScene(next);
  }

  function undo() {
    if (!history.length) return;
    const prev = history[history.length - 1];
    if (!prev) return;
    setFuture((f) => [scene, ...f]);
    setHistory((h) => h.slice(0, -1));
    setScene(prev);
    showToast("Undid last change");
  }

  function redo() {
    if (!future.length) return;
    const nxt = future[0];
    if (!nxt) return;
    setHistory((h) => [...h, scene]);
    setFuture((f) => f.slice(1));
    setScene(nxt);
  }

  function placeNode(kind: string, techId?: string, dropCoords?: { x: number; y: number }, extra?: string) {
    const created = makeNode(kind, techId, extra, {
      style: logoStyleChoice,
      motion: logoMotionChoice,
      displayMode: logoDisplayModeChoice,
    });
    const node = scene.canvas.background.kind === "solid" && scene.canvas.background.color.toLowerCase() === "#ffffff"
      ? withBlankCanvasText(created) : created;
    if (dropCoords) {
      node.x = Math.max(0, Math.round(dropCoords.x - node.width / 2));
      node.y = Math.max(0, Math.round(dropCoords.y - node.height / 2));
    } else {
      const scrollY = mainRef.current ? Math.round(mainRef.current.scrollTop / zoom) : 0;
      node.x = Math.round((scene.canvas.width - node.width) / 2);
      node.y = scrollY > 180 ? scrollY + 60 : 336;
    }
    const neededH = Math.max(scene.canvas.height, node.y + node.height + 40);
    commit({
      ...scene,
      canvas: neededH > scene.canvas.height ? { ...scene.canvas, height: neededH } : scene.canvas,
      nodes: [...scene.nodes, node],
    });
    setSelectedId(node.id);
    setInspectorTab("design");
    showToast(`Added ${node.name}`);
  }

  function placeCustomLink(
    opts: {
      platform?: LinkPlatform;
      label?: string;
      url?: string;
      subtitle?: string;
      linkStyle?: LinkStyle;
    },
    dropCoords?: { x: number; y: number },
  ) {
    const created = makeNode("link", undefined, opts.platform, undefined, opts);
    const node =
      scene.canvas.background.kind === "solid" && scene.canvas.background.color.toLowerCase() === "#ffffff"
        ? withBlankCanvasText(created)
        : created;
    if (dropCoords) {
      node.x = Math.max(0, Math.round(dropCoords.x - node.width / 2));
      node.y = Math.max(0, Math.round(dropCoords.y - node.height / 2));
    } else {
      const existingLinks = scene.nodes.filter((n): n is LinkNode => n.type === "link");
      if (existingLinks.length > 0) {
        const last = existingLinks[existingLinks.length - 1]!;
        const nextX = last.x + last.width + 12;
        if (nextX + node.width <= scene.canvas.width - 20) {
          node.x = Math.round(nextX);
          node.y = Math.round(last.y);
        } else {
          node.x = 36;
          node.y = Math.round(last.y + last.height + 12);
        }
      } else {
        const maxBottom = scene.nodes.reduce((acc, n) => Math.max(acc, n.visible ? n.y + n.height : 0), 0);
        node.x = 36;
        node.y = maxBottom > 0 ? Math.min(scene.canvas.height - node.height - 20, maxBottom + 18) : 120;
        if (node.y < 24) node.y = Math.max(24, maxBottom + 18);
      }
    }
    const neededH = Math.max(scene.canvas.height, node.y + node.height + 28);
    commit({
      ...scene,
      canvas: neededH > scene.canvas.height ? { ...scene.canvas, height: neededH } : scene.canvas,
      nodes: [...scene.nodes, node],
    });
    setSelectedId(node.id);
    setInspectorTab("design");
    setInspectorOpen(true);
    showToast(`Added ${node.name}`, true);
  }

  function handleAddLinkFromForm(e: React.FormEvent) {
    e.preventDefault();
    const safe = sanitizeLinkUrl(linkUrlDraft);
    if (!safe) {
      setLinkFormError("Enter a valid URL (e.g. https://yourname.dev or email@domain.com).");
      return;
    }
    setLinkFormError("");
    const meta = getLinkPlatform(linkPlatformDraft);
    placeCustomLink({
      platform: meta.id,
      label: linkLabelDraft.trim() || meta.label,
      url: safe,
      subtitle: linkSubtitleDraft.trim(),
      linkStyle: linkStyleDraft,
    });
    setLinkUrlDraft("");
    setLinkLabelDraft("");
    setLinkSubtitleDraft("");
    setLinkLabelTouched(false);
  }

  async function placeGifAsset(asset: GifCatalogItem, dropCoords?: { x: number; y: number }) {
    let dataUri: string;
    try {
      dataUri = await loadGifDataUri(asset);
    } catch (err) {
      showToast(err instanceof Error ? err.message : `Could not load "${asset.title}" GIF.`);
      return;
    }
    const size = fitImportedSize(asset.width * 1.8, asset.height * 1.8, 320, 160);
    const id = `n-gif-${Math.random().toString(36).slice(2, 7)}`;
    const scrollY = mainRef.current ? Math.round(mainRef.current.scrollTop / zoom) : 0;
    const x = dropCoords ? Math.max(0, Math.round(dropCoords.x - size.width / 2)) : Math.round((scene.canvas.width - size.width) / 2);
    const y = dropCoords ? Math.max(0, Math.round(dropCoords.y - size.height / 2)) : scrollY > 180 ? scrollY + 60 : 320;
    const node: SceneNode = {
      id,
      name: `${asset.title} GIF`,
      type: "image",
      x,
      y,
      width: size.width,
      height: size.height,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      borderRadius: 10,
      borderColor: "#34d399",
      borderWidth: 1,
      borderDashed: false,
      shadowGlow: 0,
      glowColor: "#34d399",
      fill: solidFill("#0d1117"),
      animation: { ...DEFAULT_ANIM },
      sourceMode: "custom_data",
      customDataUri: dataUri,
      objectFit: "contain",
      altText: `${asset.title} GIF`,
      showReticles: false,
    };
    const neededH = Math.max(scene.canvas.height, y + size.height + 40);
    commit({
      ...scene,
      canvas: neededH > scene.canvas.height ? { ...scene.canvas, height: neededH } : scene.canvas,
      nodes: [...scene.nodes, node],
    });
    setSelectedId(node.id);
    setInspectorTab("design");
    showToast(`Added "${asset.title}" GIF`);
  }

  async function importImageFile(file: File, dropCoords?: { x: number; y: number }) {
    try {
      const res = await importCustomImage(file);
      const size = fitImportedSize(res.width, res.height, 340, 240);
      const id = `n-img-${Math.random().toString(36).slice(2, 7)}`;
      const scrollY = mainRef.current ? Math.round(mainRef.current.scrollTop / zoom) : 0;
      const x = dropCoords ? Math.max(0, Math.round(dropCoords.x - size.width / 2)) : Math.round((scene.canvas.width - size.width) / 2);
      const y = dropCoords ? Math.max(0, Math.round(dropCoords.y - size.height / 2)) : scrollY > 180 ? scrollY + 60 : 280;
      const node: SceneNode = {
        id,
        name: res.name,
        type: "image",
        x,
        y,
        width: size.width,
        height: size.height,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        borderRadius: res.isGif ? 10 : 12,
        borderColor: "#34d399",
        borderWidth: 1.2,
        borderDashed: false,
        shadowGlow: 0,
        glowColor: "#34d399",
        fill: { ...solidFill("transparent"), kind: "none" },
        animation: { ...DEFAULT_ANIM },
        sourceMode: "custom_data",
        customDataUri: res.dataUri,
        objectFit: res.isGif ? "contain" : "cover",
        altText: res.name,
        showReticles: false,
      };
      const neededH = Math.max(scene.canvas.height, y + size.height + 40);
      commit({
        ...scene,
        canvas: neededH > scene.canvas.height ? { ...scene.canvas, height: neededH } : scene.canvas,
        nodes: [...scene.nodes, node],
      });
      setSelectedId(node.id);
      setInspectorTab("design");
      showToast(`Imported "${res.name}"`, true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not import image.");
    }
  }

  async function importCustomLogoFile(file: File, dropCoords?: { x: number; y: number }) {
    try {
      const res = await importCustomLogo(file);
      const label = res.name.slice(0, 18) || "Logo";
      const width = computeLogoBadgeWidth(label, logoDisplayModeChoice, 11, 20, 8);
      const height = 36;
      const scrollY = mainRef.current ? Math.round(mainRef.current.scrollTop / zoom) : 0;
      const x = dropCoords ? Math.max(0, Math.round(dropCoords.x - width / 2)) : Math.round((scene.canvas.width - width) / 2);
      const y = dropCoords ? Math.max(0, Math.round(dropCoords.y - height / 2)) : scrollY > 180 ? scrollY + 60 : 310;
      const node: SceneNode = {
        id: `n-logo-${Math.random().toString(36).slice(2, 7)}`,
        name: label,
        type: "tech_badge",
        x,
        y,
        width,
        height,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        borderRadius: 9,
        borderColor: "#34d399",
        borderWidth: 1,
        borderDashed: false,
        shadowGlow: 0,
        glowColor: "#34d399",
        fill: solidFill("#0b1516"),
        animation: { ...DEFAULT_ANIM },
        techId: "react",
        label,
        displayMode: logoDisplayModeChoice,
        logoStyle: logoStyleChoice,
        logoMotion: logoMotionChoice,
        customIconDataUri: res.dataUri,
        iconColor: "#34d399",
        iconSize: 20,
        fontFamily: FONT_OPTIONS[0]?.value ?? "monospace",
        fontSize: 11,
        textColor: "#e6edf3",
        gap: 8,
      };
      const neededH = Math.max(scene.canvas.height, y + height + 40);
      commit({
        ...scene,
        canvas: neededH > scene.canvas.height ? { ...scene.canvas, height: neededH } : scene.canvas,
        nodes: [...scene.nodes, node],
      });
      setSelectedId(node.id);
      setInspectorTab("design");
      showToast(`Imported logo "${label}"${res.isGif ? " (animated GIF)" : ""}`, true);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not import logo.");
    }
  }

  function selectContributionGame(game: ContributionGame) {
    const meta = CONTRIBUTION_GAMES.find((g) => g.id === game);
    const target =
      (selectedNode?.type === "snake" ? selectedNode : null) ??
      scene.nodes.find((n) => n.type === "snake") ??
      null;
    if (target) {
      commit({
        ...scene,
        nodes: scene.nodes.map((n) =>
          n.id === target.id && n.type === "snake"
            ? {
                ...n,
                game,
                title: meta?.defaultTitle ?? n.title,
                name: meta?.label ?? n.name,
                visible: true,
              }
            : n,
        ),
      });
      setSelectedId(target.id);
      showToast(`Switched game to ${meta?.label ?? game}`, true);
    } else {
      placeNode(game);
    }
  }

  function updateNode(patch: Partial<SceneNode>) {
    if (!selectedId) return;
    setScene((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === selectedId ? ({ ...n, ...patch } as SceneNode) : n)),
    }));
  }

  function updateCanvas(patch: Partial<SceneCanvasConfig>) {
    setScene((prev) => ({ ...prev, canvas: { ...prev.canvas, ...patch } }));
  }

  function deleteNode(id: string) {
    const target = scene.nodes.find((n) => n.id === id);
    const next = scene.nodes.filter((n) => n.id !== id);
    commit({ ...scene, nodes: next });
    if (selectedId === id) setSelectedId(null);
    if (editingTextId === id) setEditingTextId(null);
    if (target) showToast(`Deleted "${target.name}"`, true);
  }

  function duplicateNode(id: string) {
    const orig = scene.nodes.find((n) => n.id === id);
    if (!orig) return;
    const copy: SceneNode = {
      ...JSON.parse(JSON.stringify(orig)),
      id: `n-${orig.type}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${orig.name} Copy`,
      x: orig.x + 18,
      y: orig.y + 18,
    };
    commit({ ...scene, nodes: [...scene.nodes, copy] });
    setSelectedId(copy.id);
    showToast(`Duplicated "${orig.name}"`);
  }

  function moveLayer(id: string, dir: LayerMove) {
    const next = reorderLayers(scene.nodes, id, dir);
    if (next !== scene.nodes) commit({ ...scene, nodes: next });
  }

  // Handle Drag-from-Sidebar or OS Image File Drop onto exact Canvas (x, y)
  function handleCanvasDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const curZoom = zoomRef.current;
    const x = Math.max(0, Math.min(sceneRef.current.canvas.width, Math.round((e.clientX - rect.left) / curZoom)));
    const y = Math.max(0, Math.min(sceneRef.current.canvas.height, Math.round((e.clientY - rect.top) / curZoom)));
    setDropGhost((prev) => (prev && prev.x === x && prev.y === y ? prev : { x, y }));
  }

  function handleCanvasDragLeave(e: React.DragEvent) {
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setDropGhost(null);
  }

  function handleCanvasDrop(e: React.DragEvent) {
    e.preventDefault();
    setDropGhost(null);
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const curZoom = zoomRef.current;
    const x = (e.clientX - rect.left) / curZoom;
    const y = (e.clientY - rect.top) / curZoom;
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      void importImageFile(droppedFile, { x, y });
      return;
    }
    const payload = e.dataTransfer.getData("application/gitskin-item");
    if (!payload) return;
    let parsed: { kind: string; techId?: string; extra?: string; gifId?: string; favoriteId?: string };
    try {
      parsed = JSON.parse(payload) as typeof parsed;
    } catch {
      return;
    }
    const { kind, techId, extra, gifId, favoriteId } = parsed;
    if (kind === "favorite" && favoriteId) {
      const fav = favorites.items.find((f) => f.id === favoriteId);
      if (fav) placeFavoriteItem(fav, { x, y });
      return;
    }
    if (kind === "gif" && gifId) {
      const asset = ANIMATED_GIF_CATALOG.find((g) => g.id === gifId);
      if (asset) void placeGifAsset(asset, { x, y });
      return;
    }
    if (kind === "link") {
      placeCustomLink({ platform: (extra as LinkPlatform | undefined) || "portfolio", linkStyle: linkStyleDraft }, { x, y });
      return;
    }
    placeNode(kind, techId, { x, y }, extra);
  }

  // Ultra-smooth GPU-composited Pointer Engine:
  // - Cached SVG <g> + hitbox DOM refs (zero querySelector calls per frame!)
  // - Move uses CSS `translate` + `will-change: transform` on GPU compositor with sub-pixel gliding (zero SVG repaint!)
  // - Zero-flicker drop commit via useLayoutEffect([scene])
  // - Smooth edge auto-scroll when dragging near viewport borders
  // - Shift locks axis (move) or aspect ratio (corner resize); Alt skips snap / centers scale
  // - Space + Drag or Middle-Mouse pans canvas smoothly
  useEffect(() => {
    const clearDragVisuals = () => {
      if (guideXRef.current) guideXRef.current.style.display = "none";
      if (guideYRef.current) guideYRef.current.style.display = "none";
      if (liveHudRef.current) liveHudRef.current.style.display = "none";
      delete document.body.dataset["studioDrag"];
    };

    const resetNodeTransformsImmediate = (it: NonNullable<typeof interactionRef.current>) => {
      for (const id of it.moveIds) {
        const box = it.hitboxNodes[id];
        const orig = it.origNodes[id];
        if (box) {
          box.style.transform = "";
          box.style.willChange = "";
          if (it.kind === "resize" && orig) {
            box.style.left = `${orig.x}px`;
            box.style.top = `${orig.y}px`;
            box.style.width = `${orig.width}px`;
            box.style.height = `${orig.height}px`;
          }
        }
        const g = it.svgNodes[id];
        if (g) {
          g.style.translate = "";
          g.style.willChange = "";
          if (it.kind === "resize") {
            const base = it.baseTransforms[id];
            if (base !== undefined) g.setAttribute("transform", base);
          }
        }
      }
    };

    const runFrame = () => {
      const it = interactionRef.current;
      if (!it) return;
      it.rafId = null;

      // Require 3px screen movement before beginning a move drag so clicks stay rock-steady
      if (!it.activated) {
        if (Math.hypot(it.latestClientX - it.startClientX, it.latestClientY - it.startClientY) < 3) {
          return;
        }
        it.activated = true;
        document.body.dataset["studioDrag"] = it.kind;
        for (const id of it.moveIds) {
          const box = it.hitboxNodes[id];
          if (box) box.style.willChange = "transform";
          const g = it.svgNodes[id];
          if (g) g.style.willChange = "transform";
        }
      }

      // Smooth viewport edge auto-scroll when dragging near the borders of .ed-stage
      let autoScrolled = false;
      const stage = mainRef.current;
      if (stage) {
        const rect = stage.getBoundingClientRect();
        const edge = 48;
        const maxSpeed = 16;
        let sx = 0;
        let sy = 0;
        if (it.latestClientX < rect.left + edge) {
          sx = -Math.ceil(((rect.left + edge - it.latestClientX) / edge) * maxSpeed);
        } else if (it.latestClientX > rect.right - edge) {
          sx = Math.ceil(((it.latestClientX - (rect.right - edge)) / edge) * maxSpeed);
        }
        if (it.latestClientY < rect.top + edge) {
          sy = -Math.ceil(((rect.top + edge - it.latestClientY) / edge) * maxSpeed);
        } else if (it.latestClientY > rect.bottom - edge) {
          sy = Math.ceil(((it.latestClientY - (rect.bottom - edge)) / edge) * maxSpeed);
        }
        if (sx !== 0 || sy !== 0) {
          const prevL = stage.scrollLeft;
          const prevT = stage.scrollTop;
          stage.scrollLeft = prevL + sx;
          stage.scrollTop = prevT + sy;
          autoScrolled = stage.scrollLeft !== prevL || stage.scrollTop !== prevT;
        }
      }

      const curZoom = Math.max(0.15, zoomRef.current);
      const scrollDx = stage ? stage.scrollLeft - it.origScrollLeft : 0;
      const scrollDy = stage ? stage.scrollTop - it.origScrollTop : 0;
      const rawDx = (it.latestClientX - it.startClientX + scrollDx) / curZoom;
      const rawDy = (it.latestClientY - it.startClientY + scrollDy) / curZoom;

      const doc = sceneRef.current;
      const snapActive = snapEnabledRef.current && !it.altKey;
      const snapTol = Math.min(7, Math.max(2.5, 4.5 / curZoom));
      let nx = it.origX;
      let ny = it.origY;
      let nw = it.origW;
      let nh = it.origH;
      let gx: number | null = null;
      let gy: number | null = null;

      if (it.kind === "move") {
        let dx = rawDx;
        let dy = rawDy;
        if (it.shiftKey) {
          if (Math.abs(dx) >= Math.abs(dy)) dy = 0;
          else dx = 0;
        }
        // Keep sub-pixel floating-point gliding during active drag for liquid 1:1 tracking
        nx = it.origX + dx;
        ny = it.origY + dy;

        if (snapActive) {
          const moveSet = new Set(it.moveIds);
          const xTargets: number[] = [0, doc.canvas.width / 2, doc.canvas.width];
          const yTargets: number[] = [0, doc.canvas.height / 2, doc.canvas.height];
          for (const other of doc.nodes) {
            if (!other.visible || moveSet.has(other.id)) continue;
            xTargets.push(other.x, other.x + other.width / 2, other.x + other.width);
            yTargets.push(other.y, other.y + other.height / 2, other.y + other.height);
          }

          let bestDx = snapTol + 1;
          for (const t of xTargets) {
            for (const offset of [0, nw / 2, nw]) {
              const dist = Math.abs(nx + offset - t);
              if (dist < bestDx) {
                bestDx = dist;
                nx = t - offset;
                gx = t;
              }
            }
          }

          let bestDy = snapTol + 1;
          for (const t of yTargets) {
            for (const offset of [0, nh / 2, nh]) {
              const dist = Math.abs(ny + offset - t);
              if (dist < bestDy) {
                bestDy = dist;
                ny = t - offset;
                gy = t;
              }
            }
          }
        }

        const deltaX = nx - it.origX;
        const deltaY = ny - it.origY;
        const txCss = `translate3d(${deltaX}px, ${deltaY}px, 0)`;
        const svgTranslate = `${deltaX}px ${deltaY}px`;
        for (const id of it.moveIds) {
          const box = it.hitboxNodes[id];
          if (box) box.style.transform = txCss;
          const g = it.svgNodes[id];
          if (g) g.style.translate = svgTranslate;
        }
      } else if (it.handle) {
        const hnd = it.handle;
        const fromCenter = it.altKey;
        const isCorner = hnd.length === 2;
        const aspect = it.origW / Math.max(1, it.origH);

        let left = it.origX;
        let top = it.origY;
        let right = it.origX + it.origW;
        let bottom = it.origY + it.origH;

        if (hnd.includes("e")) {
          right = it.origX + it.origW + rawDx;
          if (fromCenter) left = it.origX - rawDx;
        }
        if (hnd.includes("w")) {
          left = it.origX + rawDx;
          if (fromCenter) right = it.origX + it.origW - rawDx;
        }
        if (hnd.includes("s")) {
          bottom = it.origY + it.origH + rawDy;
          if (fromCenter) top = it.origY - rawDy;
        }
        if (hnd.includes("n")) {
          top = it.origY + rawDy;
          if (fromCenter) bottom = it.origY + it.origH - rawDy;
        }

        nw = Math.max(16, right - left);
        nh = Math.max(10, bottom - top);

        if (it.shiftKey && isCorner) {
          if (nw / Math.max(1, nh) > aspect) {
            nh = Math.max(10, nw / aspect);
          } else {
            nw = Math.max(16, nh * aspect);
          }
        }

        if (fromCenter) {
          nx = it.origX + (it.origW - nw) / 2;
          ny = it.origY + (it.origH - nh) / 2;
        } else {
          nx = hnd.includes("w") ? it.origX + it.origW - nw : it.origX;
          ny = hnd.includes("n") ? it.origY + it.origH - nh : it.origY;
        }

        const box = it.hitboxNodes[it.id];
        if (box) {
          box.style.left = `${nx}px`;
          box.style.top = `${ny}px`;
          box.style.width = `${nw}px`;
          box.style.height = `${nh}px`;
        }
        const g = it.svgNodes[it.id];
        const orig = it.origNodes[it.id];
        if (g && orig) {
          const sx = nw / Math.max(1, orig.width);
          const sy = nh / Math.max(1, orig.height);
          const rot = orig.rotation ? ` rotate(${orig.rotation} ${orig.width / 2} ${orig.height / 2})` : "";
          g.setAttribute("transform", `translate(${nx.toFixed(2)}, ${ny.toFixed(2)}) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})${rot}`);
        }
      }

      it.curX = nx;
      it.curY = ny;
      it.curW = nw;
      it.curH = nh;

      if (guideXRef.current) {
        if (gx !== null) {
          guideXRef.current.style.left = `${gx}px`;
          guideXRef.current.style.display = "block";
        } else {
          guideXRef.current.style.display = "none";
        }
      }
      if (guideYRef.current) {
        if (gy !== null) {
          guideYRef.current.style.top = `${gy}px`;
          guideYRef.current.style.display = "block";
        } else {
          guideYRef.current.style.display = "none";
        }
      }
      if (liveHudRef.current) {
        const inv = Math.min(2.6, Math.max(0.65, 1 / curZoom));
        liveHudRef.current.style.display = "block";
        liveHudRef.current.style.left = `${nx}px`;
        liveHudRef.current.style.top = `${ny + nh + 8 * inv}px`;
        liveHudRef.current.style.transform = `scale(${inv})`;
        liveHudRef.current.textContent =
          it.kind === "resize"
            ? `${Math.round(nw)} × ${Math.round(nh)}`
            : `${Math.round(nx)}, ${Math.round(ny)}`;
      }

      // Continue scrolling smoothly while cursor rests near a viewport edge
      if (autoScrolled && it.rafId === null) {
        it.rafId = requestAnimationFrame(runFrame);
      }
    };

    function onMove(e: PointerEvent) {
      const pan = panRef.current;
      if (pan && mainRef.current) {
        mainRef.current.scrollLeft = pan.origScrollLeft - (e.clientX - pan.startClientX);
        mainRef.current.scrollTop = pan.origScrollTop - (e.clientY - pan.startClientY);
        return;
      }
      const it = interactionRef.current;
      if (!it) return;
      it.latestClientX = e.clientX;
      it.latestClientY = e.clientY;
      it.shiftKey = e.shiftKey;
      it.altKey = e.altKey;
      if (it.rafId === null) {
        it.rafId = requestAnimationFrame(runFrame);
      }
    }

    function onUp() {
      if (panRef.current) {
        panRef.current = null;
        delete document.body.dataset["studioDrag"];
        setPanMode(spaceDownRef.current ? "ready" : "idle");
        return;
      }
      const it = interactionRef.current;
      if (!it) return;
      if (it.rafId !== null) {
        cancelAnimationFrame(it.rafId);
        it.rafId = null;
      }
      if (it.activated) {
        runFrame();
        // Cancel any trailing auto-scroll rAF queued by runFrame
        if (it.rafId !== null) {
          cancelAnimationFrame(it.rafId);
          it.rafId = null;
        }
        const finalX = Math.round(it.curX);
        const finalY = Math.round(it.curY);
        const finalW = Math.round(it.curW);
        const finalH = Math.round(it.curH);
        const moved =
          finalX !== it.origX ||
          finalY !== it.origY ||
          finalW !== it.origW ||
          finalH !== it.origH;
        if (moved) {
          // Defer clearing GPU transforms until useLayoutEffect([scene]) paints the updated coordinates
          pendingClearRef.current = {
            boxes: it.moveIds
              .map((id) => {
                const el = it.hitboxNodes[id];
                const orig = it.origNodes[id];
                if (!el || !orig) return null;
                return {
                  el,
                  resetGeometry: it.kind === "resize",
                  x: finalX,
                  y: finalY,
                  w: finalW,
                  h: finalH,
                };
              })
              .filter((x): x is NonNullable<typeof x> => x !== null),
            svgs: it.moveIds
              .map((id) => {
                const el = it.svgNodes[id];
                const orig = it.origNodes[id];
                if (!el || !orig) return null;
                const rot = orig.rotation ? ` rotate(${orig.rotation} ${finalW / 2} ${finalH / 2})` : "";
                return {
                  el,
                  baseTransform: `translate(${finalX.toFixed(1)}, ${finalY.toFixed(1)})${rot}`,
                  resetAttr: it.kind === "resize",
                };
              })
              .filter((x): x is NonNullable<typeof x> => x !== null),
          };
          const deltaX = finalX - it.origX;
          const deltaY = finalY - it.origY;
          setHistory((h) => [...h.slice(-24), it.snapshot]);
          setFuture([]);
          setScene((prev) => ({
            ...prev,
            nodes: prev.nodes.map((n) => {
              if (it.kind === "move" && it.moveIds.includes(n.id)) {
                const origP = it.origPositions[n.id];
                if (origP) {
                  return { ...n, x: origP.x + deltaX, y: origP.y + deltaY } as SceneNode;
                }
              }
              if (n.id === it.id && it.kind === "resize" && n.type === "tech_badge") {
                const factor =
                  n.displayMode === "logo"
                    ? Math.min(finalW / Math.max(1, it.origW), finalH / Math.max(1, it.origH))
                    : finalH / Math.max(1, it.origH);
                const nextIconSize = Math.max(12, Math.min(180, Math.round(n.iconSize * factor)));
                const nextFontSize = Math.max(8, Math.min(64, Math.round(n.fontSize * factor)));
                const nextGap = Math.max(2, Math.min(36, Math.round(n.gap * factor)));
                return {
                  ...n,
                  x: finalX,
                  y: finalY,
                  width: finalW,
                  height: finalH,
                  iconSize: nextIconSize,
                  fontSize: nextFontSize,
                  gap: nextGap,
                } as SceneNode;
              }
              return n.id === it.id
                ? ({ ...n, x: finalX, y: finalY, width: finalW, height: finalH } as SceneNode)
                : n;
            }),
          }));
        } else {
          resetNodeTransformsImmediate(it);
        }
      }
      interactionRef.current = null;
      clearDragVisuals();
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      clearDragVisuals();
    };
  }, []);

  // Keyboard shortcuts (including Space-to-pan, zoom shortcuts, and coalesced Undo for arrow nudges)
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        spaceDownRef.current = true;
        if (!panRef.current) setPanMode("ready");
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "=" || e.key === "+")) {
        e.preventDefault();
        applyZoom(zoomRef.current * 1.15);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "-") {
        e.preventDefault();
        applyZoom(zoomRef.current / 1.15);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "0") {
        e.preventDefault();
        fitZoom();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "1") {
        e.preventDefault();
        applyZoom(1);
        return;
      }
      if (e.key === "Escape") {
        setSelectedId(null);
        setEditingTextId(null);
        setCanvasSettingsOpen(false);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && selectedIdRef.current) {
        e.preventDefault();
        duplicateNode(selectedIdRef.current);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedIdRef.current) {
        e.preventDefault();
        deleteNode(selectedIdRef.current);
      } else if (selectedIdRef.current && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        const curSel = selectedIdRef.current;
        if (!nudgeSnapshotRef.current) {
          nudgeSnapshotRef.current = sceneRef.current;
        }
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        setScene((prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => (n.id === curSel && !n.locked ? ({ ...n, x: n.x + dx, y: n.y + dy } as SceneNode) : n)),
        }));
        if (nudgeTimerRef.current !== null) window.clearTimeout(nudgeTimerRef.current);
        nudgeTimerRef.current = window.setTimeout(() => {
          if (nudgeSnapshotRef.current) {
            const snap = nudgeSnapshotRef.current;
            setHistory((h) => [...h.slice(-24), snap]);
            setFuture([]);
            nudgeSnapshotRef.current = null;
          }
          nudgeTimerRef.current = null;
        }, 420);
      }
    }
    function onKeyUp(e: KeyboardEvent) {
      if (e.code === "Space") {
        spaceDownRef.current = false;
        if (!panRef.current) setPanMode("idle");
      }
    }
    function onBlur() {
      spaceDownRef.current = false;
      panRef.current = null;
      setPanMode("idle");
      delete document.body.dataset["studioDrag"];
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  });

  async function loadUser(e?: React.FormEvent) {
    e?.preventDefault();
    const u = usernameInput.trim().replace(/^@/, "");
    if (!u) return;
    setLoadingUser(true);
    try {
      const res = await studioFetch(`/api/github/${encodeURIComponent(u)}`);
      if (res.ok) {
        setStats((await res.json()) as GitHubProfileData);
        showToast(`Loaded @${u}`);
      }
    } finally {
      setLoadingUser(false);
    }
  }

  const compiledSvg = useMemo(
    () => compileSceneSvg(scene, stats, { title: skinName, animate: animatePreview }),
    [scene, stats, skinName, animatePreview]
  );
  // Inline SVG lets Google Fonts from __root.tsx render live inside the editor canvas.
  // Scope the reduced-motion wildcard rule so it never leaks to the surrounding page.
  const inlinePreviewSvg = useMemo(
    () =>
      compiledSvg.replaceAll(
        "*{animation:none!important}",
        "[data-gitskin-stage] *{animation:none!important}",
      ),
    [compiledSvg],
  );

  const [origin,setOrigin] = useState("");
  useEffect(()=>setOrigin(window.location.origin),[]);
  const isLocalOrigin = !origin || /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i.test(origin);
  const slugPreview = publishedSlug || skinName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-") || "custom-skin";
  const svgFileName = useMemo(() => toSvgFileName(skinName), [skinName]);
  const readmeCode = useMemo(
    () =>
      publishedSlug && !isDirtyAfterPublish
        ? compileSceneReadme(
            scene,
            stats.username,
            origin,
            skinName,
            publishedSlug,
            exportDraftVersion ? { version: exportDraftVersion } : undefined,
          )
        : compileSceneReadme(scene, stats.username, origin, skinName, slugPreview, {
            draftId: serverDraftId,
            ...(exportDraftVersion ? { version: exportDraftVersion } : {}),
          }),
    [scene, stats.username, origin, skinName, slugPreview, publishedSlug, isDirtyAfterPublish, serverDraftId, exportDraftVersion],
  );
  const staticReadmeCode = useMemo(
    () => compileSceneReadme(scene, stats.username, origin, skinName, slugPreview, { staticSvgFile: svgFileName }),
    [scene, stats.username, origin, skinName, slugPreview, svgFileName],
  );
  const canvasLinkNodes = useMemo(
    () => scene.nodes.filter((n): n is LinkNode => n.type === "link"),
    [scene.nodes],
  );

  async function openExportModal() {
    setExportOpen(true);
    setExportSyncStatus("syncing");
    const ok = await syncDraftToServer(serverDraftId, skinName, scene);
    setExportSyncStatus(ok ? "synced" : "error");
    if (ok) setSavedAt("Synced");
  }

  async function publish(status: "published" | "draft") {
    setPublishing(true);
    setPublishError("");
    try {
      const priceCents = Math.max(0, Math.round((parseFloat(priceDollars) || 0) * 100));
      const res = await studioFetch("/api/skins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: isNew ? skinId : undefined,
          slug: skinName,
          name: skinName,
          tagline,
          category,
          priceCents,
          status,
          featured,
          layoutMode: "free",
          theme: initialSkin.theme,
          blocks: initialSkin.blocks,
          scene,
        }),
      });
      const json = (await res.json()) as { skin?: SkinRecord; error?: string };
      if (!res.ok || !json.skin) {
        setPublishError(json.error || "Could not publish.");
        return;
      }
      setSkinId(json.skin.id);
      setPublishedSlug(json.skin.slug);
      lastPublishedRef.current = { name: skinName, scene: JSON.stringify(scene) };
      setIsDirtyAfterPublish(false);
      setExportDraftVersion(Date.now());
    } catch (err) {
      setPublishError(String(err));
    } finally {
      setPublishing(false);
    }
  }

  const filteredElements = ELEMENT_ITEMS.filter(
    (it) =>
      (addCategory === "All" || it.category === addCategory) &&
      `${it.title} ${it.sub} ${it.category}`.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );
  const elementGroupSections = useMemo(
    () =>
      ELEMENT_GROUPS.map((grp) => ({
        ...grp,
        items: filteredElements.filter((it) => it.category === grp.id),
      })).filter((grp) => grp.items.length > 0),
    [filteredElements],
  );
  const layerMetaList = useMemo(
    () =>
      [...scene.nodes].reverse().map((node) => ({
        node,
        summary: describeNodeSummary(node),
      })),
    [scene.nodes],
  );
  const layerStats = useMemo(() => {
    let hidden = 0;
    let locked = 0;
    const byCat: Record<LayerFilterCategory, number> = { text: 0, media: 0, data: 0, scenes: 0 };
    for (const item of layerMetaList) {
      if (!item.node.visible) hidden += 1;
      if (item.node.locked) locked += 1;
      byCat[item.summary.category] += 1;
    }
    return {
      total: layerMetaList.length,
      visible: layerMetaList.length - hidden,
      hidden,
      locked,
      byCat,
    };
  }, [layerMetaList]);
  const filteredLayerMeta = layerMetaList.filter(({ node, summary }) => {
    if (layerFilter === "hidden") return !node.visible;
    if (layerFilter !== "all" && summary.category !== layerFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return `${node.name} ${summary.badge} ${summary.preview}`.toLowerCase().includes(q);
  });
  const filteredLogos = TECH_LOGOS.filter(
    (lg) =>
      (logoCategory === "All" || lg.category === logoCategory) &&
      `${lg.label} ${lg.category}`.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );
  const filteredLinkPlatforms = LINK_PLATFORMS.filter(
    (pl) =>
      (linkCategory === "All" || pl.category === linkCategory) &&
      `${pl.label} ${pl.category} ${pl.id}`.toLowerCase().includes(searchQuery.trim().toLowerCase()),
  );
  const filteredFavorites = favorites.items.filter(
    (item) =>
      (activeFavFolder === "All" || item.folder.toLowerCase() === activeFavFolder.toLowerCase()) &&
      `${item.label} ${item.subtitle ?? ""} ${item.folder} ${item.kind}`
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase()),
  );

  const invZoom = Math.min(2.6, Math.max(0.65, 1 / Math.max(0.15, zoom)));
  const handles: ResizeHandle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
  const handlePos = (hnd: ResizeHandle): React.CSSProperties => {
    const m: Record<ResizeHandle, React.CSSProperties> = {
      nw: { left: -5, top: -5, cursor: "nwse-resize", transform: `scale(${invZoom})` },
      n: { left: "50%", top: -5, marginLeft: -5, cursor: "ns-resize", transform: `scale(${invZoom})` },
      ne: { right: -5, top: -5, cursor: "nesw-resize", transform: `scale(${invZoom})` },
      e: { right: -5, top: "50%", marginTop: -5, cursor: "ew-resize", transform: `scale(${invZoom})` },
      se: { right: -5, bottom: -5, cursor: "nwse-resize", transform: `scale(${invZoom})` },
      s: { left: "50%", bottom: -5, marginLeft: -5, cursor: "ns-resize", transform: `scale(${invZoom})` },
      sw: { left: -5, bottom: -5, cursor: "nesw-resize", transform: `scale(${invZoom})` },
      w: { left: -5, top: "50%", marginTop: -5, cursor: "ew-resize", transform: `scale(${invZoom})` },
    };
    return m[hnd];
  };

  return (
    <div className="ed">
      <header className="ed-bar">
        <div className="ed-bar-left">
          <button
            onClick={() => setDrawerOpen((o) => !o)}
            title={drawerOpen ? "Collapse left panel" : "Open left panel"}
            aria-expanded={drawerOpen}
            className="ed-icon"
          >
            {drawerOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
          <input value={skinName} onChange={(e) => setSkinName(e.target.value)} aria-label="Design name" className="ed-name" />
          {savedAt && <span className="hidden whitespace-nowrap font-mono text-[10px] text-muted-foreground xl:inline">Saved {savedAt}</span>}
          <form onSubmit={loadUser} className="ed-user hidden sm:flex">
            <span className="font-mono text-xs text-primary">@</span>
            <input
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="w-28 bg-transparent font-mono text-xs text-foreground outline-hidden"
              aria-label="GitHub username"
              placeholder="username"
            />
            <button type="submit" disabled={loadingUser} className="text-muted-foreground hover:text-foreground" title="Load GitHub profile">
              <Search className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        {/* Quick-access top toolbar (replaces Quick/Advanced toggle) */}
        <div className="ed-quick" role="toolbar" aria-label="Quick actions">
          <button
            type="button"
            aria-pressed={drawerOpen && leftTab === "layers"}
            title="Layers panel"
            aria-label="Open layers panel"
            onClick={() => {
              if (drawerOpen && leftTab === "layers") {
                setDrawerOpen(false);
              } else {
                setLeftTab("layers");
                setDrawerOpen(true);
              }
            }}
            className="ed-icon"
          >
            <Layers className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Canvas & Theme settings"
            aria-label="Canvas & Theme settings"
            aria-pressed={canvasSettingsOpen}
            onClick={() => setCanvasSettingsOpen((o) => !o)}
            className="ed-icon"
          >
            <Palette className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            title="Align all elements to grid"
            aria-label="Align all elements to grid"
            onClick={autoTidy}
            className="ed-icon"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </button>
          <span className="ed-sep" />
          <button
            type="button"
            disabled={!selectedNode || scene.nodes.findIndex((n) => n.id === selectedNode.id) >= scene.nodes.length - 1}
            title="Bring forward"
            aria-label="Bring forward"
            onClick={() => selectedNode && moveLayer(selectedNode.id, "up")}
            className="ed-icon"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!selectedNode || scene.nodes.findIndex((n) => n.id === selectedNode.id) <= 0}
            title="Send backward"
            aria-label="Send backward"
            onClick={() => selectedNode && moveLayer(selectedNode.id, "down")}
            className="ed-icon"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!selectedNode || scene.nodes.findIndex((n) => n.id === selectedNode.id) >= scene.nodes.length - 1}
            title="Bring to front"
            aria-label="Bring to front"
            onClick={() => selectedNode && moveLayer(selectedNode.id, "front")}
            className="ed-icon"
          >
            <ArrowUpToLine className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!selectedNode || scene.nodes.findIndex((n) => n.id === selectedNode.id) <= 0}
            title="Send to back"
            aria-label="Send to back"
            onClick={() => selectedNode && moveLayer(selectedNode.id, "back")}
            className="ed-icon"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" />
          </button>
          <span className="ed-sep" />
          <button
            type="button"
            disabled={!selectedNode || selectedNode.locked}
            title="Center horizontally"
            aria-label="Center horizontally"
            onClick={() =>
              selectedNode &&
              updateNode({ x: Math.round((scene.canvas.width - selectedNode.width) / 2) })
            }
            className="ed-icon"
          >
            <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!selectedNode}
            title={selectedNode?.locked ? "Unlock selected" : "Lock selected"}
            aria-label={selectedNode?.locked ? "Unlock selected" : "Lock selected"}
            onClick={() =>
              selectedNode &&
              setScene((p) => ({
                ...p,
                nodes: p.nodes.map((x) =>
                  x.id === selectedNode.id ? ({ ...x, locked: !x.locked } as SceneNode) : x,
                ),
              }))
            }
            className="ed-icon"
          >
            {selectedNode?.locked ? <Lock className="h-3.5 w-3.5 text-primary" /> : <Unlock className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            disabled={!selectedNode}
            title={selectedNode && !selectedNode.visible ? "Show selected" : "Hide selected"}
            aria-label={selectedNode && !selectedNode.visible ? "Show selected" : "Hide selected"}
            onClick={() =>
              selectedNode &&
              setScene((p) => ({
                ...p,
                nodes: p.nodes.map((x) =>
                  x.id === selectedNode.id ? ({ ...x, visible: !x.visible } as SceneNode) : x,
                ),
              }))
            }
            className="ed-icon"
          >
            {selectedNode && !selectedNode.visible ? <EyeOff className="h-3.5 w-3.5 text-primary" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            disabled={!selectedNode}
            title="Duplicate selected (Ctrl+D)"
            aria-label="Duplicate selected"
            onClick={() => selectedId && duplicateNode(selectedId)}
            className="ed-icon"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!selectedNode}
            title="Delete selected (Del)"
            aria-label="Delete selected"
            onClick={() => selectedId && deleteNode(selectedId)}
            className="ed-icon hover:!text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="ed-bar-right">
          <button onClick={undo} disabled={!history.length} title="Undo (Ctrl+Z)" aria-label="Undo" className="ed-icon">
            <Undo2 className="h-4 w-4" />
          </button>
          <button onClick={redo} disabled={!future.length} title="Redo (Ctrl+Shift+Z)" aria-label="Redo" className="ed-icon">
            <Redo2 className="h-4 w-4" />
          </button>
          <span className="ed-sep" />
          <button onClick={() => setGhPreviewOpen(true)} className="ed-chip">
            <Monitor className="h-3.5 w-3.5" /> <span className="ed-label">GitHub View</span>
          </button>
          <button onClick={() => setAnimatePreview((a) => !a)} aria-pressed={animatePreview} className="ed-chip">
            {animatePreview ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="ed-label">{animatePreview ? "Live Motion" : "Paused"}</span>
          </button>
          <button onClick={() => { setInspectorOpen((open) => !open); if (window.matchMedia("(max-width: 760px)").matches) setDrawerOpen(false); }} aria-expanded={inspectorOpen} className="ed-chip ed-settings-toggle">
            <SlidersHorizontal className="h-3.5 w-3.5" /> <span className="ed-label">{inspectorOpen ? "Close properties" : "Properties"}</span>
          </button>
          <span className="ed-sep" />
          <button onClick={() => void openExportModal()} className="ed-chip ed-chip-ink">
            {draftReady && <span data-testid="editor-ready" aria-hidden="true" className="sr-only">Editor ready</span>}<Code2 className="h-3.5 w-3.5" /> <span className="ed-label">Export code</span>
          </button>
          <button
            onClick={() => {
              setPublishedSlug(null);
              setPublishError("");
              setPublishOpen(true);
            }}
            className="ed-chip ed-chip-accent"
          >
            <Rocket className="h-3.5 w-3.5" /> Publish
          </button>
        </div>
      </header>

      <div className="ed-body">
        <aside className="ed-left ed-panel" data-open={drawerOpen}>
          <div className="ed-tabs" role="group" aria-label="Library">
            {(
              [
                ["templates", LayoutTemplate, "Skins"],
                ["elements", Shapes, "Add"],
                ["media", Film, "Media"],
                ["logos", Sparkles, "Logos"],
                ["links", Link2, "Links"],
                ["saved", Star, "Saved"],
                ["layers", Layers, "Layers"],
              ] as const
            ).map(([k, Icon, lbl]) => (
              <button key={k} onClick={() => { setLeftTab(k); setDrawerOpen(true); if (window.matchMedia("(max-width: 1100px)").matches) setInspectorOpen(false); }} aria-pressed={leftTab === k}>
                <Icon className="h-4 w-4" />
                {lbl}
              </button>
            ))}
          </div>

          {/* Clean drawer content (collapsible for extra canvas room!) */}
          {drawerOpen && (
          <div className="ed-drawer">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-[15px] font-semibold tracking-tight leading-none text-foreground">{leftTab === "templates" ? "Templates" : leftTab === "elements" ? "Add elements" : leftTab === "media" ? "Media and games" : leftTab === "logos" ? "Logos" : leftTab === "links" ? "Links" : leftTab === "saved" ? "Saved" : "Layers"}</h2>
              <button onClick={() => setDrawerOpen(false)} aria-label="Close library" className="rounded-md p-1 text-muted-foreground hover:bg-muted"><X size={14}/></button>
            </div>
            {(leftTab === "elements" || leftTab === "logos" || leftTab === "links" || leftTab === "saved" || leftTab === "layers") && (
              <div className="p-3 pb-2">
                <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-1.5">
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      leftTab === "logos"
                        ? `Search ${TECH_LOGOS.length} real logos…`
                        : leftTab === "links"
                          ? `Search ${LINK_PLATFORMS.length} platforms…`
                          : leftTab === "saved"
                            ? "Search saved favorites…"
                            : leftTab === "layers"
                              ? "Search layers, notes, links…"
                              : "Search elements…"
                    }
                    className="w-full bg-transparent text-xs text-foreground outline-hidden placeholder:text-muted-foreground"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery("")}
                      className="text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-3 pt-1">
              {leftTab === "elements" && (
                <div className="space-y-3">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/55 bg-primary/[0.08] py-2 text-xs font-semibold text-primary hover:bg-primary/15 transition">
                    <ImagePlus className="h-3.5 w-3.5" />
                    Import Custom Image / GIF
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void importImageFile(file);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>

                  {/* Category filter pills */}
                  <div className="flex flex-wrap gap-1" role="group" aria-label="Element categories">
                    <button
                      type="button"
                      aria-pressed={addCategory === "All"}
                      onClick={() => setAddCategory("All")}
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                        addCategory === "All"
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      All ({ELEMENT_ITEMS.length})
                    </button>
                    {ELEMENT_GROUPS.map((grp) => {
                      const count = ELEMENT_ITEMS.filter((it) => it.category === grp.id).length;
                      const activeCat = addCategory === grp.id;
                      return (
                        <button
                          key={grp.id}
                          type="button"
                          aria-pressed={activeCat}
                          onClick={() => setAddCategory(grp.id)}
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                            activeCat
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                          }`}
                        >
                          {grp.short} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <p className="text-[10px] text-muted-foreground">Visual preview · click or drag onto canvas</p>

                  {elementGroupSections.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-4 text-center text-[11px] text-muted-foreground">
                      No elements match &ldquo;{searchQuery}&rdquo;.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {elementGroupSections.map((group) => (
                        <section key={group.id} className="space-y-2">
                          <div className="flex items-center justify-between border-b border-border/70 pb-1">
                            <h3 className="text-[11.5px] font-semibold text-foreground">
                              {group.label}
                            </h3>
                            <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">
                              {group.items.length}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {group.items.map((item) => {
                              const favId = `element:${item.kind}`;
                              const starred = isFavorited(favId);
                              return (
                                <div key={item.kind} className="group relative">
                                  <button
                                    draggable
                                    onDragStart={(e) =>
                                      e.dataTransfer.setData(
                                        "application/gitskin-item",
                                        JSON.stringify({ kind: item.kind }),
                                      )
                                    }
                                    onClick={() => placeNode(item.kind)}
                                    className="flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary/60 hover:bg-primary/[0.06] cursor-grab active:cursor-grabbing"
                                  >
                                    <ElementMiniPreview
                                      kind={item.kind}
                                      className="aspect-[16/9] w-full rounded-none border-b border-border/70"
                                    />
                                    <div className="flex w-full items-start justify-between gap-1 px-2 py-1.5">
                                      <div className="min-w-0 flex-1">
                                        <span className="block truncate text-[11px] font-bold leading-tight text-foreground">
                                          {item.title}
                                        </span>
                                        <span className="block truncate text-[9.5px] leading-tight text-muted-foreground">
                                          {item.sub}
                                        </span>
                                      </div>
                                      <Plus className="mt-0.5 h-3 w-3 shrink-0 text-primary opacity-70 group-hover:opacity-100" />
                                    </div>
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={starred ? `Remove ${item.title} from favorites` : `Save ${item.title} to favorites`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void toggleFavorite({
                                        id: favId,
                                        kind: "element",
                                        label: item.title,
                                        subtitle: item.sub,
                                        payload: { elementKind: item.kind },
                                      });
                                    }}
                                    className={`absolute right-1.5 top-1.5 rounded-md bg-black/65 p-1 backdrop-blur-xs transition cursor-pointer ${
                                      starred
                                        ? "text-amber-400"
                                        : "text-white/75 opacity-80 hover:text-amber-400 hover:opacity-100"
                                    }`}
                                  >
                                    <Star className={`h-3 w-3 ${starred ? "fill-amber-400" : ""}`} />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </section>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {leftTab === "media" && (
                <div className="space-y-3 pt-2">
                  {/* Sub-category filter pills */}
                  <div className="flex flex-wrap gap-1" role="group" aria-label="Media categories">
                    {(
                      [
                        ["all", "All", ANIMATED_GIF_CATALOG.length + COMPUTER_VARIANTS.length + 2 + CONTRIBUTION_GAMES.length],
                        ["upload", "Upload", null],
                        ["gifs", "GIFs", ANIMATED_GIF_CATALOG.length],
                        ["computers", "PCs", COMPUTER_VARIANTS.length],
                        ["scenes", "Scenes", 2],
                        ["games", "Games", CONTRIBUTION_GAMES.length],
                      ] as const
                    ).map(([id, label, count]) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={mediaFilter === id}
                        onClick={() => setMediaFilter(id)}
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                          mediaFilter === id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                        }`}
                      >
                        {label}
                        {count !== null ? ` (${count})` : ""}
                      </button>
                    ))}
                  </div>

                  {(mediaFilter === "all" || mediaFilter === "upload") && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between border-b border-border/70 pb-1">
                        <span className="text-[11.5px] font-semibold text-foreground">Import Image</span>
                      </div>
                      <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-primary/55 bg-primary/[0.08] py-3.5 text-xs font-semibold text-primary hover:bg-primary/15 transition">
                        <ImagePlus className="h-5 w-5" />
                        Upload PNG, JPG, WebP, GIF, SVG
                        <span className="text-[10px] font-normal text-muted-foreground">Or drag a file onto the canvas</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) void importImageFile(file);
                            e.currentTarget.value = "";
                          }}
                        />
                      </label>
                    </div>
                  )}

                  {(mediaFilter === "all" || mediaFilter === "gifs") && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/70 pb-1">
                        <span className="text-[11.5px] font-semibold text-foreground">Animated GIFs</span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">{ANIMATED_GIF_CATALOG.length}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {ANIMATED_GIF_CATALOG.map((gif) => (
                          <div
                            key={gif.id}
                            draggable
                            onDragStart={(e) =>
                              e.dataTransfer.setData(
                                "application/gitskin-item",
                                JSON.stringify({ kind: "gif", gifId: gif.id }),
                              )
                            }
                            className="group overflow-hidden rounded-xl border border-border bg-card transition hover:border-primary/60"
                          >
                            <button
                              onClick={() => placeGifAsset(gif)}
                              className="block w-full text-left cursor-pointer"
                              title={`Add ${gif.title} GIF`}
                            >
                              <img
                                src={gif.publicUrl}
                                alt={gif.title}
                                loading="lazy"
                                style={{ imageRendering: "pixelated" }}
                                className="aspect-[16/9] w-full bg-[#0d1117] object-contain"
                              />
                              <div className="px-2 pt-1.5 pb-1">
                                <div className="truncate text-[11px] font-bold text-foreground">{gif.title}</div>
                                <div className="truncate text-[9.5px] text-muted-foreground">{gif.subtitle}</div>
                              </div>
                            </button>
                            <div className="flex items-center justify-between border-t border-border/60 px-2 py-1">
                              <button
                                onClick={() => placeGifAsset(gif)}
                                className="text-[10px] font-semibold text-primary hover:underline cursor-pointer"
                              >
                                + Add
                              </button>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  aria-label={isFavorited(`gif:${gif.id}`) ? `Remove ${gif.title} from favorites` : `Save ${gif.title} to favorites`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void toggleFavorite({
                                      id: `gif:${gif.id}`,
                                      kind: "gif",
                                      label: gif.title,
                                      subtitle: gif.subtitle,
                                      payload: { gifId: gif.id },
                                    });
                                  }}
                                  className={`cursor-pointer ${
                                    isFavorited(`gif:${gif.id}`)
                                      ? "text-amber-400"
                                      : "text-muted-foreground hover:text-amber-400"
                                  }`}
                                >
                                  <Star className={`h-3 w-3 ${isFavorited(`gif:${gif.id}`) ? "fill-amber-400" : ""}`} />
                                </button>
                                <a
                                  href={gif.publicUrl}
                                  download={`${gif.id}.gif`}
                                  title={`Download ${gif.id}.gif`}
                                  className="text-muted-foreground hover:text-foreground"
                                >
                                  <Download className="h-3 w-3" />
                                </a>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {(mediaFilter === "all" || mediaFilter === "computers") && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/70 pb-1">
                        <span className="text-[11.5px] font-semibold text-foreground">Code Computer SVGs</span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">{COMPUTER_VARIANTS.length}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {COMPUTER_VARIANTS.map((v) => {
                          const favId = `computer:${v.id}`;
                          const starred = isFavorited(favId);
                          return (
                            <div key={v.id} className="group relative">
                              <button
                                draggable
                                onDragStart={(e) =>
                                  e.dataTransfer.setData(
                                    "application/gitskin-item",
                                    JSON.stringify({ kind: "computer", extra: v.id }),
                                  )
                                }
                                onClick={() => placeNode("computer", undefined, undefined, v.id)}
                                className="flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary/60 cursor-grab active:cursor-grabbing"
                              >
                                <ElementMiniPreview
                                  kind="computer"
                                  variant={v.id}
                                  className="aspect-[16/9] w-full rounded-none border-b border-border/70"
                                />
                                <div className="px-2 py-1.5">
                                  <div className="truncate text-[11px] font-bold text-foreground">{v.label}</div>
                                  <div className="truncate text-[9.5px] text-muted-foreground">{v.subtitle}</div>
                                </div>
                              </button>
                              <button
                                type="button"
                                aria-label={starred ? `Remove ${v.label} from favorites` : `Save ${v.label} to favorites`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void toggleFavorite({
                                    id: favId,
                                    kind: "computer",
                                    label: v.label,
                                    subtitle: v.subtitle,
                                    payload: { variant: v.id },
                                  });
                                }}
                                className={`absolute right-1.5 top-1.5 rounded-md bg-black/65 p-1 backdrop-blur-xs transition cursor-pointer ${
                                  starred ? "text-amber-400" : "text-white/75 hover:text-amber-400"
                                }`}
                              >
                                <Star className={`h-3 w-3 ${starred ? "fill-amber-400" : ""}`} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(mediaFilter === "all" || mediaFilter === "scenes") && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/70 pb-1">
                        <span className="text-[11.5px] font-semibold text-foreground">Contribution Scenes</span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">2</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            ["city", "3D City", "Glowing voxel skyline"],
                            ["pond", "Koi Pond", "Commits as fish"],
                          ] as const
                        ).map(([kind, title, sub]) => {
                          const favId = `element:${kind}`;
                          const starred = isFavorited(favId);
                          return (
                            <div key={kind} className="group relative">
                              <button
                                draggable
                                onDragStart={(e) =>
                                  e.dataTransfer.setData("application/gitskin-item", JSON.stringify({ kind }))
                                }
                                onClick={() => placeNode(kind)}
                                className="flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary/60 cursor-grab active:cursor-grabbing"
                              >
                                <ElementMiniPreview
                                  kind={kind}
                                  className="aspect-[16/9] w-full rounded-none border-b border-border/70"
                                />
                                <div className="px-2 py-1.5">
                                  <div className="truncate text-[11px] font-bold text-foreground">{title}</div>
                                  <div className="truncate text-[9.5px] text-muted-foreground">{sub}</div>
                                </div>
                              </button>
                              <button
                                type="button"
                                aria-label={starred ? `Remove ${title} from favorites` : `Save ${title} to favorites`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void toggleFavorite({
                                    id: favId,
                                    kind: "element",
                                    label: title,
                                    subtitle: sub,
                                    payload: { elementKind: kind },
                                  });
                                }}
                                className={`absolute right-1.5 top-1.5 rounded-md bg-black/65 p-1 backdrop-blur-xs transition cursor-pointer ${
                                  starred ? "text-amber-400" : "text-white/75 hover:text-amber-400"
                                }`}
                              >
                                <Star className={`h-3 w-3 ${starred ? "fill-amber-400" : ""}`} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {(mediaFilter === "all" || mediaFilter === "games") && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/70 pb-1">
                        <span className="text-[11.5px] font-semibold text-foreground">Contribution Games</span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">{CONTRIBUTION_GAMES.length}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {CONTRIBUTION_GAMES.map((g) => {
                          const favId = `element:${g.id}`;
                          const starred = isFavorited(favId);
                          return (
                            <div key={g.id} className="group relative">
                              <button
                                draggable
                                onDragStart={(e) =>
                                  e.dataTransfer.setData(
                                    "application/gitskin-item",
                                    JSON.stringify({ kind: g.id }),
                                  )
                                }
                                onClick={() => selectContributionGame(g.id)}
                                className="flex w-full flex-col overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary/60 cursor-grab active:cursor-grabbing"
                              >
                                <ElementMiniPreview
                                  kind={g.id}
                                  className="aspect-[16/9] w-full rounded-none border-b border-border/70"
                                />
                                <div className="px-2 py-1.5">
                                  <div className="truncate text-[11px] font-bold text-foreground">{g.short}</div>
                                  <div className="truncate text-[9.5px] text-muted-foreground">{g.label}</div>
                                </div>
                              </button>
                              <button
                                type="button"
                                aria-label={starred ? `Remove ${g.label} from favorites` : `Save ${g.label} to favorites`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void toggleFavorite({
                                    id: favId,
                                    kind: "element",
                                    label: g.label,
                                    subtitle: g.short,
                                    payload: { elementKind: g.id },
                                  });
                                }}
                                className={`absolute right-1.5 top-1.5 rounded-md bg-black/65 p-1 backdrop-blur-xs transition cursor-pointer ${
                                  starred ? "text-amber-400" : "text-white/75 hover:text-amber-400"
                                }`}
                              >
                                <Star className={`h-3 w-3 ${starred ? "fill-amber-400" : ""}`} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {leftTab === "logos" && (
                <div className="space-y-3">
                  {/* Third-party custom logo import */}
                  <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-primary/55 bg-primary/[0.08] py-3 text-center text-xs font-semibold text-primary hover:bg-primary/15 transition">
                    <ImagePlus className="h-4 w-4" />
                    Import Custom Logo / GIF
                    <span className="text-[9.5px] font-normal text-muted-foreground">PNG, SVG, GIF, WebP, JPG, ICO, any image</span>
                    <input
                      type="file"
                      accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.svg,.ico,.avif,.bmp,.tif,.tiff"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void importCustomLogoFile(file);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>

                  {/* Display mode choice: Logo + Text, Logo Only, or Text Only */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold text-muted-foreground">Display mode</span>
                      {selectedNode?.type === "tech_badge" && selectedNode.displayMode !== logoDisplayModeChoice && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextW = computeLogoBadgeWidth(
                              selectedNode.label,
                              logoDisplayModeChoice,
                              selectedNode.fontSize,
                              selectedNode.iconSize,
                              selectedNode.gap,
                            );
                            updateNode({ displayMode: logoDisplayModeChoice, width: nextW } as Partial<SceneNode>);
                            showToast(`Updated "${selectedNode.label}" to ${logoDisplayModeChoice === "both" ? "Logo + Text" : logoDisplayModeChoice === "logo" ? "Logo Only" : "Text Only"}`);
                          }}
                          className="text-[9.5px] font-semibold text-primary hover:underline cursor-pointer"
                        >
                          Apply to selected
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-1 rounded-lg border border-border bg-muted p-0.5" role="group" aria-label="Logo display mode">
                      {(
                        [
                          ["both", "Logo + Text"],
                          ["logo", "Logo Only"],
                          ["text", "Text Only"],
                        ] as const
                      ).map(([dm, label]) => (
                        <button
                          key={dm}
                          type="button"
                          aria-pressed={logoDisplayModeChoice === dm}
                          onClick={() => setLogoDisplayModeChoice(dm)}
                          className={`rounded-md py-1 text-[10px] font-semibold transition cursor-pointer ${
                            logoDisplayModeChoice === dm
                              ? "bg-primary text-primary-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Style / Quality pills */}
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold text-muted-foreground">Logo quality &amp; style</div>
                    <div className="flex flex-wrap gap-1">
                      {LOGO_STYLES.map((st) => (
                        <button
                          key={st.id}
                          onClick={() => setLogoStyleChoice(st.id)}
                          className={`rounded-md border px-2 py-1 text-[10px] font-semibold cursor-pointer transition ${
                            logoStyleChoice === st.id
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground hover:border-primary/50"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Static / Animated mode */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
                      <span>Motion mode</span>
                      <div className="flex rounded-md border border-border bg-muted p-0.5">
                        <button
                          onClick={() => setLogoMotionChoice("static")}
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold cursor-pointer ${logoMotionChoice === "static" ? "bg-card text-foreground" : "text-muted-foreground"}`}
                        >
                          Static
                        </button>
                        <button
                          onClick={() => setLogoMotionChoice(logoMotionChoice === "static" ? "pulse" : logoMotionChoice)}
                          className={`rounded px-1.5 py-0.5 text-[9.5px] font-semibold cursor-pointer ${logoMotionChoice !== "static" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                        >
                          Animated
                        </button>
                      </div>
                    </div>
                    {logoMotionChoice !== "static" && (
                      <div className="flex flex-wrap gap-1">
                        {LOGO_MOTIONS.filter((m) => m.id !== "static").map((m) => (
                          <button
                            key={m.id}
                            onClick={() => setLogoMotionChoice(m.id)}
                            className={`rounded-md border px-2 py-0.5 text-[9.5px] font-semibold cursor-pointer ${
                              logoMotionChoice === m.id
                                ? "border-primary bg-primary/15 text-primary"
                                : "border-border bg-card text-muted-foreground"
                            }`}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Category chips */}
                  <div className="flex flex-wrap gap-1">
                    {(["All", ...TECH_LOGO_CATEGORIES] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setLogoCategory(cat)}
                        className={`rounded-full border px-2 py-0.5 text-[9.5px] font-medium cursor-pointer ${
                          logoCategory === cat
                            ? "border-foreground bg-foreground text-background"
                            : "border-border bg-card text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Real brand logo tiles */}
                  <div className={logoDisplayModeChoice === "logo" ? "grid grid-cols-3 gap-2" : "grid grid-cols-2 gap-2"}>
                    {filteredLogos.map((lg) => {
                      const prev = renderTechLogoSvg(lg, {
                        style: logoStyleChoice,
                        color: lg.defaultColor,
                        uid: `lib-${lg.id}-${logoStyleChoice}`,
                      });
                      const animClass =
                        logoMotionChoice === "shimmer"
                          ? "logo-anim-shimmer-wrap"
                          : logoMotionChoice === "scan"
                            ? "logo-anim-scan-wrap"
                            : "";
                      const innerAnimClass =
                        logoMotionChoice !== "static" && logoMotionChoice !== "shimmer" && logoMotionChoice !== "scan"
                          ? `logo-anim-${logoMotionChoice}`
                          : "";
                      const favId = `logo:${lg.id}`;
                      const starred = isFavorited(favId);
                      return (
                        <div key={lg.id} className="relative flex items-center gap-1 rounded-xl border border-border bg-card px-2 py-2 transition hover:border-primary/55">
                          <button
                            draggable
                            onDragStart={(e) =>
                              e.dataTransfer.setData(
                                "application/gitskin-item",
                                JSON.stringify({ kind: "tech", techId: lg.id })
                              )
                            }
                            onClick={() => placeNode("tech", lg.id)}
                            title={
                              logoDisplayModeChoice === "logo"
                                ? `Add ${lg.label} (logo only)`
                                : logoDisplayModeChoice === "text"
                                  ? `Add ${lg.label} (text only)`
                                  : `Add ${lg.label} (logo + text)`
                            }
                            className={`flex min-w-0 flex-1 items-center cursor-grab active:cursor-grabbing ${
                              logoDisplayModeChoice === "logo"
                                ? "justify-center"
                                : logoDisplayModeChoice === "text"
                                  ? "justify-center"
                                  : "gap-2 text-left"
                            }`}
                          >
                            {logoDisplayModeChoice !== "text" && (
                              <span
                                className={`flex shrink-0 items-center justify-center rounded-lg bg-[#0d1117] ${
                                  logoDisplayModeChoice === "logo" ? "h-8 w-8" : "h-7 w-7"
                                } ${animClass}`}
                                style={{ color: lg.brandColor }}
                              >
                                <svg
                                  width={logoDisplayModeChoice === "logo" ? 20 : 17}
                                  height={logoDisplayModeChoice === "logo" ? 20 : 17}
                                  viewBox="-3 -3 30 30"
                                  className={innerAnimClass}
                                  dangerouslySetInnerHTML={{
                                    __html: `${prev.defs ? `<defs>${prev.defs}</defs>` : ""}<g${prev.filterAttr}>${prev.markup}</g>`,
                                  }}
                                />
                              </span>
                            )}
                            {logoDisplayModeChoice !== "logo" && (
                              <span
                                className={`min-w-0 truncate font-medium text-foreground ${
                                  logoDisplayModeChoice === "text"
                                    ? "rounded-md bg-[#0d1117] px-2 py-1 text-[11px] font-bold text-[#e6edf3]"
                                    : "flex-1 text-[11px]"
                                }`}
                              >
                                {lg.label}
                              </span>
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={starred ? `Remove ${lg.label} from favorites` : `Save ${lg.label} to favorites`}
                            onClick={(e) => {
                              e.stopPropagation();
                              void toggleFavorite({
                                id: favId,
                                kind: "logo",
                                label: lg.label,
                                subtitle: lg.category,
                                payload: { techId: lg.id },
                              });
                            }}
                            className={`shrink-0 rounded p-0.5 cursor-pointer ${
                              logoDisplayModeChoice === "logo" ? "absolute right-0.5 top-0.5 bg-card/85" : ""
                            } ${starred ? "text-amber-400" : "text-muted-foreground/50 hover:text-amber-400"}`}
                          >
                            <Star className={`h-3 w-3 ${starred ? "fill-amber-400" : ""}`} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {leftTab === "links" && (
                <div className="space-y-4">
                  <form
                    onSubmit={handleAddLinkFromForm}
                    className="space-y-2.5 rounded-xl border border-primary/35 bg-primary/[0.06] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-foreground">Add Custom Link</span>
                      <span className="font-mono text-[9.5px] text-primary">SVG + README</span>
                    </div>
                    <select
                      aria-label="Link platform"
                      value={linkPlatformDraft}
                      onChange={(e) => {
                        const next = e.target.value as LinkPlatform;
                        setLinkPlatformDraft(next);
                        if (!linkLabelTouched) setLinkLabelDraft(getLinkPlatform(next).label);
                      }}
                      className="w-full rounded-lg border border-border bg-card px-2 py-1.5 text-xs text-foreground"
                    >
                      {LINK_PLATFORMS.map((pl) => (
                        <option key={pl.id} value={pl.id}>
                          {pl.label} ({pl.category})
                        </option>
                      ))}
                    </select>
                    <input
                      aria-label="Link URL"
                      value={linkUrlDraft}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLinkUrlDraft(val);
                        setLinkFormError("");
                        if (val.includes(".") || val.includes("@")) {
                          const detected = detectPlatformFromUrl(val);
                          if (detected !== "custom" && (linkPlatformDraft === "custom" || linkPlatformDraft === "portfolio")) {
                            setLinkPlatformDraft(detected);
                            if (!linkLabelTouched) setLinkLabelDraft(getLinkPlatform(detected).label);
                          }
                        }
                      }}
                      placeholder={getLinkPlatform(linkPlatformDraft).placeholder}
                      className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 font-mono text-[11px] text-foreground outline-hidden focus:border-primary"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        aria-label="Link label"
                        value={linkLabelDraft}
                        onChange={(e) => {
                          setLinkLabelTouched(true);
                          setLinkLabelDraft(e.target.value);
                        }}
                        placeholder={getLinkPlatform(linkPlatformDraft).label}
                        className="rounded-lg border border-border bg-card px-2 py-1.5 text-[11px] text-foreground outline-hidden focus:border-primary"
                      />
                      <input
                        aria-label="Link handle or subtitle"
                        value={linkSubtitleDraft}
                        onChange={(e) => setLinkSubtitleDraft(e.target.value)}
                        placeholder="@handle (optional)"
                        className="rounded-lg border border-border bg-card px-2 py-1.5 text-[11px] text-foreground outline-hidden focus:border-primary"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {LINK_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setLinkStyleDraft(st.id)}
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                            linkStyleDraft === st.id
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-foreground"
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                    {linkFormError && <p className="text-[10px] text-destructive">{linkFormError}</p>}
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-xs font-bold text-primary-foreground hover:opacity-90 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Link to Canvas
                    </button>
                    <p className="text-[9.5px] leading-snug text-muted-foreground">
                      Clickable inside exported SVGs and added as clickable badges in <code className="font-mono">README.md</code>.
                    </p>
                  </form>

                  {canvasLinkNodes.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-foreground">
                        <span>Your Links</span>
                        <span className="font-mono text-[10px] text-muted-foreground">{canvasLinkNodes.length}</span>
                      </div>
                      {canvasLinkNodes.map((ln) => {
                        const meta = getLinkPlatform(ln.platform);
                        const safe = sanitizeLinkUrl(ln.url);
                        const active = selectedId === ln.id;
                        return (
                          <div
                            key={ln.id}
                            className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-[11px] transition ${
                              active ? "border-primary bg-primary/15" : "border-border bg-card"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(ln.id);
                                setInspectorTab("design");
                                setInspectorOpen(true);
                              }}
                              className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0d1117]">
                                <svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  dangerouslySetInnerHTML={{
                                    __html: renderLinkIconMarkup(meta, ln.iconColor || meta.brandColor),
                                  }}
                                />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className={`block truncate font-semibold text-foreground ${!ln.visible ? "opacity-40 line-through" : ""}`}>{ln.label}</span>
                                <span className="block truncate font-mono text-[9.5px] text-muted-foreground">{formatLinkHost(ln.url) || "No URL"}</span>
                              </span>
                            </button>
                            {safe && (
                              <a
                                href={safe}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Open ${safe}`}
                                className="rounded p-1 text-muted-foreground hover:text-primary"
                              >
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setScene((p) => ({
                                  ...p,
                                  nodes: p.nodes.map((x) => (x.id === ln.id ? ({ ...x, visible: !x.visible } as SceneNode) : x)),
                                }))
                              }
                              title={ln.visible ? "Hide link" : "Show link"}
                              className="rounded p-1 text-muted-foreground hover:text-primary cursor-pointer"
                            >
                              {ln.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1">
                      {(["All", ...LINK_CATEGORIES] as const).map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setLinkCategory(cat)}
                          className={`rounded-full border px-2 py-0.5 text-[9.5px] font-medium cursor-pointer ${
                            linkCategory === cat
                              ? "border-foreground bg-foreground text-background"
                              : "border-border bg-card text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {filteredLinkPlatforms.map((pl) => {
                        const favId = `link:${pl.id}`;
                        const starred = isFavorited(favId);
                        return (
                          <div key={pl.id} className="flex items-center gap-1 rounded-xl border border-border bg-card px-2 py-2 transition hover:border-primary/55">
                            <button
                              draggable
                              onDragStart={(e) =>
                                e.dataTransfer.setData(
                                  "application/gitskin-item",
                                  JSON.stringify({ kind: "link", extra: pl.id }),
                                )
                              }
                              onClick={() =>
                                placeCustomLink({
                                  platform: pl.id,
                                  label: pl.label,
                                  url: pl.placeholder,
                                  linkStyle: linkStyleDraft,
                                })
                              }
                              className="flex min-w-0 flex-1 items-center gap-1.5 text-left cursor-grab active:cursor-grabbing"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0d1117]">
                                <svg
                                  width="13"
                                  height="13"
                                  viewBox="0 0 24 24"
                                  dangerouslySetInnerHTML={{
                                    __html: renderLinkIconMarkup(pl, pl.brandColor),
                                  }}
                                />
                              </span>
                              <span className="min-w-0 flex-1 truncate text-[10.5px] font-medium text-foreground">{pl.label}</span>
                            </button>
                            <button
                              type="button"
                              aria-label={starred ? `Remove ${pl.label} from favorites` : `Save ${pl.label} to favorites`}
                              onClick={(e) => {
                                e.stopPropagation();
                                void toggleFavorite({
                                  id: favId,
                                  kind: "link",
                                  label: pl.label,
                                  subtitle: pl.category,
                                  payload: { platform: pl.id },
                                });
                              }}
                              className={`shrink-0 rounded p-0.5 cursor-pointer ${starred ? "text-amber-400" : "text-muted-foreground/50 hover:text-amber-400"}`}
                            >
                              <Star className={`h-3 w-3 ${starred ? "fill-amber-400" : ""}`} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {leftTab === "saved" && (
                <div className="space-y-3">
                  {/* Create custom favorite folder */}
                  <form onSubmit={createFavFolder} className="space-y-2 rounded-xl border border-border bg-muted/40 p-2.5">
                    <div className="flex items-center justify-between text-[10.5px] font-semibold text-foreground">
                      <span className="flex items-center gap-1.5">
                        <Folder className="h-3.5 w-3.5 text-amber-400" />
                        Favorite Folders
                      </span>
                      <span className="font-mono text-[9.5px] text-muted-foreground">{favorites.items.length} saved</span>
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        aria-label="New favorite folder name"
                        value={newFolderName}
                        onChange={(e) => setNewFolderName(e.target.value)}
                        placeholder="New folder (e.g. Banner)"
                        className="min-w-0 flex-1 rounded-lg border border-border bg-card px-2 py-1 text-[11px] text-foreground outline-hidden focus:border-primary"
                      />
                      <button
                        type="submit"
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-[10.5px] font-bold text-primary-foreground cursor-pointer"
                      >
                        <FolderPlus className="h-3 w-3" />
                        Add
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span>Save stars to:</span>
                      <select
                        aria-label="Default favorite folder"
                        value={saveTargetFolder}
                        onChange={(e) => setSaveTargetFolder(e.target.value)}
                        className="min-w-0 flex-1 rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] text-foreground"
                      >
                        {favorites.folders.map((folder) => (
                          <option key={folder} value={folder}>{folder}</option>
                        ))}
                      </select>
                    </div>
                    {favError && <p className="text-[10px] text-destructive">{favError}</p>}
                  </form>

                  {/* Folder filter pills */}
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setActiveFavFolder("All")}
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                        activeFavFolder === "All"
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card text-muted-foreground"
                      }`}
                    >
                      All ({favorites.items.length})
                    </button>
                    {favorites.folders.map((folder) => {
                      const count = favorites.items.filter((i) => i.folder.toLowerCase() === folder.toLowerCase()).length;
                      const isCustom = folder.toLowerCase() !== DEFAULT_FAVORITE_FOLDER.toLowerCase();
                      return (
                        <div key={folder} className="inline-flex items-center">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveFavFolder(folder);
                              setSaveTargetFolder(folder);
                            }}
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                              activeFavFolder.toLowerCase() === folder.toLowerCase()
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-card text-foreground hover:border-primary/50"
                            }`}
                          >
                            {folder} ({count})
                          </button>
                          {isCustom && (
                            <button
                              type="button"
                              aria-label={`Delete folder ${folder}`}
                              onClick={() => void deleteFavFolder(folder)}
                              className="ml-0.5 rounded p-0.5 text-muted-foreground hover:text-destructive cursor-pointer"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick save currently selected canvas component */}
                  {selectedNode && (
                    <button
                      type="button"
                      onClick={() => showToastSaveSelected(selectedNode)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-amber-400/60 bg-amber-400/10 py-2 text-[11px] font-semibold text-amber-300 hover:bg-amber-400/20 cursor-pointer"
                    >
                      <Star className={`h-3.5 w-3.5 ${isFavorited(`node:${selectedNode.id}`) ? "fill-amber-400" : ""}`} />
                      {isFavorited(`node:${selectedNode.id}`)
                        ? `Remove "${selectedNode.name}"`
                        : `Save "${selectedNode.name}" to ${saveTargetFolder}`}
                    </button>
                  )}

                  {/* Saved favorite items list */}
                  {filteredFavorites.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-4 text-center text-[11px] text-muted-foreground">
                      <Star className="mx-auto mb-1.5 h-5 w-5 text-amber-400/60" />
                      Click the <b className="text-foreground">★</b> icon on any element, GIF, logo, link, template, or selected layer to save it here.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredFavorites.map((fav) => {
                        const gifAsset = fav.kind === "gif" ? ANIMATED_GIF_CATALOG.find((g) => g.id === fav.payload.gifId) : undefined;
                        const techLogo = fav.kind === "logo" && fav.payload.techId ? TECH_LOGOS.find((t) => t.id === fav.payload.techId) : undefined;
                        const linkMeta = fav.kind === "link" && fav.payload.platform ? getLinkPlatform(fav.payload.platform as LinkPlatform) : undefined;
                        const techPreview = techLogo
                          ? renderTechLogoSvg(techLogo, { style: "brand", color: techLogo.defaultColor, uid: `fav-${techLogo.id}` })
                          : null;
                        return (
                          <div
                            key={fav.id}
                            draggable
                            onDragStart={(e) =>
                              e.dataTransfer.setData(
                                "application/gitskin-item",
                                JSON.stringify({ kind: "favorite", favoriteId: fav.id }),
                              )
                            }
                            className="space-y-1.5 rounded-xl border border-border bg-card p-2 transition hover:border-primary/60"
                          >
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => placeFavoriteItem(fav)}
                                className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                                title={`Add ${fav.label} to canvas`}
                              >
                                {gifAsset ? (
                                  <img
                                    src={gifAsset.publicUrl}
                                    alt={fav.label}
                                    style={{ imageRendering: "pixelated" }}
                                    className="h-9 w-12 shrink-0 rounded-md bg-[#0d1117] object-contain"
                                  />
                                ) : techPreview ? (
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0d1117]">
                                    <svg
                                      width="16"
                                      height="16"
                                      viewBox="-3 -3 30 30"
                                      dangerouslySetInnerHTML={{
                                        __html: `${techPreview.defs ? `<defs>${techPreview.defs}</defs>` : ""}<g${techPreview.filterAttr}>${techPreview.markup}</g>`,
                                      }}
                                    />
                                  </span>
                                ) : linkMeta ? (
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0d1117]">
                                    <svg
                                      width="15"
                                      height="15"
                                      viewBox="0 0 24 24"
                                      dangerouslySetInnerHTML={{ __html: renderLinkIconMarkup(linkMeta, linkMeta.brandColor) }}
                                    />
                                  </span>
                                ) : fav.kind === "template" && fav.payload.templateKey ? (
                                  <img
                                    src={`/api/render?slug=${encodeURIComponent(fav.payload.templateKey)}&username=${encodeURIComponent(stats.username)}&block=scene`}
                                    alt={fav.label}
                                    loading="lazy"
                                    className="h-9 w-12 shrink-0 rounded-md border border-border/70 bg-[#081214] object-cover object-top"
                                  />
                                ) : fav.kind === "computer" && fav.payload.variant ? (
                                  <ElementMiniPreview
                                    kind="computer"
                                    variant={fav.payload.variant}
                                    className="h-9 w-12 shrink-0 border border-border/70"
                                  />
                                ) : fav.kind === "element" && fav.payload.elementKind ? (
                                  <ElementMiniPreview
                                    kind={fav.payload.elementKind}
                                    className="h-9 w-12 shrink-0 border border-border/70"
                                  />
                                ) : fav.kind === "node" && fav.payload.node ? (
                                  <LayerThumb node={fav.payload.node} avatarUrl={stats.avatarUrl} />
                                ) : (
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-amber-400">
                                    <Star className="h-4 w-4 fill-amber-400" />
                                  </span>
                                )}
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-[11px] font-semibold text-foreground">{fav.label}</span>
                                  <span className="block truncate text-[9.5px] text-muted-foreground">
                                    {fav.kind} {fav.subtitle ? `· ${fav.subtitle}` : ""}
                                  </span>
                                </span>
                              </button>
                              <button
                                type="button"
                                aria-label={`Remove ${fav.label} from favorites`}
                                onClick={() => void toggleFavorite(fav)}
                                className="rounded p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-1.5">
                              <select
                                aria-label={`Folder for ${fav.label}`}
                                value={fav.folder}
                                onChange={(e) => void moveFavoriteToFolder(fav.id, e.target.value)}
                                className="min-w-0 flex-1 rounded-md border border-border bg-muted/40 px-1.5 py-0.5 text-[10px] text-foreground"
                              >
                                {favorites.folders.map((folder) => (
                                  <option key={folder} value={folder}>{folder}</option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => placeFavoriteItem(fav)}
                                className="shrink-0 rounded-md bg-primary/15 px-2 py-0.5 text-[10px] font-bold text-primary hover:bg-primary/25 cursor-pointer"
                              >
                                + Use
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {leftTab === "templates" && (
                <div className="space-y-4 pt-2">
                  {(
                    [
                      {
                        label: "Real-World Inspired",
                        items: [
                          ["dieter-braun", "Braun Spec Sheet", "Dieter Rams aluminum · signal orange"],
                          ["graphite-readme", "Graphite Issue", "Linear / Vercel dark · hairline grid"],
                          ["morning-broadsheet", "Morning Edition", "Newsprint broadsheet · Playfair serif"],
                          ["yamanote-line", "Tokyo Rail Sign", "JR East wayfinding · station roundel"],
                          ["contact-sheet-35", "35mm Contact Sheet", "Kodak darkroom · film sprockets"],
                          ["github-paper", "README Classic", "GitHub Light · honest typography"],
                          ["blank", "Blank Canvas", "Empty canvas · build from scratch"],
                        ],
                      },
                      {
                        label: "Editorial & Print",
                        items: [
                          ["bauhaus-poster", "Bauhaus Poster", "Primary geometry · bold poster"],
                          ["swiss-portfolio", "Swiss Portfolio", "Asymmetric grid · selected work"],
                          ["editorial-zine", "Editorial Zine", "Broadsheet · serif · red stamps"],
                          ["botanical-journal", "Botanical Journal", "Sage paper · serif field notes"],
                          ["architect-blueprint", "Architect Blueprint", "Drafting grid · elevation study"],
                        ],
                      },
                      {
                        label: "Physical Artifacts",
                        items: [
                          ["boarding-pass", "Boarding Pass", "DEV → PROD ticket · barcode"],
                          ["passport-visa", "Travel Passport", "Navy cover · visa ink stamps"],
                          ["dev-receipt", "Dev Cafe Receipt", "Thermal paper · itemized KPIs"],
                          ["vintage-postcard", "Vintage Postcard", "Airmail stripes · stamp portrait"],
                          ["polaroid-deck", "Polaroid Deck", "Tilted photo · tape · notes"],
                          ["vintage-cassette", "Vintage Cassette", "Spinning reels · mixtape · EQ"],
                          ["vinyl-sleeve", "Vinyl Record LP", "Spinning disc · tracklist"],
                          ["security-badge", "ID Security Badge", "Ribbon pass · QR matrix"],
                          ["metro-pass", "Metro Transit Pass", "Rail card · animated lines"],
                        ],
                      },
                      {
                        label: "Themed & Classic",
                        items: [
                          ["industrial-synth", "Industrial Synth", "4 knobs · OLED · sequencer"],
                          ["manga-issue", "Comic Issue Cover", "ISSUE #027 · starburst badge"],
                          ["pixel-rpg-hud", "Pixel RPG HUD", "HP/MP/XP bars · quests"],
                          ["orbital-mission", "Orbital Mission", "Planetary orbits · telemetry"],
                          ["cyber-console", "Cyber Console", "Emerald terminal · City · Snake"],
                          ["aurora-studio", "Aurora Studio", "Indigo & cyan dark theme"],
                          ["pcb-hardware", "Solder Mask PCB", "Hardware & IoT gold accents"],
                        ],
                      },
                    ] as const
                  ).map((section) => (
                    <div key={section.label} className="space-y-2">
                      <div className="flex items-center justify-between border-b border-border/70 pb-1">
                        <h3 className="text-[11.5px] font-semibold text-foreground">
                          {section.label}
                        </h3>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 font-mono text-[9.5px] text-muted-foreground">
                          {section.items.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {section.items.map(([key, title, sub]) => (
                          <div key={key} className="relative group">
                            <button
                              aria-label={key === "blank" ? "Start a blank design" : undefined}
                              onClick={() => {
                                const preset = buildAtomicPreset(key);
                                commit(preset);
                                setSkinName(title);
                                setSelectedId(null);
                                setIsolatedNodeId(null);
                                setEditingTextId(null);
                                if (key === "blank") {
                                  setLeftTab("elements");
                                  setInspectorOpen(false);
                                  setSearchQuery("");
                                }
                                if (window.matchMedia("(max-width: 760px)").matches) setDrawerOpen(false);
                                showToast(key === "blank" ? "Blank design ready. Add your first element; Undo restores the previous canvas." : `Loaded "${title}"`, true);
                              }}
                              className="ed-template w-full overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary/55 cursor-pointer"
                            >
                              {key !== "blank" ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={`/api/render?slug=${encodeURIComponent(key)}&username=${encodeURIComponent(stats.username)}&block=scene`}
                                  alt={title}
                                  loading="lazy"
                                  className="aspect-[16/9] w-full border-b border-border bg-card object-cover object-top transition group-hover:scale-[1.02]"
                                />
                              ) : (
                                <div className="flex aspect-[16/9] w-full items-center justify-center border-b border-dashed border-border bg-card text-xs font-mono text-muted-foreground">
                                  + Blank Canvas
                                </div>
                              )}
                              <div className="p-2 pr-8">
                                <div className="text-xs font-bold text-foreground">{title}</div>
                                <div className="text-[10px] text-muted-foreground">{sub}</div>
                              </div>
                            </button>
                            {key !== "blank" && (
                              <button
                                type="button"
                                aria-label={isFavorited(`template:${key}`) ? `Remove ${title} from favorites` : `Save ${title} to favorites`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  void toggleFavorite({
                                    id: `template:${key}`,
                                    kind: "template",
                                    label: title,
                                    subtitle: sub,
                                    payload: { templateKey: key },
                                  });
                                }}
                                className={`absolute bottom-2 right-2 rounded-md p-1 transition cursor-pointer ${
                                  isFavorited(`template:${key}`)
                                    ? "text-amber-400"
                                    : "text-muted-foreground/60 hover:text-amber-400"
                                }`}
                              >
                                <Star className={`h-3.5 w-3.5 ${isFavorited(`template:${key}`) ? "fill-amber-400" : ""}`} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {leftTab === "layers" && (
                <div className="space-y-2.5 pt-1">
                  {/* Canvas overview summary */}
                  <div className="flex items-center justify-between rounded-xl border border-border bg-muted/45 px-2.5 py-2 text-[10px]">
                    <span className="font-semibold text-foreground">{layerStats.total} components</span>
                    <span className="font-mono text-muted-foreground">
                      {layerStats.visible} visible
                      {layerStats.hidden > 0 ? ` · ${layerStats.hidden} hidden` : ""}
                      {layerStats.locked > 0 ? ` · ${layerStats.locked} locked` : ""}
                    </span>
                  </div>

                  {/* Layer filter pills */}
                  <div className="flex flex-wrap gap-1" role="group" aria-label="Filter layers">
                    {(
                      [
                        ["all", "All", layerStats.total],
                        ["text", "Text", layerStats.byCat.text],
                        ["media", "Media", layerStats.byCat.media],
                        ["data", "Data", layerStats.byCat.data],
                        ["scenes", "Scenes", layerStats.byCat.scenes],
                        ["hidden", "Hidden", layerStats.hidden],
                      ] as const
                    )
                      .filter(([id, , count]) => id === "all" || count > 0 || layerFilter === id)
                      .map(([id, label, count]) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={layerFilter === id}
                          onClick={() => setLayerFilter(id)}
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition cursor-pointer ${
                            layerFilter === id
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                          }`}
                        >
                          {label} ({count})
                        </button>
                      ))}
                  </div>

                  {filteredLayerMeta.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border p-4 text-center text-[11px] text-muted-foreground">
                      {scene.nodes.length === 0
                        ? "No elements on the canvas yet."
                        : "No layers match this filter."}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {filteredLayerMeta.map(({ node: n, summary }) => {
                        const active = n.id === selectedId;
                        return (
                          <div
                            key={n.id}
                            onClick={() => {
                              setSelectedId(n.id);
                              setInspectorTab("design");
                            }}
                            onPointerEnter={() => setHoveredId(n.id)}
                            onPointerLeave={() => setHoveredId((prev) => (prev === n.id ? null : prev))}
                            className={`group flex flex-col gap-1.5 rounded-xl border p-2 text-[11px] cursor-pointer transition ${
                              active
                                ? "border-primary/70 bg-primary/12 text-foreground shadow-xs"
                                : "border-border bg-card text-foreground hover:border-primary/45 hover:bg-muted/60"
                            } ${!n.visible ? "opacity-60" : ""}`}
                          >
                            <div className="flex items-center gap-2">
                              <LayerThumb node={n} avatarUrl={stats.avatarUrl} />
                              <button
                                aria-label={`Select ${n.name}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedId(n.id);
                                  setInspectorTab("design");
                                }}
                                className="min-w-0 flex-1 text-left cursor-pointer"
                              >
                                <div className="flex items-center gap-1.5">
                                  <span className={`truncate text-[11.5px] font-bold ${!n.visible ? "line-through" : ""}`}>
                                    {n.name}
                                  </span>
                                  <span className="shrink-0 rounded-[3px] bg-muted px-1.5 py-0.5 text-[9.5px] font-medium text-muted-foreground">
                                    {summary.badge}
                                  </span>
                                </div>
                                <div className="mt-0.5 truncate text-[10px] text-muted-foreground">
                                  {summary.preview}
                                </div>
                              </button>
                            </div>
                            <div className="flex items-center justify-between border-t border-border/50 pt-1 text-[9.5px] text-muted-foreground">
                              <span className="font-mono">
                                {Math.round(n.width)}×{Math.round(n.height)}
                              </span>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  title="Bring forward"
                                  aria-label={`Move ${n.name} up`}
                                  onClick={(e) => { e.stopPropagation(); moveLayer(n.id, "up"); }}
                                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                                >
                                  <ArrowUp className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  title="Send backward"
                                  aria-label={`Move ${n.name} down`}
                                  onClick={(e) => { e.stopPropagation(); moveLayer(n.id, "down"); }}
                                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                                >
                                  <ArrowDown className="h-3 w-3" />
                                </button>
                                <button
                                  type="button"
                                  title={n.locked ? "Unlock layer" : "Lock layer"}
                                  aria-label={n.locked ? `Unlock ${n.name}` : `Lock ${n.name}`}
                                  onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, locked: !x.locked } as SceneNode : x) })); }}
                                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-primary cursor-pointer"
                                >
                                  {n.locked ? <Lock className="h-3 w-3 text-primary" /> : <Unlock className="h-3 w-3" />}
                                </button>
                                <button
                                  type="button"
                                  title={n.visible ? "Hide layer" : "Show layer"}
                                  aria-label={n.visible ? `Hide ${n.name}` : `Show ${n.name}`}
                                  onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, visible: !x.visible } as SceneNode : x) })); }}
                                  className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-primary cursor-pointer"
                                >
                                  {n.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                                </button>
                                <button
                                  type="button"
                                  title="Delete layer"
                                  aria-label={`Delete ${n.name}`}
                                  onClick={(e) => { e.stopPropagation(); deleteNode(n.id); }}
                                  className="rounded p-0.5 text-muted-foreground hover:bg-destructive/15 hover:text-destructive cursor-pointer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          )}
        </aside>

        {/* CENTER: CONTEXTUAL TOOLBAR + CANVAS + ZOOM BAR */}
        <div className="ed-center">
          {scene.nodes.length === 0 ? (
            <div className="ed-empty-tools">
              <div><strong>Your canvas. Your rules.</strong><span>Add text, shapes, photos, or logos to begin.</span></div>
              <button className="ed-chip ed-chip-ink" onClick={() => { setLeftTab("elements"); setDrawerOpen(true); setInspectorOpen(false); }}>Add elements</button>
            </div>
          ) : <ContextualToolbar
            node={selectedNode}
            canvasWidth={scene.canvas.width}
            onUpdateNode={updateNode}
            onDuplicate={() => selectedId && duplicateNode(selectedId)}
            onDelete={() => selectedId && deleteNode(selectedId)}
            onOpenAnimate={() => {
              setInspectorTab("animate");
              setInspectorOpen(true);
            }}
            onCenterH={() =>
              selectedNode &&
              updateNode({ x: Math.round((scene.canvas.width - selectedNode.width) / 2) })
            }
            isFavorited={selectedNode ? isFavorited(`node:${selectedNode.id}`) : false}
            onToggleFavorite={() => selectedNode && showToastSaveSelected(selectedNode)}
          />}

          <main
            ref={mainRef}
            className="ed-stage"
            data-pan-mode={panMode}
            onPointerDown={(e) => {
              if ((e.button === 1 || spaceDownRef.current) && mainRef.current) {
                e.preventDefault();
                panRef.current = {
                  pointerId: e.pointerId,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origScrollLeft: mainRef.current.scrollLeft,
                  origScrollTop: mainRef.current.scrollTop,
                };
                document.body.dataset["studioDrag"] = "pan";
                setPanMode("panning");
              }
            }}
            onClick={() => {
              if (spaceDownRef.current) return;
              setSelectedId(null);
              setEditingTextId(null);
            }}
            onDragOver={handleCanvasDragOver}
            onDragLeave={handleCanvasDragLeave}
            onDrop={handleCanvasDrop}
          >
            <div className="mx-auto flex justify-center pb-16">
              <div
                style={{
                  width: Math.round(scene.canvas.width * zoom),
                  height: Math.round(scene.canvas.height * zoom),
                }}
                className="relative shrink-0"
              >
                <div
                  ref={canvasRef}
                  style={{
                    width: scene.canvas.width,
                    height: scene.canvas.height,
                    transform: `scale(${zoom})`,
                    transformOrigin: "top left",
                  }}
                  className={`relative shadow-lift ${dropGhost ? "ring-2 ring-primary" : ""}`}
                >
                  {/* Live Compiled SVG rendered inline so all 25 Google Fonts load immediately */}
                  <div
                    data-gitskin-stage="canvas"
                    aria-label="Live Design Canvas"
                    className="pointer-events-none block h-full w-full select-none [&>svg]:block [&>svg]:h-full [&>svg]:w-full"
                    dangerouslySetInnerHTML={{ __html: inlinePreviewSvg }}
                  />

                  {/* Imperative 120fps Snap Guides (updated directly in rAF — zero React re-renders) */}
                  <div
                    ref={guideXRef}
                    style={{ display: "none", top: 0, bottom: 0, width: Math.max(1, invZoom) }}
                    className="pointer-events-none absolute z-40 bg-primary"
                  />
                  <div
                    ref={guideYRef}
                    style={{ display: "none", left: 0, right: 0, height: Math.max(1, invZoom) }}
                    className="pointer-events-none absolute z-40 bg-primary"
                  />

                  {/* Live Move / Resize Readout HUD */}
                  <div
                    ref={liveHudRef}
                    style={{ display: "none", transformOrigin: "top left" }}
                    className="pointer-events-none absolute z-[80] whitespace-nowrap rounded-[3px] bg-ink px-1.5 py-0.5 font-mono text-[10px] font-medium text-ink-foreground shadow-sm"
                  />

                  {/* Exact Drop Target Crosshair while dragging from Sidebar */}
                  {dropGhost && (
                    <div
                      style={{
                        left: dropGhost.x,
                        top: dropGhost.y,
                        transform: `translate(-50%, -50%) scale(${invZoom})`,
                      }}
                      className="pointer-events-none absolute z-[75] flex flex-col items-center gap-1"
                    >
                      <span className="h-5 w-5 rounded-full border-2 border-primary bg-primary/15" />
                      <span className="rounded-[3px] bg-primary px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-primary-foreground whitespace-nowrap">
                        Drop {dropGhost.x}, {dropGhost.y}
                      </span>
                    </div>
                  )}

                  {/* Interactive Element Hit-Boxes + Double-Click Inline Edit */}
                  {scene.nodes.map((node, idx) => {
                    if (!node.visible) return null;
                    const active = node.id === selectedId;
                    const hovered = hoveredId === node.id;
                    const isInlineEditing = editingTextId === node.id && node.type === "text";
                    const summary = active || hovered ? describeNodeSummary(node) : null;

                    return (
                      <div
                        key={node.id}
                        ref={(el) => {
                          if (el) hitboxMapRef.current.set(node.id, el);
                          else hitboxMapRef.current.delete(node.id);
                        }}
                        style={{
                          left: node.x,
                          top: node.y,
                          width: node.width,
                          height: node.height,
                          zIndex: active
                            ? 60
                            : hovered
                              ? 58
                              : node.type === "shape"
                                ? idx + 2
                                : idx + 25,
                        }}
                        onPointerEnter={() => setHoveredId(node.id)}
                        onPointerLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (spaceDownRef.current) return;
                          setSelectedId(node.id);
                          setIsolatedNodeId(null);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          if (spaceDownRef.current) return;
                          setSelectedId(node.id);
                          setIsolatedNodeId(node.id);
                          if (node.type === "text" && !node.locked) {
                            setEditingTextId(node.id);
                          }
                        }}
                        onPointerDown={(e) => {
                          if (e.button === 1 || spaceDownRef.current) return;
                          e.stopPropagation();
                          if (isInlineEditing) return;
                          setSelectedId(node.id);
                          if (node.locked) return;
                          const grp = node.groupId && isolatedNodeId !== node.id ? node.groupId : null;
                          const groupNodes = grp
                            ? scene.nodes.filter((n) => n.groupId === grp && !n.locked)
                            : [node];
                          const origPositions: Record<string, { x: number; y: number }> = {};
                          const origNodes: Record<string, { x: number; y: number; width: number; height: number; rotation: number }> = {};
                          const svgNodes: Record<string, SVGGElement> = {};
                          const baseTransforms: Record<string, string> = {};
                          const hitboxNodes: Record<string, HTMLDivElement> = {};
                          for (const gn of groupNodes) {
                            origPositions[gn.id] = { x: gn.x, y: gn.y };
                            origNodes[gn.id] = {
                              x: gn.x,
                              y: gn.y,
                              width: gn.width,
                              height: gn.height,
                              rotation: gn.rotation,
                            };
                            const sg = canvasRef.current?.querySelector(`[data-gitskin-node="${CSS.escape(gn.id)}"]`) as SVGGElement | null;
                            if (sg) {
                              svgNodes[gn.id] = sg;
                              baseTransforms[gn.id] = sg.getAttribute("transform") ?? "";
                            }
                            const hb = hitboxMapRef.current.get(gn.id);
                            if (hb) hitboxNodes[gn.id] = hb;
                          }
                          e.currentTarget.setPointerCapture?.(e.pointerId);
                          interactionRef.current = {
                            kind: "move",
                            id: node.id,
                            moveIds: groupNodes.map((gn) => gn.id),
                            origPositions,
                            origNodes,
                            svgNodes,
                            baseTransforms,
                            hitboxNodes,
                            startClientX: e.clientX,
                            startClientY: e.clientY,
                            latestClientX: e.clientX,
                            latestClientY: e.clientY,
                            origScrollLeft: mainRef.current?.scrollLeft ?? 0,
                            origScrollTop: mainRef.current?.scrollTop ?? 0,
                            shiftKey: e.shiftKey,
                            altKey: e.altKey,
                            origX: node.x,
                            origY: node.y,
                            origW: node.width,
                            origH: node.height,
                            curX: node.x,
                            curY: node.y,
                            curW: node.width,
                            curH: node.height,
                            activated: false,
                            rafId: null,
                            snapshot: scene,
                          };
                        }}
                        className={`ed-hitbox absolute select-none ${
                          node.locked ? "cursor-not-allowed" : isInlineEditing ? "cursor-text" : "cursor-move"
                        } ${
                          active
                            ? "ring-2 ring-primary"
                            : hovered
                              ? "ring-1 ring-primary/70"
                              : "hover:ring-1 hover:ring-primary/55"
                        }`}
                      >
                        {summary && !isInlineEditing && (
                          <div
                            style={{
                              top: node.y < 26 * invZoom ? 4 * invZoom : -22 * invZoom,
                              left: 0,
                              maxWidth: Math.max(150, Math.min(280, node.width + 60)),
                              transform: `scale(${invZoom})`,
                              transformOrigin: "top left",
                            }}
                            className={`pointer-events-none absolute z-50 flex items-center gap-1 whitespace-nowrap rounded-[3px] px-1.5 py-0.5 text-[10px] leading-none shadow-sm ${
                              active
                                ? "bg-primary text-primary-foreground"
                                : "border border-border bg-ink text-ink-foreground"
                            }`}
                          >
                            <span className="font-semibold">{summary.badge}</span>
                            <span className="opacity-55">/</span>
                            <span className="truncate">{summary.preview}</span>
                          </div>
                        )}
                        {isInlineEditing && node.type === "text" ? (
                          <textarea
                            autoFocus
                            value={node.text}
                            onChange={(e) => updateNode({ text: e.target.value } as Partial<SceneNode>)}
                            onBlur={() => setEditingTextId(null)}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") setEditingTextId(null);
                            }}
                            style={{
                              fontSize: node.fontSize,
                              fontWeight: node.fontWeight,
                              textAlign: node.align,
                              fontFamily: node.fontFamily,
                            }}
                            className="h-full w-full resize-none rounded bg-card/90 px-1 text-foreground outline-hidden ring-2 ring-primary"
                          />
                        ) : null}

                        {active && !node.locked && !isInlineEditing && (
                          handles.map((hnd) => (
                            <div
                              key={hnd}
                              style={handlePos(hnd)}
                              onPointerDown={(e) => {
                                if (e.button === 1 || spaceDownRef.current) return;
                                e.stopPropagation();
                                e.currentTarget.setPointerCapture?.(e.pointerId);
                                document.body.dataset["studioDrag"] = "resize";
                                const sg = canvasRef.current?.querySelector(`[data-gitskin-node="${CSS.escape(node.id)}"]`) as SVGGElement | null;
                                const hb = hitboxMapRef.current.get(node.id);
                                interactionRef.current = {
                                  kind: "resize",
                                  handle: hnd,
                                  id: node.id,
                                  moveIds: [node.id],
                                  origPositions: { [node.id]: { x: node.x, y: node.y } },
                                  origNodes: {
                                    [node.id]: {
                                      x: node.x,
                                      y: node.y,
                                      width: node.width,
                                      height: node.height,
                                      rotation: node.rotation,
                                    },
                                  },
                                  svgNodes: sg ? { [node.id]: sg } : {},
                                  baseTransforms: sg ? { [node.id]: sg.getAttribute("transform") ?? "" } : {},
                                  hitboxNodes: hb ? { [node.id]: hb } : {},
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  latestClientX: e.clientX,
                                  latestClientY: e.clientY,
                                  origScrollLeft: mainRef.current?.scrollLeft ?? 0,
                                  origScrollTop: mainRef.current?.scrollTop ?? 0,
                                  shiftKey: e.shiftKey,
                                  altKey: e.altKey,
                                  origX: node.x,
                                  origY: node.y,
                                  origW: node.width,
                                  origH: node.height,
                                  curX: node.x,
                                  curY: node.y,
                                  curW: node.width,
                                  curH: node.height,
                                  activated: true,
                                  rafId: null,
                                  snapshot: scene,
                                };
                              }}
                              className="ed-handle absolute h-2.5 w-2.5 rounded-[2px] border-[1.5px] border-card bg-primary shadow-sm"
                            />
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </main>

          <div className="ed-dock">
            <div className="ed-dock-group">
              <select aria-label="Select template element" value={selectedId ?? ""} onChange={(event) => { setSelectedId(event.target.value || null); setEditingTextId(null); }}>
                <option value="">Select an element…</option>
                {scene.nodes.map((node) => <option key={node.id} value={node.id}>{node.name}{!node.visible ? " (hidden)" : ""}{node.locked ? " (locked)" : ""}</option>)}
              </select>
              <button onClick={() => { setInspectorTab(selectedId ? "position" : "design"); setInspectorOpen(true); }} className="ed-chip ed-chip-ink">Edit</button>
            </div>
            <span className="ed-sep" />
            <div className="ed-dock-group">
              <button aria-label="Zoom out" title="Zoom out (Ctrl+-)" onClick={() => applyZoom(zoomRef.current / 1.15)} className="ed-icon"><Minus className="h-3.5 w-3.5" /></button>
              <button type="button" title="Reset zoom to 100% (Ctrl+1)" onClick={() => applyZoom(1)} className="w-11 rounded-[4px] py-0.5 text-center font-mono text-foreground hover:bg-muted cursor-pointer">{Math.round(zoom * 100)}%</button>
              <button aria-label="Zoom in" title="Zoom in (Ctrl++)" onClick={() => applyZoom(zoomRef.current * 1.15)} className="ed-icon"><Plus className="h-3.5 w-3.5" /></button>
              <button onClick={fitZoom} title="Fit canvas (Ctrl+0)" className="ed-chip"><Maximize2 className="h-3 w-3" /> Fit</button>
              <button
                type="button"
                aria-pressed={snapEnabled}
                onClick={() => setSnapEnabled((s) => !s)}
                title={snapEnabled ? "Snap guides ON (click for free glide)" : "Free glide ON (click to enable snap)"}
                className="ed-chip"
              >
                <Magnet className="h-3 w-3" /> {snapEnabled ? "Snap" : "Free"}
              </button>
            </div>
            <span className="hidden whitespace-nowrap pr-1 text-[11px] text-muted-foreground min-[1400px]:inline">Hold Space to pan · Shift locks axis/ratio · Alt skips snap / centers scale</span>
          </div>
        </div>

        {/* RIGHT: UNIFIED OBJECT PROPERTIES INSPECTOR */}
        <div className={`ed-right ed-panel ${inspectorOpen ? "is-open" : ""}`}>
          <div className="ed-settings-heading"><span>Object properties</span><button className="ed-icon" aria-label="Close object properties" onClick={() => setInspectorOpen(false)}><X size={16} /></button></div>
          <ProInspector
            node={selectedNode}
            canvas={scene.canvas}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            onUpdateNode={updateNode}
            onUpdateCanvas={updateCanvas}
            onDeleteNode={() => selectedId && deleteNode(selectedId)}
            onOpenCanvasSettings={() => setCanvasSettingsOpen(true)}
          />
        </div>
      </div>

      {/* Canvas & Theme Quick Modal */}
      {canvasSettingsOpen && (
        <div className="overlay" onClick={() => setCanvasSettingsOpen(false)}>
          <div
            className="sheet max-h-[88vh] w-full max-w-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-5 py-3">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Palette className="h-4 w-4 text-primary" />
                Canvas &amp; Theme
              </div>
              <button
                type="button"
                aria-label="Close canvas settings"
                onClick={() => setCanvasSettingsOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-5 p-5">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-foreground">One-click Color Theme</div>
                <div className="grid grid-cols-3 gap-2">
                  {SIMPLE_THEMES.map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => applySimpleTheme(th)}
                      className="flex items-center gap-2 rounded-xl border border-border bg-card p-2 text-left text-[11px] font-semibold text-foreground transition hover:border-primary/60 cursor-pointer"
                    >
                      <span
                        className="h-5 w-5 shrink-0 rounded-full border border-border"
                        style={{ background: `linear-gradient(135deg, ${th.bg1}, ${th.accent})` }}
                      />
                      <span className="truncate">{th.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-foreground">Template Font Pairing</div>
                <FontPicker
                  compact
                  onSelectFont={(font) => {
                    applySimpleFont(font);
                  }}
                />
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-foreground">Canvas Size</div>
                <div className="grid grid-cols-2 gap-2">
                  {(["width", "height"] as const).map((dimension) => (
                    <label key={dimension} className="text-xs capitalize text-muted-foreground">
                      {dimension}
                      <input
                        aria-label={`Canvas ${dimension}`}
                        type="number"
                        min={100}
                        max={4000}
                        value={scene.canvas[dimension]}
                        onChange={(event) => {
                          const value = Number(event.target.value);
                          if (validCanvasDimension(value)) updateCanvas({ [dimension]: Math.round(value) });
                        }}
                        className="mt-1 w-full rounded-md border border-border bg-card p-2 text-foreground"
                      />
                    </label>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {CANVAS_SIZES.map((cs) => (
                    <button
                      key={cs.label}
                      type="button"
                      onClick={() => updateCanvas({ width: cs.w, height: cs.h })}
                      className={`rounded-xl border px-2 py-2 text-center transition cursor-pointer ${
                        scene.canvas.height === cs.h && scene.canvas.width === cs.w
                          ? "border-primary/50 bg-primary/15 text-primary"
                          : "border-border bg-card text-foreground hover:border-primary/40"
                      }`}
                    >
                      <div className="text-[11px] font-semibold leading-tight">{cs.label}</div>
                      <div className="mt-0.5 font-mono text-[9px] text-muted-foreground">{cs.w}×{cs.h}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-foreground">Background Style</div>
                <GradientPicker
                  fill={scene.canvas.background}
                  allowNone={false}
                  onChange={(background) => updateCanvas({ background })}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[11px] font-semibold text-foreground">
                  <span>Global Animation Speed</span>
                  <span className="font-mono text-primary">{scene.canvas.globalAnimationSpeed.toFixed(2)}×</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={3}
                  step={0.05}
                  value={scene.canvas.globalAnimationSpeed}
                  onChange={(e) => updateCanvas({ globalAnimationSpeed: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground cursor-pointer">
                  <span>Micro-Grid</span>
                  <input
                    type="checkbox"
                    checked={scene.canvas.showGrid}
                    onChange={(e) => updateCanvas({ showGrid: e.target.checked })}
                    className="h-4 w-4 accent-primary"
                  />
                </label>
                <label className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground cursor-pointer">
                  <span>Scanlines</span>
                  <input
                    type="checkbox"
                    checked={scene.canvas.showScanlines}
                    onChange={(e) => updateCanvas({ showScanlines: e.target.checked })}
                    className="h-4 w-4 accent-primary"
                  />
                </label>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Corner Radius</span>
                  <span className="font-mono text-foreground">{scene.canvas.borderRadius}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={36}
                  value={scene.canvas.borderRadius}
                  onChange={(e) => updateCanvas({ borderRadius: Number(e.target.value) })}
                  className="w-full accent-primary"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Live GitHub Profile Mockup Preview Modal */}
      {ghPreviewOpen && (
        <div className="overlay">
          <div className="sheet max-h-[92vh] w-full max-w-5xl overflow-y-auto">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-5 py-3">
              <div className="font-mono text-xs text-foreground">
                github.com / <b>{stats.username}</b> — Live Profile Preview
              </div>
              <button onClick={() => setGhPreviewOpen(false)} aria-label="Close preview" className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid gap-6 p-6 md:grid-cols-[240px_1fr]">
              <div className="space-y-3">
                {stats.avatarDataUri ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={stats.avatarDataUri} alt={stats.displayName} className="h-52 w-52 rounded-full border border-border object-cover" />
                ) : (
                  <div className="flex h-52 w-52 items-center justify-center rounded-full border border-border bg-card text-4xl font-bold text-muted-foreground">
                    {stats.displayName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="text-xl font-bold text-foreground">{stats.displayName}</div>
                  <div className="text-sm text-muted-foreground">{stats.username}</div>
                </div>
                <p className="text-xs text-foreground">{stats.bio}</p>
                <div className="text-xs text-muted-foreground">
                  <b className="text-foreground">{stats.followers}</b> followers · <b className="text-foreground">{stats.following}</b> following
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="mb-3 font-mono text-[11px] text-muted-foreground">
                  {stats.username} / README.md
                </div>
                <div
                  data-gitskin-stage="github-preview"
                  aria-label="GitHub README preview"
                  className="h-auto w-full overflow-hidden rounded-lg [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
                  dangerouslySetInnerHTML={{ __html: inlinePreviewSvg }}
                />
                {canvasLinkNodes.some((l) => l.visible && sanitizeLinkUrl(l.url)) && (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    {canvasLinkNodes
                      .filter((l) => l.visible)
                      .map((ln) => {
                        const safe = sanitizeLinkUrl(ln.url);
                        if (!safe) return null;
                        const meta = getLinkPlatform(ln.platform);
                        return (
                          <a
                            key={ln.id}
                            href={safe}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-bold text-white transition hover:opacity-90"
                            style={{ background: ln.iconColor || meta.brandColor }}
                          >
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              dangerouslySetInnerHTML={{ __html: renderLinkIconMarkup(meta, "#ffffff") }}
                            />
                            {ln.label}
                          </a>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification with 1-Click Undo */}
      {toast && (
        <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-ink px-4 py-2 text-xs font-medium text-ink-foreground shadow-lift">
          <span>{toast.msg}</span>
          {toast.canUndo && (
            <button onClick={undo} className="font-bold text-primary underline cursor-pointer">
              Undo
            </button>
          )}
        </div>
      )}

      {/* Export Code Modal */}
      <ReadmeExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        skinName={skinName}
        readmeCode={readmeCode}
        staticReadmeCode={staticReadmeCode}
        svgFileName={svgFileName}
        isLocalOrigin={isLocalOrigin}
        syncStatus={exportSyncStatus}
        svgCode={compiledSvg}
        jsonCode={JSON.stringify(scene, null, 2)}
      />

      {/* Publish Modal */}
      {publishOpen && (
        <div className="overlay">
          <div className="sheet w-full max-w-lg p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="display text-3xl text-foreground">Publish to the marketplace</h3>
                <p className="text-xs text-muted-foreground">List this design for developers to preview, export, or buy.</p>
              </div>
              <button onClick={() => setPublishOpen(false)} aria-label="Close" className="text-muted-foreground hover:text-foreground cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {publishedSlug ? (
              <div className="mt-5 rounded-xl border border-primary/35 bg-primary/10 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
                <h4 className="mt-2 font-bold text-foreground">Published Live!</h4>
                <p className="mt-1 text-xs text-foreground">Live at <code>/skins/{publishedSlug}</code></p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link href={`/skins/${encodeURIComponent(publishedSlug)}`} className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground">View Listing</Link>
                  <Link href="/" className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-foreground">Marketplace</Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <input value={skinName} onChange={(e) => setSkinName(e.target.value)} placeholder="Skin name" className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm text-foreground" />
                <textarea rows={2} value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Short tagline" className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground" />
                <div className="grid grid-cols-2 gap-3">
                  <select value={category} onChange={(e) => setCategory(e.target.value as SkinRecord["category"])} className="rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground">
                    <option value="Terminal">Terminal</option><option value="Studio">Studio</option><option value="Hardware">Hardware</option><option value="Minimal">Minimal</option><option value="Custom">Custom</option>
                  </select>
                  <input type="number" min="0" step="0.50" value={priceDollars} onChange={(e) => setPriceDollars(e.target.value)} className="rounded-xl border border-border bg-card px-3 py-2 font-mono text-xs text-foreground" placeholder="Price USD" />
                </div>
                <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-primary" /> Feature on Marketplace
                </label>
                {publishError && <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">{publishError}</p>}
                <div className="flex gap-2 pt-2">
                  <button disabled={publishing} onClick={() => publish("draft")} className="flex-1 rounded-xl border border-border bg-muted py-2.5 text-xs font-semibold text-foreground cursor-pointer">Save Draft</button>
                  <button disabled={publishing} onClick={() => publish("published")} className="flex-1 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground cursor-pointer">{publishing ? "Publishing…" : "Publish Live"}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
