"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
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
import { ContextualToolbar } from "./ContextualToolbar";
import { ProInspector } from "./ProInspector";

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
      fontFamily: FONT_OPTIONS[1].value,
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
      fontFamily: FONT_OPTIONS[0].value,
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
      fontFamily: FONT_OPTIONS[0].value,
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
      fontFamily: FONT_OPTIONS[0].value,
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
      fontFamily: FONT_OPTIONS[0].value,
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
      fontFamily: FONT_OPTIONS[0].value,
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
      fontFamily: FONT_OPTIONS[0].value,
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
      fontFamily: FONT_OPTIONS[0].value,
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
    fontFamily: FONT_OPTIONS[0].value,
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
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [leftTab, setLeftTab] = useState<"elements" | "logos" | "templates" | "layers">("elements");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectorTab, setInspectorTab] = useState<"design" | "animate" | "position">("design");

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

  const fitZoom = useCallback(() => {
    const el = mainRef.current;
    if (!el) return;
    const availW = el.clientWidth - 64;
    const availH = el.clientHeight - 72;
    const fitW = availW / scene.canvas.width;
    const fitH = scene.canvas.height <= 960 ? availH / scene.canvas.height : fitW;
    const target = Math.max(0.42, Math.min(1.05, Math.min(fitW, fitH)));
    setZoom(Math.round(target * 100) / 100);
  }, [scene.canvas.width, scene.canvas.height]);

  useEffect(() => {
    fitZoom();
  }, [fitZoom]);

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
    setFuture((f) => [scene, ...f]);
    setHistory((h) => h.slice(0, -1));
    setScene(prev);
    showToast("Undid last change");
  }

  function redo() {
    if (!future.length) return;
    const nxt = future[0];
    setHistory((h) => [...h, scene]);
    setFuture((f) => f.slice(1));
    setScene(nxt);
  }

  function placeNode(kind: string, techId?: string, dropCoords?: { x: number; y: number }) {
    const node = makeNode(kind, techId);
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

  function moveLayer(id: string, dir: "up" | "down" | "front" | "back") {
    const idx = scene.nodes.findIndex((n) => n.id === id);
    if (idx === -1) return;
    const next = [...scene.nodes];
    const [item] = next.splice(idx, 1);
    if (dir === "up") next.splice(Math.min(next.length, idx + 1), 0, item);
    else if (dir === "down") next.splice(Math.max(0, idx - 1), 0, item);
    else if (dir === "front") next.push(item);
    else next.unshift(item);
    commit({ ...scene, nodes: next });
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
        nodes: prev.nodes.map((n) =>
          n.id === it.id ? ({ ...n, x: nx, y: ny, width: nw, height: nh } as SceneNode) : n
        ),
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
      const res = await fetch(`/api/github/${encodeURIComponent(u)}`);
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

  const origin = typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:3000";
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
      const res = await fetch("/api/skins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: skinId,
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
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#0a0f14]">
      {/* CLEAN TOP STUDIO BAR */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0d131a] px-4">
        <div className="flex items-center gap-2.5">
          <input
            value={skinName}
            onChange={(e) => setSkinName(e.target.value)}
            aria-label="Design name"
            className="w-44 rounded-lg border border-transparent bg-white/[0.04] px-2.5 py-1 text-sm font-bold text-white outline-none hover:border-white/15 focus:border-emerald-400/60"
          />
          <form
            onSubmit={loadUser}
            className="hidden sm:flex items-center gap-1 rounded-lg border border-white/10 bg-[#080d12] px-2 py-1"
          >
            <span className="font-mono text-xs text-emerald-400">@</span>
            <input
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="w-24 bg-transparent font-mono text-xs text-white outline-none"
              placeholder="username"
            />
            <button type="submit" disabled={loadingUser} className="text-slate-400 hover:text-white cursor-pointer" title="Load GitHub profile">
              <Search className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={undo} disabled={!history.length} title="Undo (Ctrl+Z)" className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30 cursor-pointer">
            <Undo2 className="h-4 w-4" />
          </button>
          <button onClick={redo} disabled={!future.length} title="Redo (Ctrl+Shift+Z)" className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30 cursor-pointer">
            <Redo2 className="h-4 w-4" />
          </button>
          <div className="mx-1 h-4 w-px bg-white/10" />
          <button
            onClick={() => setAnimatePreview((a) => !a)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
              animatePreview ? "bg-emerald-500/15 text-emerald-300" : "bg-white/5 text-slate-400"
            }`}
          >
            {animatePreview ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {animatePreview ? "Live Motion" : "Paused"}
          </button>
          <div className="mx-1 h-4 w-px bg-white/10" />
          <button onClick={() => setExportOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer">
            <Code2 className="h-3.5 w-3.5 text-cyan-400" /> Code
          </button>
          <button
            onClick={() => {
              setPublishedSlug(null);
              setPublishError("");
              setPublishOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-[#031510] hover:bg-emerald-300 cursor-pointer"
          >
            <Rocket className="h-3.5 w-3.5" /> Publish
          </button>
        </div>
      </div>

      {/* 3-PANE STUDIO */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT ICON + DRAWER (Canva style!) */}
        <aside className="flex h-full shrink-0 border-r border-white/[0.08] bg-[#0d131a]">
          {/* Vertical icon rail */}
          <div className="flex w-16 flex-col items-center gap-1 border-r border-white/[0.06] bg-[#090e14] py-3">
            {(
              [
                ["elements", Shapes, "Add"],
                ["logos", Sparkles, "Logos"],
                ["templates", LayoutTemplate, "Skins"],
                ["layers", Layers, "Layers"],
              ] as const
            ).map(([k, Icon, lbl]) => (
              <button
                key={k}
                onClick={() => setLeftTab(k)}
                className={`flex w-12 flex-col items-center gap-1 rounded-xl py-2 text-[10px] font-semibold cursor-pointer transition ${
                  leftTab === k
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" />
                {lbl}
              </button>
            ))}
          </div>

          {/* Clean drawer content */}
          <div className="flex w-56 flex-col overflow-hidden">
            {(leftTab === "elements" || leftTab === "logos") && (
              <div className="p-3 pb-2">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#080d12] px-2.5 py-1.5">
                  <Search className="h-3.5 w-3.5 text-slate-500" />
                  <input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={leftTab === "logos" ? "Search 24 logos…" : "Search elements…"}
                    className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-3 pt-1">
              {leftTab === "elements" && (
                <div className="space-y-1.5">
                  <p className="pb-1 text-[10px] text-slate-400">Click or drag onto canvas</p>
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
                          className="flex flex-col items-start rounded-xl border border-white/[0.08] bg-[#131a23] p-2.5 text-left transition hover:border-emerald-400/50 hover:bg-emerald-500/10 cursor-grab active:cursor-grabbing"
                        >
                          <div className="flex w-full items-center justify-between">
                            <Ico className="h-4 w-4 text-emerald-400" />
                            <Plus className="h-3 w-3 text-slate-500" />
                          </div>
                          <span className="mt-2 text-xs font-semibold text-white">{item.title}</span>
                          <span className="text-[10px] leading-tight text-slate-400">{item.sub}</span>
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
                      className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#131a23] px-2.5 py-2.5 text-left transition hover:border-cyan-400/50 cursor-grab active:cursor-grabbing"
                    >
                      <svg
                        width="17"
                        height="17"
                        viewBox="0 0 24 24"
                        className="shrink-0"
                        dangerouslySetInnerHTML={{ __html: lg.paths(lg.defaultColor) }}
                      />
                      <span className="truncate text-[11px] font-medium text-white">{lg.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {leftTab === "templates" && (
                <div className="space-y-2.5 pt-2">
                  {(
                    [
                      ["boarding-pass", "Boarding Pass", "DEV → PROD ticket · amber · barcode", "from-amber-400/50 via-orange-500/30 to-slate-900"],
                      ["vintage-cassette", "Vintage Cassette", "Spinning reels · mixtape · EQ", "from-rose-500/45 via-amber-400/35 to-teal-500/30"],
                      ["security-badge", "ID Security Badge", "Holo ribbon · lanyard · QR matrix", "from-cyan-400/45 via-indigo-500/35 to-pink-500/30"],
                      ["vinyl-sleeve", "Vinyl Record LP", "Spinning disc · album tracklist", "from-rose-500/45 via-purple-600/35 to-amber-400/25"],
                      ["polaroid-deck", "Polaroid Deck", "Tilted photo · tape · sticky notes", "from-amber-200/45 via-emerald-200/30 to-pink-200/35"],
                      ["metro-pass", "Metro Transit Pass", "Rail card · animated metro lines", "from-sky-500/45 via-blue-600/35 to-emerald-400/30"],
                      ["editorial-zine", "Editorial Zine", "Broadsheet paper · serif · red stamps", "from-stone-200 via-amber-50 to-red-500/40"],
                      ["industrial-synth", "Industrial Synth", "4 knobs · OLED readout · sequencer", "from-zinc-700 via-orange-500/25 to-emerald-500/25"],
                      ["pixel-rpg-hud", "Pixel RPG HUD", "HP/MP/XP bars · quests · arcade", "from-purple-600/40 via-pink-500/30 to-yellow-400/30"],
                      ["cyber-console", "Cyber Console", "Emerald terminal + City + Snake", "from-emerald-500/35 to-cyan-500/15"],
                      ["aurora-studio", "Aurora Studio", "Indigo & cyan studio theme", "from-indigo-500/35 to-cyan-500/20"],
                      ["pcb-hardware", "Solder Mask PCB", "Hardware & IoT gold accents", "from-amber-500/30 to-emerald-500/25"],
                      ["blank", "Blank Canvas", "Design totally from scratch", "from-slate-600/25 to-slate-800/40"],
                    ] as const
                  ).map(([key, title, sub, grad]) => (
                    <button
                      key={key}
                      onClick={() => {
                        const preset = buildAtomicPreset(key);
                        commit(preset);
                        setSkinName(title);
                        setSelectedId(null);
                        showToast(`Loaded "${title}"`, true);
                      }}
                      className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#131a23] text-left transition hover:border-emerald-400/50 cursor-pointer"
                    >
                      <div className={`h-10 bg-gradient-to-br ${grad} border-b border-white/[0.06]`} />
                      <div className="p-2.5">
                        <div className="text-xs font-bold text-white">{title}</div>
                        <div className="text-[10px] text-slate-400">{sub}</div>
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
                            ? "border-emerald-400/60 bg-emerald-500/15 text-white"
                            : "border-transparent bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]"
                        }`}
                      >
                        <span className={`flex-1 truncate font-medium ${!n.visible ? "opacity-40 line-through" : ""}`}>
                          {n.name}
                        </span>
                        <button onClick={(e) => { e.stopPropagation(); moveLayer(n.id, "up"); }} className="text-slate-500 hover:text-white cursor-pointer"><ArrowUp className="h-3 w-3" /></button>
                        <button onClick={(e) => { e.stopPropagation(); moveLayer(n.id, "down"); }} className="text-slate-500 hover:text-white cursor-pointer"><ArrowDown className="h-3 w-3" /></button>
                        <button onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, locked: !x.locked } as SceneNode : x) })); }} className="text-slate-500 hover:text-amber-300 cursor-pointer">
                          {n.locked ? <Lock className="h-3 w-3 text-amber-400" /> : <Unlock className="h-3 w-3" />}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, visible: !x.visible } as SceneNode : x) })); }} className="text-slate-500 hover:text-emerald-300 cursor-pointer">
                          {n.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* CENTER: CONTEXTUAL TOOLBAR + CANVAS + ZOOM BAR */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <ContextualToolbar
            node={selectedNode}
            canvasWidth={scene.canvas.width}
            onUpdateNode={updateNode}
            onDuplicate={() => selectedId && duplicateNode(selectedId)}
            onDelete={() => selectedId && deleteNode(selectedId)}
            onOpenAnimate={() => setInspectorTab("animate")}
            onCenterH={() =>
              selectedNode &&
              updateNode({ x: Math.round((scene.canvas.width - selectedNode.width) / 2) })
            }
          />

          <main
            ref={mainRef}
            className="studio-dots relative flex-1 overflow-auto p-10"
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
                  className="relative shadow-2xl shadow-black/60"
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
                    <div style={{ left: guides.x, top: 0, bottom: 0 }} className="pointer-events-none absolute z-40 w-[1.5px] bg-pink-500" />
                  )}
                  {guides.y !== null && (
                    <div style={{ top: guides.y, left: 0, right: 0 }} className="pointer-events-none absolute z-40 h-[1.5px] bg-cyan-400" />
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
                        }}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          if (node.type === "text" && !node.locked) {
                            setSelectedId(node.id);
                            setEditingTextId(node.id);
                          }
                        }}
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          if (isInlineEditing) return;
                          setSelectedId(node.id);
                          if (node.locked) return;
                          interactionRef.current = {
                            kind: "move",
                            id: node.id,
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
                            ? "ring-2 ring-emerald-400"
                            : "hover:ring-1 hover:ring-cyan-400/55"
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
                            className="h-full w-full resize-none rounded bg-[#071117]/90 px-1 text-white outline-none ring-2 ring-cyan-400"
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
                                  startClientX: e.clientX,
                                  startClientY: e.clientY,
                                  origX: node.x,
                                  origY: node.y,
                                  origW: node.width,
                                  origH: node.height,
                                  snapshot: scene,
                                };
                              }}
                              className="absolute h-2.5 w-2.5 rounded-full border-2 border-[#041410] bg-emerald-400 shadow"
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

          {/* Bottom Canva-style Zoom & Status Bar */}
          <div className="flex h-9 shrink-0 items-center justify-between border-t border-white/[0.08] bg-[#0d131a] px-4 text-[11px] text-slate-400">
            <span className="font-mono">
              {scene.nodes.length} layers · {scene.canvas.width}×{scene.canvas.height}px
            </span>
            <div className="flex items-center gap-2">
              <button onClick={() => setZoom((z) => Math.max(0.4, Math.round((z - 0.1) * 100) / 100))} className="rounded p-1 hover:bg-white/10 hover:text-white cursor-pointer"><Minus className="h-3.5 w-3.5" /></button>
              <span className="w-10 text-center font-mono text-white">{Math.round(zoom * 100)}%</span>
              <button onClick={() => setZoom((z) => Math.min(1.4, Math.round((z + 0.1) * 100) / 100))} className="rounded p-1 hover:bg-white/10 hover:text-white cursor-pointer"><Plus className="h-3.5 w-3.5" /></button>
              <button onClick={fitZoom} className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-0.5 text-[10px] font-semibold text-slate-200 hover:bg-white/10 cursor-pointer">
                <Maximize2 className="h-3 w-3" /> Fit
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: CLEAN INSPECTOR */}
        <ProInspector
          node={selectedNode}
          canvas={scene.canvas}
          activeTab={inspectorTab}
          onTabChange={setInspectorTab}
          onUpdateNode={updateNode}
          onUpdateCanvas={updateCanvas}
          onDeleteNode={() => selectedId && deleteNode(selectedId)}
          onLayerMove={(dir) => selectedId && moveLayer(selectedId, dir)}
        />
      </div>

      {/* Toast Notification with 1-Click Undo */}
      {toast && (
        <div className="fixed bottom-12 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-emerald-400/40 bg-[#0d151b]/95 px-4 py-2 text-xs font-medium text-white shadow-2xl backdrop-blur">
          <span>{toast.msg}</span>
          {toast.canUndo && (
            <button onClick={undo} className="font-bold text-emerald-300 underline cursor-pointer">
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0d131a] p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Publish Skin to Marketplace</h3>
                <p className="text-xs text-slate-400">List this design for developers to preview, export, or buy.</p>
              </div>
              <button onClick={() => setPublishOpen(false)} aria-label="Close" className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {publishedSlug ? (
              <div className="mt-5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h4 className="mt-2 font-bold text-white">Published Live!</h4>
                <p className="mt-1 text-xs text-slate-300">Live at <code>/skins/{publishedSlug}</code></p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link href={`/skins/${encodeURIComponent(publishedSlug)}`} className="rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-[#031510]">View Listing</Link>
                  <Link href="/" className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white">Marketplace</Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <input value={skinName} onChange={(e) => setSkinName(e.target.value)} placeholder="Skin name" className="w-full rounded-xl border border-white/10 bg-[#080d12] px-3 py-2 text-sm text-white" />
                <textarea rows={2} value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Short tagline" className="w-full rounded-xl border border-white/10 bg-[#080d12] px-3 py-2 text-xs text-white" />
                <div className="grid grid-cols-2 gap-3">
                  <select value={category} onChange={(e) => setCategory(e.target.value as SkinRecord["category"])} className="rounded-xl border border-white/10 bg-[#080d12] px-3 py-2 text-xs text-white">
                    <option value="Terminal">Terminal</option><option value="Studio">Studio</option><option value="Hardware">Hardware</option><option value="Minimal">Minimal</option><option value="Custom">Custom</option>
                  </select>
                  <input type="number" min="0" step="0.50" value={priceDollars} onChange={(e) => setPriceDollars(e.target.value)} className="rounded-xl border border-white/10 bg-[#080d12] px-3 py-2 font-mono text-xs text-white" placeholder="Price USD" />
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="accent-emerald-400" /> Feature on Marketplace
                </label>
                {publishError && <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">{publishError}</p>}
                <div className="flex gap-2 pt-2">
                  <button disabled={publishing} onClick={() => publish("draft")} className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white cursor-pointer">Save Draft</button>
                  <button disabled={publishing} onClick={() => publish("published")} className="flex-1 rounded-xl bg-emerald-400 py-2.5 text-xs font-bold text-[#031510] cursor-pointer">{publishing ? "Publishing…" : "Publish Live"}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
