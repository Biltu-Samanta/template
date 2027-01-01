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
  | "snake";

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
  iconColor: string;
  iconSize: number;
  fontFamily: string;
  fontSize: number;
  textColor: string;
  gap: number;
}

export interface StatCardNode extends BaseNode {
  type: "stat_card";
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
  title: string;
  barHeight: number;
  showLegend: boolean;
  labelColor: string;
  fontFamily: string;
}

export interface RepoCardNode extends BaseNode {
  type: "repo_card";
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
  variant: "pcb" | "straight" | "dashed";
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
  snakeColor: string;
  accentSecondary: string;
  accentTertiary: string;
  emptyCellColor: string;
  labelColor: string;
  sweepSeconds: number;
  fontFamily: string;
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
  | SnakeNode;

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

export const FONT_OPTIONS: { label: string; value: string }[] = [
  { label: "JetBrains Mono", value: "'JetBrains Mono','Cascadia Code','Fira Code',Consolas,monospace" },
  { label: "Inter / Clean Sans", value: "'Inter','Segoe UI',-apple-system,Helvetica,Arial,sans-serif" },
  { label: "Space Grotesk Style", value: "'Space Grotesk','Segoe UI','Inter',Helvetica,sans-serif" },
  { label: "Fira Code", value: "'Fira Code','Cascadia Code',Consolas,monospace" },
  { label: "SF Mono / System Mono", value: "'SFMono-Regular',Menlo,Monaco,Consolas,monospace" },
  { label: "Editorial Serif", value: "Georgia,'Times New Roman',Times,serif" },
  { label: "Geometric Impact", value: "'Arial Black','Segoe UI Black',Impact,sans-serif" },
  { label: "Trebuchet Cyber", value: "'Trebuchet MS','Lucida Grande',sans-serif" },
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
