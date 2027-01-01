export type NodeType =
  | "text"
  | "typing_text"
  | "image"
  | "shape"
  | "tech_badge"
  | "stat_card"
  | "lang_bar"
  | "repo_card"
  | "divider"
  | "city"
  | "snake"
  | "computer"
  | "pond"
  | "link";

export type LinkStyle = "pill" | "card" | "minimal" | "icon_only" | "neon";

export type LinkPlatform =
  | "portfolio"
  | "linkedin"
  | "instagram"
  | "x"
  | "youtube"
  | "github"
  | "gitlab"
  | "discord"
  | "telegram"
  | "whatsapp"
  | "email"
  | "medium"
  | "devto"
  | "hashnode"
  | "dribbble"
  | "behance"
  | "figma"
  | "codepen"
  | "stackoverflow"
  | "leetcode"
  | "hackerrank"
  | "kaggle"
  | "huggingface"
  | "npm"
  | "bluesky"
  | "threads"
  | "mastodon"
  | "reddit"
  | "twitch"
  | "spotify"
  | "tiktok"
  | "facebook"
  | "pinterest"
  | "snapchat"
  | "linktree"
  | "notion"
  | "substack"
  | "resume"
  | "blog"
  | "custom";

export type ContributionGame =
  | "snake"
  | "fighter_jet"
  | "space_invaders"
  | "breakout"
  | "pacman"
  | "pong";

export type ComputerVariant =
  | "terminal_desktop"
  | "macbook_dev"
  | "cyber_rig"
  | "retro_crt"
  | "server_rack";

export type ComputerLanguage = "typescript" | "python" | "rust" | "matrix" | "shell";

export type LogoStyle =
  | "brand"
  | "glossy"
  | "neon"
  | "cyber"
  | "duotone"
  | "metallic"
  | "glass"
  | "pixel"
  | "holo"
  | "badge3d"
  | "mono"
  | "outline";

export type LogoMotion =
  | "static"
  | "pulse"
  | "float"
  | "spin"
  | "shimmer"
  | "glow"
  | "bounce"
  | "glitch"
  | "scan"
  | "swing";

export type AnimationPreset =
  | "none"
  | "pulse"
  | "float"
  | "glow"
  | "blink"
  | "fade_in"
  | "slide_up"
  | "bounce"
  | "spin"
  | "wave";

export type AnimationEasing = "ease" | "linear" | "ease-in-out" | "ease-out" | "steps(2, start)";

export interface AnimationSpec {
  preset: AnimationPreset;
  duration: number; // seconds, e.g. 0.4 .. 12
  delay: number; // seconds, e.g. 0 .. 5
  easing: AnimationEasing;
  alternate: boolean;
}

export interface GradientSpec {
  type: "linear" | "radial";
  angle: number; // degrees for linear (0..360)
  stops: { color: string; offset: number }[]; // 0..100
}

export interface FillSpec {
  kind: "solid" | "gradient" | "none";
  color: string;
  gradient: GradientSpec;
}

export interface BaseNode {
  id: string;
  type: NodeType;
  name: string;
  groupId?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number; // degrees
  opacity: number; // 0..1
  visible: boolean;
  locked: boolean;
  borderRadius: number;
  borderColor: string;
  borderWidth: number;
  borderDashed: boolean;
  shadowGlow: number; // 0..100
  glowColor: string;
  fill: FillSpec;
  animation: AnimationSpec;
}

export interface TextNode extends BaseNode {
  type: "text";
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  letterSpacing: number;
  lineHeight: number;
  textColor: string;
  textGradient?: GradientSpec | null;
  align: "left" | "center" | "right";
  paddingX: number;
}

export interface TypingTextNode extends BaseNode {
  type: "typing_text";
  prefix: string;
  roles: string[];
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  textColor: string;
  cursorColor: string;
  cycleSeconds: number;
}

export interface ImageNode extends BaseNode {
  type: "image";
  sourceMode: "github_avatar" | "custom_data" | "url_placeholder";
  customDataUri: string | null;
  objectFit: "cover" | "contain";
  altText: string;
  showReticles: boolean;
}

