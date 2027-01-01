import { studioFetch } from "@/lib/api-fetch";
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/StudioLink";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  Circle,
  Code2,
  Eye,
  EyeOff,
  FolderGit2,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  Maximize2,
  Minus,
  Monitor,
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
  Terminal,
  Type,
  Undo2,
  SlidersHorizontal,
  Unlock,
  Waves,
  X,
} from "lucide-react";
import type { GitHubProfileData, SkinRecord } from "@/types/skin";
import {
  DEFAULT_ANIM,
  FONT_OPTIONS,
  gradientFill,
  solidFill,
  type SceneCanvasConfig,
  type SceneDocument,
  type SceneNode,
} from "@/types/scene";
import { TECH_LOGOS } from "@/lib/tech-logos";
import { compileSceneSvg } from "@/lib/scene-compiler";
import { buildAtomicPreset } from "@/lib/scene-presets";
import { ReadmeExportModal } from "@/components/ReadmeExportModal";
import { withBlankCanvasText, withTemplateFont } from "./template-customization";
import { canvasFitZoom } from "./canvas-fit";
import { ContextualToolbar } from "./ContextualToolbar";
import { ProInspector } from "./ProInspector";
import { LayerOrderControls } from "./LayerOrderControls";
import { reorderLayers, type LayerMove } from "./layer-order";
import { SimpleStudioPanel, type ThemeShuffle } from "./SimpleStudioPanel";

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

const ELEMENT_ITEMS = [
  { kind: "heading", icon: Type, title: "Heading", sub: "Big gradient title" },
  { kind: "text", icon: Type, title: "Text", sub: "Live {{vars}} text" },
  { kind: "typing", icon: Terminal, title: "Typing Text", sub: "Animated roles" },
  { kind: "image", icon: ImageIcon, title: "Photo", sub: "Avatar or upload" },
  { kind: "rect", icon: Square, title: "Card", sub: "Glass / gradient" },
  { kind: "circle", icon: Circle, title: "Glow Orb", sub: "Floating circle" },
  { kind: "pill", icon: Minus, title: "Pill", sub: "Button / badge" },
  { kind: "divider", icon: Minus, title: "PCB Line", sub: "Moving pulse" },
  { kind: "stat", icon: BarChart3, title: "Stat Card", sub: "Live GitHub KPI" },
  { kind: "lang_bar", icon: BarChart3, title: "Lang Bar", sub: "Language chart" },
  { kind: "repo", icon: FolderGit2, title: "Repo Card", sub: "Stars & sprite" },
  { kind: "city", icon: Sparkles, title: "3D City", sub: "Voxel skyline" },
  { kind: "snake", icon: Waves, title: "Snake", sub: "Commit sweep" },
] as const;