export interface ShapeNode extends BaseNode {
  type: "shape";
  shapeKind: "rect" | "circle" | "pill" | "line";
}

export interface TechBadgeNode extends BaseNode {
  type: "tech_badge";
  techId: string;
  label: string;
  displayMode: "both" | "logo" | "text";
  logoStyle?: LogoStyle;
  logoMotion?: LogoMotion;
  customIconDataUri?: string | null;
  iconColor: string;
  iconSize: number;
  fontFamily: string;
  fontSize: number;
  textColor: string;
  gap: number;
}

export type DividerVariant =
  | "pcb"
  | "straight"
  | "dashed"
  | "bus_4"
  | "zigzag_pulse"
  | "double_rail"
  | "circuit_nodes"
  | "waveform"
  | "fiber_optic"
  | "hex_link";

export type RepoCardVariant =
  | "classic"
  | "terminal"
  | "blueprint"
  | "minimal"
  | "spotlight"
  | "split_stats";

export type LangBarVariant =
  | "bar"
  | "donut"
  | "bars_list"
  | "pills"
  | "vertical_cols"
  | "radar";

export type StatCardVariant =
  | "classic"
  | "gauge"
  | "sparkline"
  | "hud"
  | "pill_badge"
  | "gradient_banner"
  | "terminal_kv";

export interface StatCardNode extends BaseNode {
  type: "stat_card";
  variant?: StatCardVariant;
  metric: "contributions" | "public_repos" | "own_repos" | "best_streak" | "current_streak" | "stars" | "forks" | "followers" | "active_days";
  label: string;
  sublabel: string;
  accentColor: string;
  valueColor: string;
  labelColor: string;
  fontFamily: string;
  valueSize: number;
}

export interface LangBarNode extends BaseNode {
  type: "lang_bar";
  variant?: LangBarVariant;
  title: string;
  barHeight: number;
  showLegend: boolean;
  labelColor: string;
  fontFamily: string;
}

export interface RepoCardNode extends BaseNode {
  type: "repo_card";
  variant?: RepoCardVariant;
  repoIndex: number; // 0..3
  accentColor: string;
  titleColor: string;
  descColor: string;
  metaColor: string;
  showSprite: boolean;
  fontFamily: string;
}

export interface DividerNode extends BaseNode {
  type: "divider";
  strokeColor: string;
  secondaryColor: string;
  strokeWidth: number;
  packetSpeed: number; // seconds
  showPackets: boolean;
  variant: DividerVariant;
}

export interface CityNode extends BaseNode {
  type: "city";
  title: string;
  accentPrimary: string;
  accentSecondary: string;
  accentTertiary: string;
  baseColor: string;
  labelColor: string;
  fontFamily: string;
}

export interface SnakeNode extends BaseNode {
  type: "snake";
  title: string;
  game?: ContributionGame;
  snakeColor: string;
  accentSecondary: string;
  accentTertiary: string;
  emptyCellColor: string;
  labelColor: string;
  sweepSeconds: number;
  fontFamily: string;
}

export interface ComputerNode extends BaseNode {
  type: "computer";
  title: string;
  variant: ComputerVariant;
  language: ComputerLanguage;
  seed: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  screenColor: string;
  labelColor: string;
  speedSeconds: number;
  fontFamily: string;
}

export interface PondNode extends BaseNode {
  type: "pond";
  title: string;
  waterColor: string;
  deepColor: string;
  fishPrimary: string;
  fishSecondary: string;
  fishTertiary: string;
  labelColor: string;
  speedSeconds: number;
  fontFamily: string;
}

export interface LinkNode extends BaseNode {
  type: "link";
  platform: LinkPlatform;
  label: string;
  url: string;
  subtitle?: string;
  linkStyle: LinkStyle;
  iconColor: string;
  textColor: string;
  subTextColor: string;
  fontFamily: string;
  fontSize: number;
  showArrow: boolean;
  showSubtitle: boolean;
}

export type SceneNode =
  | TextNode
  | TypingTextNode
  | ImageNode
  | ShapeNode
  | TechBadgeNode
  | StatCardNode
  | LangBarNode
  | RepoCardNode
  | DividerNode
  | CityNode
  | SnakeNode
  | ComputerNode
  | PondNode
  | LinkNode;

export type FavoriteKind = "element" | "gif" | "logo" | "link" | "computer" | "template" | "node";

export interface FavoriteItem {
  id: string;
  kind: FavoriteKind;
  label: string;
  subtitle?: string;
  folder: string;
  payload: {
    elementKind?: string;
    techId?: string;
    gifId?: string;
    platform?: string;
    variant?: string;
    templateKey?: string;
    node?: SceneNode;
  };
  createdAt: string;
}

export interface FavoritesState {
  folders: string[];
  items: FavoriteItem[];
}

export const DEFAULT_FAVORITE_FOLDER = "Favorites";

export interface SceneCanvasConfig {
  width: number;
  height: number;
  background: FillSpec;
  borderRadius: number;
  borderColor: string;
  borderWidth: number;
  showGrid: boolean;
  gridColor: string;
  gridSize: number;
  gridOpacity: number;
  showScanlines: boolean;
  scanlineOpacity: number;
  globalAnimationSpeed: number; // multiplier: 0.5x .. 3x
}

export interface SceneDocument {
  version: 2;
  canvas: SceneCanvasConfig;
  nodes: SceneNode[];
}

export const CONTRIBUTION_GAMES: {
  id: ContributionGame;
  label: string;
  short: string;
  defaultTitle: string;
}[] = [
  { id: "snake", label: "Commit Snake", short: "Snake", defaultTitle: "SNAKE.STREAM" },
  { id: "fighter_jet", label: "Fighter Jet", short: "Jet", defaultTitle: "FIGHTER.JET" },
  { id: "space_invaders", label: "Space Invaders", short: "Invaders", defaultTitle: "INVADERS.ARCADE" },
  { id: "breakout", label: "Breakout Bricks", short: "Breakout", defaultTitle: "BREAKOUT.GRID" },
  { id: "pacman", label: "Pac-Man Maze", short: "Pac-Man", defaultTitle: "PACMAN.CHOMP" },
  { id: "pong", label: "Retro Pong", short: "Pong", defaultTitle: "PONG.RALLY" },
];

export const COMPUTER_VARIANTS: {
  id: ComputerVariant;
  label: string;
  subtitle: string;
}[] = [
  { id: "terminal_desktop", label: "Desktop Monitor", subtitle: "Widescreen IDE + keyboard" },
  { id: "macbook_dev", label: "Dev Laptop", subtitle: "Sleek notebook running code" },
  { id: "cyber_rig", label: "Dual Cyber Rig", subtitle: "Twin monitors + matrix" },
  { id: "retro_crt", label: "Retro CRT", subtitle: "Phosphor terminal glow" },
  { id: "server_rack", label: "Server Rack", subtitle: "Live LEDs & kernel logs" },
];

export const COMPUTER_LANGUAGES: {
  id: ComputerLanguage;
  label: string;
}[] = [
  { id: "typescript", label: "TypeScript" },
  { id: "python", label: "Python" },
  { id: "rust", label: "Rust" },
  { id: "matrix", label: "Matrix Hex" },
  { id: "shell", label: "Shell Logs" },
];

export const LOGO_STYLES: {
  id: LogoStyle;
  label: string;
  hint: string;
}[] = [
  { id: "brand", label: "Brand", hint: "Official colors" },
  { id: "glossy", label: "HD Gloss", hint: "Glass tile sheen" },
  { id: "neon", label: "Neon", hint: "Glowing halo" },
  { id: "cyber", label: "Cyber HUD", hint: "Corner reticle frame" },
  { id: "duotone", label: "Duotone", hint: "Gradient fill tile" },
  { id: "metallic", label: "Chrome", hint: "Brushed steel bevel" },
  { id: "glass", label: "Glass", hint: "Frosted prism edge" },
  { id: "pixel", label: "8-Bit", hint: "Retro arcade frame" },
  { id: "holo", label: "Holo Foil", hint: "Iridescent rainbow" },
  { id: "badge3d", label: "3D Keycap", hint: "Elevated tactile key" },
  { id: "mono", label: "Mono", hint: "Single color" },
  { id: "outline", label: "Outline", hint: "Vector stroke" },
];