function makeNode(kind: string, techId?: string): SceneNode {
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
    return {
      ...common,
      name: logo.label,
      type: "tech_badge",
      width: 112,
      height: 32,
      borderRadius: 8,
      techId: logo.id,
      label: logo.label,
      displayMode: "both",
      iconColor: logo.defaultColor,
      iconSize: 16,
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
      fontSize: 11,
      textColor: "#e6edf3",
      gap: 8,
    };
  }
  if (kind === "stat") {
    return {
      ...common,
      name: "Stat Card",
      type: "stat_card",
      width: 196,
      height: 96,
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
  if (kind === "lang_bar") {
    return {
      ...common,
      name: "Language Bar",
      type: "lang_bar",
      width: 520,
      height: 70,
      title: "LANGUAGES",
      barHeight: 11,
      showLegend: true,
      labelColor: "#cbd5e1",
      fontFamily: (FONT_OPTIONS[0]?.value ?? "monospace"),
    };
  }
  if (kind === "repo") {
    return {
      ...common,
      name: "Repo Card",
      type: "repo_card",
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
  if (kind === "divider") {
    return {
      ...common,
      name: "PCB Line",
      type: "divider",
      width: 780,
      height: 26,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      strokeColor: "#34d399",
      secondaryColor: "#38bdf8",
      strokeWidth: 1.8,
      packetSpeed: 3.6,
      showPackets: true,
      variant: "pcb",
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
  return {
    ...common,
    name: "Snake",
    type: "snake",
    width: 780,
    height: 190,
    title: "SNAKE.STREAM",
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
    return buildAtomicPreset("cyber-console");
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
  const [leftTab, setLeftTab] = useState<"elements" | "logos" | "templates" | "layers">("templates");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(max-width: 760px)").matches) setDrawerOpen(false);
  }, []);
  const [editorMode, setEditorMode] = useState<"simple" | "pro">("simple");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectorTab, setInspectorTab] = useState<"design" | "animate" | "position">("design");
  const [ghPreviewOpen, setGhPreviewOpen] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const [stats, setStats] = useState<GitHubProfileData>(initialStats);
  const [usernameInput, setUsernameInput] = useState(initialStats.username);
  const [loadingUser, setLoadingUser] = useState(false);

  const [zoom, setZoom] = useState(0.76);
  const [animatePreview, setAnimatePreview] = useState(true);
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const [toast, setToast] = useState<{ msg: string; canUndo?: boolean } | null>(null);

  const [exportOpen, setExportOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  const mainRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const interactionRef = useRef<{
    kind: "move" | "resize";
    handle?: ResizeHandle;
    id: string;
    moveIds: string[];
    origPositions: Record<string, { x: number; y: number }>;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
    snapshot: SceneDocument;
  } | null>(null);

  const showToast = useCallback((msg: string, canUndo = false) => {
    setToast({ msg, canUndo });
    window.setTimeout(() => setToast((t) => (t?.msg === msg ? null : t)), 2800);
  }, []);

  const zoomRef = useRef(zoom);
  zoomRef.current=zoom;
  useEffect(()=>{
    const el=mainRef.current; if(!el) return;
    const wheel=(e:WheelEvent)=>{
      if(!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const old=zoomRef.current;
      const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?el.clientHeight:1);
      const next=Math.max(.2,Math.min(2,old*Math.exp(-delta*.0015)));
      const rect=el.getBoundingClientRect();const px=e.clientX-rect.left,py=e.clientY-rect.top;
      const sx=(el.scrollLeft+px)*next/old-px,sy=(el.scrollTop+py)*next/old-py;
      zoomRef.current=next;setZoom(next);requestAnimationFrame(()=>{el.scrollLeft=sx;el.scrollTop=sy;});
    };
    el.addEventListener("wheel",wheel,{passive:false});return ()=>el.removeEventListener("wheel",wheel);
  },[]);
  const fitZoom = useCallback(() => {
    const el = mainRef.current;
    if (!el) return;
    const padding = window.getComputedStyle(el);
    const availW = el.clientWidth - parseFloat(padding.paddingLeft) - parseFloat(padding.paddingRight);
    const availH = el.clientHeight - parseFloat(padding.paddingTop) - parseFloat(padding.paddingBottom);
    setZoom(canvasFitZoom(availW, availH, scene.canvas.width, scene.canvas.height));
  }, [scene.canvas.width, scene.canvas.height]);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => fitZoom());
    observer.observe(el);
    fitZoom();
    return () => observer.disconnect();
  }, [fitZoom]);

  const [draftReady,setDraftReady]=useState(false);
  const draftKey = isNew ? "new" : initialSkin.slug;
  useEffect(() => {
    let active = true;
    studioFetch(`/api/drafts/${encodeURIComponent(draftKey)}`).then(async res => {
      if (!res.ok) return;
      const {draft} = await res.json();
      if (active && draft?.scene?.version === 2) { setScene(draft.scene); if(draft.name) setSkinName(draft.name); }
    }).catch(() => {}).finally(()=>{if(active)setDraftReady(true);});
    return () => { active = false; };
  }, [draftKey]);
  useEffect(() => {
    if(!draftReady)return;
    const id = window.setTimeout(() => {
      studioFetch(`/api/drafts/${encodeURIComponent(draftKey)}`, {method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({scene,name:skinName})})
        .then(res => setSavedAt(res.ok ? "Saved" : res.status===401 ? "Sign in to save" : "Save failed"))
        .catch(() => setSavedAt("Save failed"));
    }, 900);
    return () => window.clearTimeout(id);
  }, [scene,skinName,draftKey,draftReady]);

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
        if (n.type === "snake") {
          return { ...n, fill: solidFill(th.card), snakeColor: th.accent, accentSecondary: th.accent2, labelColor: th.muted };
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

  function toggleTypeVisible(types: SceneNode["type"][]) {
    const currentlyVisible = scene.nodes.some((n) => types.includes(n.type) && n.visible);
    commit({
      ...scene,
      nodes: scene.nodes.map((n) =>
        types.includes(n.type) ? ({ ...n, visible: !currentlyVisible } as SceneNode) : n
      ),
    });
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

  function placeNode(kind: string, techId?: string, dropCoords?: { x: number; y: number }) {
    const created = makeNode(kind, techId);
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

  // Handle Drag-from-Sidebar Drop onto exact Canvas (x, y)
  function handleCanvasDrop(e: React.DragEvent) {
    e.preventDefault();
    const payload = e.dataTransfer.getData("application/gitskin-item");
    if (!payload || !canvasRef.current) return;
    const { kind, techId } = JSON.parse(payload) as { kind: string; techId?: string };
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom;
    const y = (e.clientY - rect.top) / zoom;
    placeNode(kind, techId, { x, y });
  }

  // Pointer Move / Resize with Magnetic Snap Guides
  useEffect(() => {
    function onMove(e: PointerEvent) {
      const it = interactionRef.current;
      if (!it) return;
      const dx = (e.clientX - it.startClientX) / zoom;
      const dy = (e.clientY - it.startClientY) / zoom;

      let nx = it.origX;
      let ny = it.origY;
      let nw = it.origW;
      let nh = it.origH;
      let gx: number | null = null;
      let gy: number | null = null;

      if (it.kind === "move") {
        nx = it.origX + dx;
        ny = it.origY + dy;
        const cx = scene.canvas.width / 2;
        if (Math.abs(nx + nw / 2 - cx) < 8) {
          nx = cx - nw / 2;
          gx = cx;
        } else {
          nx = Math.round(nx / 4) * 4;
        }
        ny = Math.round(ny / 4) * 4;
        for (const other of scene.nodes) {
          if (other.id === it.id || !other.visible) continue;
          if (gx === null && Math.abs(nx - other.x) < 5) { nx = other.x; gx = other.x; }
          if (gy === null && Math.abs(ny - other.y) < 5) { ny = other.y; gy = other.y; }
        }
      } else if (it.handle) {
        const hnd = it.handle;
        if (hnd.includes("e")) nw = Math.max(16, it.origW + dx);
        if (hnd.includes("s")) nh = Math.max(10, it.origH + dy);
        if (hnd.includes("w")) {
          const d = Math.min(dx, it.origW - 16);
          nx = it.origX + d;
          nw = it.origW - d;
        }
        if (hnd.includes("n")) {
          const d = Math.min(dy, it.origH - 10);
          ny = it.origY + d;
          nh = it.origH - d;
        }
        nw = Math.round(nw / 2) * 2;
        nh = Math.round(nh / 2) * 2;
      }

      setGuides({ x: gx, y: gy });
      setScene((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) => {
          if (it.kind === "move" && it.moveIds.includes(n.id)) {
            const deltaX = nx - it.origX;
            const deltaY = ny - it.origY;
            const origP = it.origPositions[n.id];
            if (origP) {
              return { ...n, x: origP.x + deltaX, y: origP.y + deltaY } as SceneNode;
            }
          }
          return n.id === it.id ? ({ ...n, x: nx, y: ny, width: nw, height: nh } as SceneNode) : n;
        }),
      }));
    }

    function onUp() {
      const it = interactionRef.current;
      if (it) {
        const moved =
          it.origX !== scene.nodes.find((n) => n.id === it.id)?.x ||
          it.origY !== scene.nodes.find((n) => n.id === it.id)?.y ||
          it.origW !== scene.nodes.find((n) => n.id === it.id)?.width ||
          it.origH !== scene.nodes.find((n) => n.id === it.id)?.height;
        if (moved) {
          setHistory((h) => [...h.slice(-24), it.snapshot]);
          setFuture([]);
        }
        interactionRef.current = null;
        setGuides({ x: null, y: null });
      }
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [zoom, scene.canvas.width, scene.nodes]);

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Escape") {
        setSelectedId(null);
        setEditingTextId(null);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && selectedId) {
        e.preventDefault();
        duplicateNode(selectedId);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        deleteNode(selectedId);
      } else if (selectedId && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        setScene((prev) => ({
          ...prev,
          nodes: prev.nodes.map((n) => (n.id === selectedId && !n.locked ? ({ ...n, x: n.x + dx, y: n.y + dy } as SceneNode) : n)),
        }));
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
  const svgDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(compiledSvg)}`,
    [compiledSvg]
  );

  const [origin,setOrigin] = useState("");
  useEffect(()=>setOrigin(window.location.origin),[]);
  const slugPreview = publishedSlug || skinName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-") || "custom-skin";
  const readmeCode = useMemo(() => {
    const u = encodeURIComponent(stats.username);
    const s = encodeURIComponent(slugPreview);
    return `<p align="center">\n  <a href="https://github.com/${u}">\n    <img src="${origin}/api/render?slug=${s}&username=${u}&block=scene" width="100%" alt="${skinName}" />\n  </a>\n</p>\n`;
  }, [origin, slugPreview, stats.username, skinName]);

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
    } catch (err) {
      setPublishError(String(err));
    } finally {
      setPublishing(false);
    }
  }

  const filteredElements = ELEMENT_ITEMS.filter((it) =>
    `${it.title} ${it.sub}`.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const filteredLogos = TECH_LOGOS.filter((lg) =>
    lg.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handles: ResizeHandle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
  const handlePos = (hnd: ResizeHandle): React.CSSProperties => {
    const m: Record<ResizeHandle, React.CSSProperties> = {
      nw: { left: -5, top: -5, cursor: "nwse-resize" },
      n: { left: "50%", top: -5, marginLeft: -5, cursor: "ns-resize" },
      ne: { right: -5, top: -5, cursor: "nesw-resize" },
      e: { right: -5, top: "50%", marginTop: -5, cursor: "ew-resize" },
      se: { right: -5, bottom: -5, cursor: "nwse-resize" },
      s: { left: "50%", bottom: -5, marginLeft: -5, cursor: "ns-resize" },
      sw: { left: -5, bottom: -5, cursor: "nesw-resize" },
      w: { left: -5, top: "50%", marginTop: -5, cursor: "ew-resize" },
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

        <div className="ed-seg" role="group" aria-label="Editing mode">
          {(["simple", "pro"] as const).map((m) => (
            <button key={m} onClick={() => { setEditorMode(m); setInspectorOpen(true); if (window.matchMedia("(max-width: 760px)").matches) setDrawerOpen(false); }} aria-pressed={editorMode === m}>
              {m === "simple" ? "Quick edit" : "Advanced"}
            </button>
          ))}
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
            <SlidersHorizontal className="h-3.5 w-3.5" /> <span className="ed-label">{inspectorOpen ? "Close settings" : "Design settings"}</span>
          </button>
          <span className="ed-sep" />
          <button onClick={() => setExportOpen(true)} className="ed-chip ed-chip-ink">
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
                ["logos", Sparkles, "Logos"],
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
              <h2 className="font-display text-xl leading-none text-foreground">{leftTab === "templates" ? "Skin templates" : leftTab === "elements" ? "Add elements" : leftTab === "logos" ? "Tech logos" : "Your layers"}</h2>
              <button onClick={() => setDrawerOpen(false)} aria-label="Close library" className="rounded-md p-1 text-muted-foreground hover:bg-muted"><X size={14}/></button>
            </div>
            {(leftTab === "elements" || leftTab === "logos") && (
              <div className="p-3 pb-2">
                <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-1.5">
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={leftTab === "logos" ? "Search 24 logos…" : "Search elements…"}
                    className="w-full bg-transparent text-xs text-foreground outline-hidden placeholder:text-muted-foreground"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-3 pt-1">
              {leftTab === "elements" && (
                <div className="space-y-1.5">
                  <p className="pb-1 text-[10px] text-muted-foreground">Click or drag onto canvas</p>
                  <div className="grid grid-cols-2 gap-2">
                    {filteredElements.map((item) => {
                      const Ico = item.icon;
                      return (
                        <button
                          key={item.kind}
                          draggable
                          onDragStart={(e) =>
                            e.dataTransfer.setData(
                              "application/gitskin-item",
                              JSON.stringify({ kind: item.kind })
                            )
                          }
                          onClick={() => placeNode(item.kind)}
                          className="flex flex-col items-start rounded-xl border border-border bg-card p-2.5 text-left transition hover:border-primary/50 hover:bg-primary/10 cursor-grab active:cursor-grabbing"
                        >
                          <div className="flex w-full items-center justify-between">
                            <Ico className="h-4 w-4 text-primary" />
                            <Plus className="h-3 w-3 text-muted-foreground" />
                          </div>
                          <span className="mt-2 text-xs font-semibold text-foreground">{item.title}</span>
                          <span className="text-[10px] leading-tight text-muted-foreground">{item.sub}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {leftTab === "logos" && (
                <div className="grid grid-cols-2 gap-2">
                  {filteredLogos.map((lg) => (
                    <button
                      key={lg.id}
                      draggable
                      onDragStart={(e) =>
                        e.dataTransfer.setData(
                          "application/gitskin-item",
                          JSON.stringify({ kind: "tech", techId: lg.id })
                        )
                      }
                      onClick={() => placeNode("tech", lg.id)}
                      className="flex items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2.5 text-left transition hover:border-primary/50 cursor-grab active:cursor-grabbing"
                    >
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        className="shrink-0"
                        dangerouslySetInnerHTML={{ __html: lg.paths(lg.defaultColor) }}
                      />
                      <span className="truncate text-[11px] font-medium text-foreground">{lg.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {leftTab === "templates" && (
                <div className="space-y-2.5 pt-2">
                  {(
                    [
                      ["blank", "Blank Canvas", "Empty canvas · your ideas, no limits"],
                      ["bauhaus-poster", "Bauhaus Poster", "Geometric poster · bold primary colors"],
                      ["architect-blueprint", "Architect Blueprint", "Drafting grid · isometric city study"],
                      ["botanical-journal", "Botanical Journal", "Sage leaves · serif field notes"],
                      ["orbital-mission", "Orbital Mission", "Planetary orbits · mission telemetry"],
                      ["swiss-portfolio", "Swiss Portfolio", "Asymmetric typography · selected work"],
                      ["polaroid-deck", "Polaroid Deck", "Tilted photo · tape · sticky notes"],
                      ["boarding-pass", "Boarding Pass", "DEV → PROD ticket · barcode"],
                      ["passport-visa", "Travel Passport", "Navy cover · visa ink stamps"],
                      ["dev-receipt", "Dev Cafe Receipt", "Thermal paper · itemized KPIs"],
                      ["vintage-postcard", "Vintage Postcard", "Airmail stripes · stamp portrait"],
                      ["manga-issue", "Comic Issue Cover", "ISSUE #027 · starburst badge"],
                      ["vintage-cassette", "Vintage Cassette", "Spinning reels · mixtape · EQ"],
                      ["security-badge", "ID Security Badge", "Holo ribbon · QR matrix"],
                      ["vinyl-sleeve", "Vinyl Record LP", "Spinning disc · tracklist"],
                      ["metro-pass", "Metro Transit Pass", "Rail card · animated lines"],
                      ["editorial-zine", "Editorial Zine", "Broadsheet · serif · red stamps"],
                      ["industrial-synth", "Industrial Synth", "4 knobs · OLED · sequencer"],
                      ["pixel-rpg-hud", "Pixel RPG HUD", "HP/MP/XP bars · quests"],
                      ["cyber-console", "Cyber Console", "Emerald terminal · City · Snake"],
                      ["aurora-studio", "Aurora Studio", "Indigo & cyan studio theme"],
                      ["pcb-hardware", "Solder Mask PCB", "Hardware & IoT gold accents"],

                    ] as const
                  ).map(([key, title, sub]) => (
                    <button
                      key={key}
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
                      className="ed-template w-full overflow-hidden rounded-xl border border-border bg-card text-left transition hover:border-primary/55 cursor-pointer group"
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
                      <div className="p-2">
                        <div className="text-xs font-bold text-foreground">{title}</div>
                        <div className="text-[10px] text-muted-foreground">{sub}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {leftTab === "layers" && (
                <div className="space-y-1 pt-2">
                  {[...scene.nodes].reverse().map((n) => {
                    const active = n.id === selectedId;
                    return (
                      <div
                        key={n.id}
                        onClick={() => {
                          setSelectedId(n.id);
                          setInspectorTab("design");
                        }}
                        className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-[11px] cursor-pointer transition ${
                          active
                            ? "border-primary/60 bg-primary/15 text-foreground"
                            : "border-transparent bg-muted text-foreground hover:bg-muted"
                        }`}
                      >
                        <button aria-label={`Select ${n.name}`} onClick={() => { setSelectedId(n.id); setInspectorTab("design"); }} className={`flex-1 truncate text-left font-medium ${!n.visible ? "opacity-40 line-through" : ""}`}>
                          {n.name}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); moveLayer(n.id, "up"); }} className="text-muted-foreground hover:text-foreground cursor-pointer"><ArrowUp className="h-3 w-3" /></button>
                        <button onClick={(e) => { e.stopPropagation(); moveLayer(n.id, "down"); }} className="text-muted-foreground hover:text-foreground cursor-pointer"><ArrowDown className="h-3 w-3" /></button>
                        <button onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, locked: !x.locked } as SceneNode : x) })); }} className="text-muted-foreground hover:text-primary cursor-pointer">
                          {n.locked ? <Lock className="h-3 w-3 text-primary" /> : <Unlock className="h-3 w-3" />}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, visible: !x.visible } as SceneNode : x) })); }} className="text-muted-foreground hover:text-primary cursor-pointer">
                          {n.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        </button>
                      </div>
                    );
                  })}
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
              setEditorMode("pro");
              setInspectorTab("animate");
            }}
            onCenterH={() =>
              selectedNode &&
              updateNode({ x: Math.round((scene.canvas.width - selectedNode.width) / 2) })
            }
          />}

          <main
            ref={mainRef}
            className="ed-stage"
            onClick={() => {
              setSelectedId(null);
              setEditingTextId(null);
            }}
            onDragOver={(e) => e.preventDefault()}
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
                  className="relative shadow-lift"
                >
                  {/* Live Compiled SVG */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={svgDataUri}
                    alt="Live Design Canvas"
                    draggable={false}
                    className="pointer-events-none block h-full w-full select-none"
                  />

                  {/* Snap Guides */}
                  {guides.x !== null && (
                    <div style={{ left: guides.x, top: 0, bottom: 0 }} className="pointer-events-none absolute z-40 w-[1.5px] bg-primary" />
                  )}
                  {guides.y !== null && (
                    <div style={{ top: guides.y, left: 0, right: 0 }} className="pointer-events-none absolute z-40 h-[1.5px] bg-primary" />
                  )}

                  {/* Interactive Element Hit-Boxes + Double-Click Inline Edit */}
                  {scene.nodes.map((node, idx) => {
                    if (!node.visible) return null;
                    const active = node.id === selectedId;
                    const isInlineEditing = editingTextId === node.id && node.type === "text";

                    return (
                      <div
                        key={node.id}
                        style={{
                          left: node.x,
                          top: node.y,
                          width: node.width,
                          height: node.height,
                          zIndex: active
                            ? 60
                            : node.type === "shape"
                              ? idx + 2
                              : idx + 25,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(node.id);
                          setIsolatedNodeId(null);
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setSelectedId(node.id);
                          setIsolatedNodeId(node.id);
                          if (node.type === "text" && !node.locked) {
                            setEditingTextId(node.id);
                          }
                        }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          if (isInlineEditing) return;
                          setSelectedId(node.id);
                          if (node.locked) return;
                          const grp = node.groupId && isolatedNodeId !== node.id ? node.groupId : null;
                          const groupNodes = grp
                            ? scene.nodes.filter((n) => n.groupId === grp && !n.locked)
                            : [node];
                          const origPositions: Record<string, { x: number; y: number }> = {};
                          for (const gn of groupNodes) origPositions[gn.id] = { x: gn.x, y: gn.y };
                          interactionRef.current = {
                            kind: "move",
                            id: node.id,
                            moveIds: groupNodes.map((gn) => gn.id),
                            origPositions,
                            startClientX: e.clientX,
                            startClientY: e.clientY,
                            origX: node.x,
                            origY: node.y,
                            origW: node.width,
                            origH: node.height,
                            snapshot: scene,
                          };
                        }}
                        className={`absolute select-none ${
                          node.locked ? "cursor-not-allowed" : isInlineEditing ? "cursor-text" : "cursor-move"
                        } ${
                          active
                            ? "ring-2 ring-primary"
                            : "hover:ring-1 hover:ring-primary/55"
                        }`}
                      >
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
                                e.stopPropagation();
                                interactionRef.current = {
                                  kind: "resize",
                                  handle: hnd,
                                  id: node.id,
                                  moveIds: [node.id],
                                  origPositions: { [node.id]: { x: node.x, y: node.y } },
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  origX: node.x,
                                  origY: node.y,
                                  origW: node.width,
                                  origH: node.height,
                                  snapshot: scene,
                                };
                              }}
                              className="absolute h-2.5 w-2.5 rounded-full border-2 border-card bg-primary shadow"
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
              <button onClick={() => { setEditorMode("pro"); setInspectorTab(selectedId ? "position" : "design"); setInspectorOpen(true); }} className="ed-chip ed-chip-ink">Customize</button>
            </div>
            <span className="ed-sep" />
            <div className="ed-dock-group">
              <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.1, Math.round((z - 0.1) * 100) / 100))} className="ed-icon"><Minus className="h-3.5 w-3.5" /></button>
              <span className="w-10 text-center font-mono text-foreground">{Math.round(zoom * 100)}%</span>
              <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 100) / 100))} className="ed-icon"><Plus className="h-3.5 w-3.5" /></button>
              <button onClick={fitZoom} className="ed-chip"><Maximize2 className="h-3 w-3" /> Fit</button>
            </div>
            <span className="hidden whitespace-nowrap pr-2 font-mono text-[11px] min-[1400px]:inline">{scene.nodes.length} layers · {scene.canvas.width}×{scene.canvas.height}</span>
          </div>
        </div>

        {/* RIGHT: SIMPLE OR PRO INSPECTOR */}
        <div className={`ed-right ed-panel ${inspectorOpen ? "is-open" : ""}`}>
          <div className="ed-settings-heading"><span>Design settings</span><button className="ed-icon" aria-label="Close design settings" onClick={() => setInspectorOpen(false)}><X size={16} /></button></div>
          {selectedNode && <LayerOrderControls
            index={scene.nodes.findIndex(node => node.id === selectedNode.id)}
            count={scene.nodes.length}
            onMove={dir => moveLayer(selectedNode.id, dir)}
          />}
        {editorMode === "simple" ? (
          <SimpleStudioPanel
            scene={scene}
            selectedNode={selectedNode}
            onUpdateCanvas={updateCanvas}
            onApplyTheme={applySimpleTheme}
            onApplyFont={applySimpleFont}
            onAutoTidy={autoTidy}
            onToggleTypeVisible={toggleTypeVisible}
            onUpdateNode={updateNode}
            onDeleteNode={() => selectedId && deleteNode(selectedId)}
            onSwitchToPro={() => { setEditorMode("pro"); setInspectorOpen(true); }}
          />
        ) : (
          <ProInspector
            node={selectedNode}
            canvas={scene.canvas}
            activeTab={inspectorTab}
            onTabChange={setInspectorTab}
            onUpdateNode={updateNode}
            onUpdateCanvas={updateCanvas}
            onDeleteNode={() => selectedId && deleteNode(selectedId)}
          />
        )}
        </div>
      </div>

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
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={svgDataUri} alt="GitHub README preview" className="h-auto w-full rounded-lg" />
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