export const LOGO_MOTIONS: {
  id: LogoMotion;
  label: string;
}[] = [
  { id: "static", label: "Static" },
  { id: "pulse", label: "Heartbeat" },
  { id: "float", label: "Zero-G" },
  { id: "spin", label: "Gyro Orbit" },
  { id: "shimmer", label: "Prism" },
  { id: "glow", label: "Aura" },
  { id: "bounce", label: "Spring" },
  { id: "glitch", label: "Glitch" },
  { id: "scan", label: "Radar Scan" },
  { id: "swing", label: "Pendulum" },
];

export const LINK_STYLES: {
  id: LinkStyle;
  label: string;
  hint: string;
}[] = [
  { id: "pill", label: "Pill", hint: "Sleek clickable chip" },
  { id: "card", label: "Card", hint: "Title + handle card" },
  { id: "minimal", label: "Minimal", hint: "Clean underlined link" },
  { id: "icon_only", label: "Icon", hint: "Compact icon tile" },
  { id: "neon", label: "Neon", hint: "Glowing brand border" },
];

export const DIVIDER_VARIANTS: { id: DividerVariant; label: string; hint: string }[] = [
  { id: "pcb", label: "PCB Trace", hint: "Classic stepped trace" },
  { id: "bus_4", label: "4-Lane Bus", hint: "Parallel data lanes" },
  { id: "circuit_nodes", label: "IC Bridge", hint: "Central microchip pins" },
  { id: "double_rail", label: "Power Rail", hint: "Dual mirrored traces" },
  { id: "zigzag_pulse", label: "ECG Pulse", hint: "Heartbeat oscilloscope" },
  { id: "waveform", label: "Sine Wave", hint: "Smooth dual harmonic" },
  { id: "fiber_optic", label: "Fiber Optic", hint: "High-speed laser streaks" },
  { id: "hex_link", label: "Hex Lattice", hint: "Diamond node chain" },
  { id: "straight", label: "Straight", hint: "Gradient beam line" },
  { id: "dashed", label: "Dashed", hint: "Minimal dashed rule" },
];

export const REPO_CARD_VARIANTS: { id: RepoCardVariant; label: string; hint: string }[] = [
  { id: "classic", label: "Classic", hint: "Sprite + stars footer" },
  { id: "terminal", label: "Terminal", hint: "macOS window + git prompt" },
  { id: "blueprint", label: "Blueprint", hint: "CAD grid + crosshairs" },
  { id: "minimal", label: "Minimal", hint: "Clean editorial bar" },
  { id: "spotlight", label: "Spotlight", hint: "Glow banner + pill lang" },
  { id: "split_stats", label: "Split KPI", hint: "Side star/fork column" },
];

export const LANG_BAR_VARIANTS: { id: LangBarVariant; label: string; hint: string }[] = [
  { id: "bar", label: "Stacked Bar", hint: "Classic horizontal bar" },
  { id: "donut", label: "Donut Ring", hint: "Radial multi-arc chart" },
  { id: "bars_list", label: "Ranked Bars", hint: "Row progress tracks" },
  { id: "pills", label: "Chip Grid", hint: "Colored metric tiles" },
  { id: "vertical_cols", label: "Columns", hint: "Vertical equalizer bars" },
  { id: "radar", label: "Hex Radar", hint: "Spiderweb skill chart" },
];

export const STAT_CARD_VARIANTS: { id: StatCardVariant; label: string; hint: string }[] = [
  { id: "classic", label: "Classic", hint: "Top stripe KPI tile" },
  { id: "gauge", label: "Arc Gauge", hint: "Radial progress ring" },
  { id: "sparkline", label: "Sparkline", hint: "Live commit trend wave" },
  { id: "hud", label: "Cyber HUD", hint: "Bracketed readout" },
  { id: "pill_badge", label: "Ribbon", hint: "Split value capsule" },
  { id: "gradient_banner", label: "Aurora", hint: "Tinted glow banner" },
  { id: "terminal_kv", label: "CLI Output", hint: "Terminal stat command" },
];

export type FontCategory = "Mono" | "Sans" | "Display" | "Serif" | "Pixel" | "Script";

export const FONT_OPTIONS: { label: string; value: string; category: FontCategory }[] = [
  { label: "JetBrains Mono", value: "'JetBrains Mono','Cascadia Code','Fira Code',Consolas,monospace", category: "Mono" },
  { label: "Inter / Clean Sans", value: "'Inter','Segoe UI',-apple-system,Helvetica,Arial,sans-serif", category: "Sans" },
  { label: "Space Grotesk Style", value: "'Space Grotesk','Segoe UI','Inter',Helvetica,sans-serif", category: "Display" },
  { label: "Fira Code", value: "'Fira Code','Cascadia Code',Consolas,monospace", category: "Mono" },
  { label: "SF Mono / System Mono", value: "'SFMono-Regular',Menlo,Monaco,Consolas,monospace", category: "Mono" },
  { label: "Editorial Serif", value: "Georgia,'Times New Roman',Times,serif", category: "Serif" },
  { label: "Geometric Impact", value: "'Arial Black','Segoe UI Black',Impact,sans-serif", category: "Display" },
  { label: "Trebuchet Cyber", value: "'Trebuchet MS','Lucida Grande',sans-serif", category: "Sans" },
  { label: "Geist Sans", value: "'Geist','Inter','Segoe UI',sans-serif", category: "Sans" },
  { label: "Plus Jakarta Sans", value: "'Plus Jakarta Sans','Inter','Segoe UI',sans-serif", category: "Sans" },
  { label: "Outfit Geometric", value: "'Outfit','Segoe UI',Helvetica,sans-serif", category: "Sans" },
  { label: "DM Sans", value: "'DM Sans','Inter','Segoe UI',sans-serif", category: "Sans" },
  { label: "Syne Display", value: "'Syne','Space Grotesk','Arial Black',sans-serif", category: "Display" },
  { label: "Bebas Neue Poster", value: "'Bebas Neue',Impact,'Arial Narrow',sans-serif", category: "Display" },
  { label: "Oswald Condensed", value: "'Oswald','Arial Narrow',Impact,sans-serif", category: "Display" },
  { label: "Instrument Serif", value: "'Instrument Serif',Georgia,'Times New Roman',serif", category: "Serif" },
  { label: "Playfair Display", value: "'Playfair Display',Georgia,'Times New Roman',serif", category: "Serif" },
  { label: "Fraunces Soft Serif", value: "'Fraunces',Georgia,'Times New Roman',serif", category: "Serif" },
  { label: "IBM Plex Mono", value: "'IBM Plex Mono','Cascadia Code',Consolas,monospace", category: "Mono" },
  { label: "Source Code Pro", value: "'Source Code Pro','Fira Code',Consolas,monospace", category: "Mono" },
  { label: "Press Start 2P", value: "'Press Start 2P','VT323','Courier New',monospace", category: "Pixel" },
  { label: "VT323 CRT", value: "'VT323','Courier New',monospace", category: "Pixel" },
  { label: "Silkscreen Pixel", value: "'Silkscreen','Courier New',monospace", category: "Pixel" },
  { label: "Caveat Script", value: "'Caveat','Brush Script MT',cursive", category: "Script" },
  { label: "Pacifico Retro", value: "'Pacifico','Brush Script MT',cursive", category: "Script" },
];

export const DEFAULT_ANIM: AnimationSpec = {
  preset: "none",
  duration: 2.4,
  delay: 0,
  easing: "ease-in-out",
  alternate: true,
};

export function solidFill(color: string): FillSpec {
  return {
    kind: "solid",
    color,
    gradient: {
      type: "linear",
      angle: 135,
      stops: [
        { color, offset: 0 },
        { color: "#0f172a", offset: 100 },
      ],
    },
  };
}

export function gradientFill(c1: string, c2: string, angle = 135, c3?: string): FillSpec {
  const stops = c3
    ? [
        { color: c1, offset: 0 },
        { color: c2, offset: 52 },
        { color: c3, offset: 100 },
      ]
    : [
        { color: c1, offset: 0 },
        { color: c2, offset: 100 },
      ];
  return {
    kind: "gradient",
    color: c1,
    gradient: { type: "linear", angle, stops },
  };
}
