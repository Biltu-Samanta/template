"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  Circle,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FolderGit2,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Lock,
  Magnet,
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
  Trash2,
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
import { ProInspector } from "./ProInspector";

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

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
      name: "Heading Text",
      type: "text",
      width: 340,
      height: 52,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      text: "New Heading",
      fontFamily: FONT_OPTIONS[1].value,
      fontSize: 32,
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
      name: "Text Label",
      type: "text",
      width: 260,
      height: 36,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      text: "{{contributions}} contributions",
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
      name: "Typing Roles",
      type: "typing_text",
      width: 380,
      height: 32,
      borderWidth: 0,
      fill: { ...solidFill("transparent"), kind: "none" },
      prefix: "> ",
      roles: ["Backend Engineer", "Full-Stack Dev", "AI Explorer"],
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
      name: "Image / Avatar",
      type: "image",
      width: 140,
      height: 140,
      borderRadius: 14,
      borderColor: "#34d399",
      borderWidth: 1.5,
      sourceMode: "github_avatar",
      customDataUri: null,
      objectFit: "cover",
      altText: "Image Layer",
      showReticles: true,
    };
  }
  if (kind === "circle") {
    return {
      ...common,
      name: "Gradient Orb",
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
      name: "Pill Shape",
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
      name: "Glass Card",
      type: "shape",
      shapeKind: "rect",
      width: 300,
      height: 160,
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
      name: `Logo: ${logo.label}`,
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
      name: "KPI Stat Card",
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
      name: "PCB Trace Divider",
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
      name: "3D Contribution City",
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
    name: "Contribution Snake",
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
  const [skinName, setSkinName] = useState(isNew ? `${initialSkin.name} Pro` : initialSkin.name);
  const [tagline, setTagline] = useState(initialSkin.tagline);
  const [category, setCategory] = useState<SkinRecord["category"]>(initialSkin.category);
  const [priceDollars, setPriceDollars] = useState((initialSkin.priceCents / 100).toFixed(2));
  const [featured, setFeatured] = useState(initialSkin.featured);

  const [scene, setScene] = useState<SceneDocument>(initialScene);
  const [history, setHistory] = useState<SceneDocument[]>([]);
  const [future, setFuture] = useState<SceneDocument[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>("hero-name");
  const [leftTab, setLeftTab] = useState<"elements" | "logos" | "presets" | "layers">("elements");
  const [inspectorTab, setInspectorTab] = useState<"content" | "style" | "motion" | "canvas">("content");
  const mainRef = useRef<HTMLElement | null>(null);

  const [stats, setStats] = useState<GitHubProfileData>(initialStats);
  const [usernameInput, setUsernameInput] = useState(initialStats.username);
  const [loadingUser, setLoadingUser] = useState(false);

  const [zoom, setZoom] = useState(0.72);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [animatePreview, setAnimatePreview] = useState(true);
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });

  const [exportOpen, setExportOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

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
  }

  function redo() {
    if (!future.length) return;
    const nxt = future[0];
    setHistory((h) => [...h, scene]);
    setFuture((f) => f.slice(1));
    setScene(nxt);
  }

  function addNode(kind: string, techId?: string) {
    const node = makeNode(kind, techId);
    const maxBottom = scene.nodes.reduce((m, n) => Math.max(m, n.y + n.height), 0);
    // Drop cleanly in an uncluttered area below existing hero/content, never hiding the Display Name
    node.x = Math.round((scene.canvas.width - node.width) / 2);
    const scrollY = mainRef.current ? Math.round(mainRef.current.scrollTop / zoom) : 0;
    node.y = Math.max(336, Math.min(maxBottom + 16, scrollY > 240 ? scrollY + 40 : 336));
    const neededH = Math.max(scene.canvas.height, node.y + node.height + 40);
    commit({
      ...scene,
      canvas: neededH > scene.canvas.height ? { ...scene.canvas, height: neededH } : scene.canvas,
      nodes: [...scene.nodes, node],
    });
    setSelectedId(node.id);
    if (inspectorTab === "canvas") setInspectorTab("content");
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
    const next = scene.nodes.filter((n) => n.id !== id);
    commit({ ...scene, nodes: next });
    if (selectedId === id) setSelectedId(next[next.length - 1]?.id ?? null);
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
  }

  function moveLayer(id: string, delta: number) {
    const idx = scene.nodes.findIndex((n) => n.id === id);
    const target = idx + delta;
    if (idx === -1 || target < 0 || target >= scene.nodes.length) return;
    const next = [...scene.nodes];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    commit({ ...scene, nodes: next });
  }

  // Pointer Move / Resize with Smart Magnetic Snap Guides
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
        if (snapEnabled) {
          const cx = scene.canvas.width / 2;
          if (Math.abs(nx + nw / 2 - cx) < 7) {
            nx = cx - nw / 2;
            gx = cx;
          } else {
            nx = Math.round(nx / 4) * 4;
          }
          ny = Math.round(ny / 4) * 4;
          // Snap to sibling edges/centers
          for (const other of scene.nodes) {
            if (other.id === it.id || !other.visible) continue;
            if (gx === null && Math.abs(nx - other.x) < 5) {
              nx = other.x;
              gx = other.x;
            }
            if (gy === null && Math.abs(ny - other.y) < 5) {
              ny = other.y;
              gy = other.y;
            }
          }
        }
      } else if (it.handle) {
        const hnd = it.handle;
        if (hnd.includes("e")) nw = Math.max(12, it.origW + dx);
        if (hnd.includes("s")) nh = Math.max(8, it.origH + dy);
        if (hnd.includes("w")) {
          const d = Math.min(dx, it.origW - 12);
          nx = it.origX + d;
          nw = it.origW - d;
        }
        if (hnd.includes("n")) {
          const d = Math.min(dy, it.origH - 8);
          ny = it.origY + d;
          nh = it.origH - d;
        }
        if (snapEnabled) {
          nw = Math.round(nw / 2) * 2;
          nh = Math.round(nh / 2) * 2;
        }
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
        setHistory((h) => [...h.slice(-24), it.snapshot]);
        setFuture([]);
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
  }, [zoom, snapEnabled, scene.canvas.width, scene.nodes]);

  // Keyboard shortcuts (Arrows nudge, Delete, Ctrl+Z/Y/D, Esc)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Escape") {
        setSelectedId(null);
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
      if (res.ok) setStats((await res.json()) as GitHubProfileData);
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

  const handles: ResizeHandle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
  const handlePos = (hnd: ResizeHandle): React.CSSProperties => {
    const m: Record<ResizeHandle, React.CSSProperties> = {
      nw: { left: -4, top: -4, cursor: "nwse-resize" },
      n: { left: "50%", top: -4, marginLeft: -4, cursor: "ns-resize" },
      ne: { right: -4, top: -4, cursor: "nesw-resize" },
      e: { right: -4, top: "50%", marginTop: -4, cursor: "ew-resize" },
      se: { right: -4, bottom: -4, cursor: "nwse-resize" },
      s: { left: "50%", bottom: -4, marginLeft: -4, cursor: "ns-resize" },
      sw: { left: -4, bottom: -4, cursor: "nesw-resize" },
      w: { left: -4, top: "50%", marginTop: -4, cursor: "ew-resize" },
    };
    return m[hnd];
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#070b0f]">
      {/* PRO STUDIO TOP BAR */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0a1016] px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase text-emerald-300 border border-emerald-400/30">
            Pro v2
          </span>
          <input
            value={skinName}
            onChange={(e) => setSkinName(e.target.value)}
            aria-label="Design name"
            className="w-40 rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1 text-xs font-bold text-white outline-none focus:border-emerald-400/60"
          />
          <form onSubmit={loadUser} className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1">
            <span className="font-mono text-[11px] text-emerald-400">@</span>
            <input
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="w-24 bg-transparent font-mono text-[11px] text-white outline-none"
              placeholder="github user"
            />
            <button type="submit" disabled={loadingUser} className="text-slate-400 hover:text-white cursor-pointer">
              <Search className="h-3 w-3" />
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button onClick={undo} disabled={!history.length} title="Undo (Ctrl+Z)" className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30 cursor-pointer">
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button onClick={redo} disabled={!future.length} title="Redo (Ctrl+Shift+Z)" className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30 cursor-pointer">
            <Redo2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setSnapEnabled((s) => !s)}
            title="Smart magnetic snap guides"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-mono cursor-pointer ${
              snapEnabled ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300" : "border-white/10 text-slate-400"
            }`}
          >
            <Magnet className="h-3 w-3" /> Snap
          </button>
          <button
            onClick={() => setAnimatePreview((a) => !a)}
            title="Play / Pause live SVG animations"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-mono cursor-pointer ${
              animatePreview ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "border-white/10 text-slate-400"
            }`}
          >
            {animatePreview ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {animatePreview ? "Motion On" : "Paused"}
          </button>
          <select
            value={Math.round(zoom * 100)}
            onChange={(e) => setZoom(Number(e.target.value) / 100)}
            className="rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1 text-[11px] font-mono text-slate-200"
          >
            {[50, 60, 72, 85, 100, 120].map((z) => <option key={z} value={z}>{z}%</option>)}
          </select>
          <button
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
          >
            <Code2 className="h-3.5 w-3.5 text-cyan-400" /> Auto Code
          </button>
          <button
            onClick={() => {
              setPublishedSlug(null);
              setPublishError("");
              setPublishOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-[#031510] hover:bg-emerald-300 cursor-pointer"
          >
            <Rocket className="h-3.5 w-3.5" /> Publish for Sale
          </button>
        </div>
      </div>

      {/* 3-PANE FIGMA/CANVA WORKSPACE */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT RAIL */}
        <aside className="flex h-full w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0a1016]">
          <div className="grid grid-cols-4 gap-1 border-b border-white/[0.08] p-1.5">
            {(
              [
                ["elements", Shapes, "Add"],
                ["logos", Sparkles, "Logos"],
                ["presets", LayoutTemplate, "Skins"],
                ["layers", Layers, "Layers"],
              ] as const
            ).map(([k, Icon, lbl]) => (
              <button
                key={k}
                onClick={() => setLeftTab(k)}
                className={`flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-semibold cursor-pointer ${
                  leftTab === k ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/35" : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            {leftTab === "elements" && (
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  ["heading", Type, "Heading", "Gradient title"],
                  ["text", Type, "Text Label", "Live {{vars}}"],
                  ["typing", Terminal, "Typing Role", "Animated loop"],
                  ["image", ImageIcon, "Photo / Avatar", "Upload or GH"],
                  ["rect", Square, "Glass Card", "Fill & gradient"],
                  ["circle", Circle, "Glow Orb", "Gradient orb"],
                  ["pill", Minus, "Pill Shape", "CTA / badge"],
                  ["divider", Minus, "PCB Divider", "Moving packet"],
                  ["stat", BarChart3, "KPI Stat", "Live metric"],
                  ["lang_bar", BarChart3, "Lang Bar", "Auto colors"],
                  ["repo", FolderGit2, "Repo Card", "Sprite + stars"],
                  ["city", Sparkles, "3D City", "Voxel skyline"],
                  ["snake", Waves, "Snake Grid", "Sweep speed"],
                ].map(([kind, Icon, title, sub]) => {
                  const Ico = Icon as typeof Type;
                  return (
                    <button
                      key={String(kind)}
                      onClick={() => addNode(String(kind))}
                      className="flex flex-col items-start rounded-lg border border-white/10 bg-[#0d151d] p-2 text-left hover:border-emerald-400/45 hover:bg-emerald-500/10 cursor-pointer"
                    >
                      <div className="flex w-full justify-between">
                        <Ico className="h-3.5 w-3.5 text-emerald-400" />
                        <Plus className="h-3 w-3 text-slate-500" />
                      </div>
                      <span className="mt-1.5 text-[11px] font-semibold text-white">{String(title)}</span>
                      <span className="text-[9px] text-slate-400">{String(sub)}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {leftTab === "logos" && (
              <div>
                <p className="mb-2 text-[10px] text-slate-400">
                  Click any logo to drop onto canvas. Switch between <b>Logo Only</b>, <b>Text Only</b>, or <b>Logo+Text</b> in the Inspector!
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {TECH_LOGOS.map((lg) => (
                    <button
                      key={lg.id}
                      onClick={() => addNode("tech", lg.id)}
                      className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0d151d] px-2 py-2 text-left hover:border-cyan-400/50 cursor-pointer"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" className="shrink-0" dangerouslySetInnerHTML={{ __html: lg.paths(lg.defaultColor) }} />
                      <span className="truncate text-[10.5px] font-mono text-white">{lg.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {leftTab === "presets" && (
              <div className="space-y-2">
                <p className="text-[10px] text-slate-400">
                  Every preset loads as <b>individual atomic layers</b> — click any text, avatar, icon, card, or orb to modify freely.
                </p>
                {(
                  [
                    ["cyber-console", "Cyber Console (30+ layers)", "Emerald CRT · Avatar · City · Snake"],
                    ["aurora-studio", "Aurora Studio (30+ layers)", "Indigo / Cyan gradients"],
                    ["pcb-hardware", "Solder Mask PCB (30+ layers)", "Gold & green IoT board"],
                    ["blank", "Blank Canvas", "Start from scratch freely"],
                  ] as const
                ).map(([key, title, sub]) => (
                  <button
                    key={key}
                    onClick={() => {
                      const preset = buildAtomicPreset(key);
                      commit(preset);
                      setSelectedId(preset.nodes[0]?.id ?? null);
                    }}
                    className="w-full rounded-xl border border-white/10 bg-[#0d151d] p-3 text-left hover:border-emerald-400/50 cursor-pointer"
                  >
                    <div className="text-xs font-bold text-white">{title}</div>
                    <div className="mt-0.5 text-[10px] text-slate-400">{sub}</div>
                  </button>
                ))}
              </div>
            )}

            {leftTab === "layers" && (
              <div className="space-y-1">
                {[...scene.nodes].reverse().map((n) => {
                  const active = n.id === selectedId;
                  return (
                    <div
                      key={n.id}
                      onClick={() => setSelectedId(n.id)}
                      className={`flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] cursor-pointer ${
                        active ? "border-emerald-400/60 bg-emerald-500/10 text-white" : "border-white/[0.06] bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]"
                      }`}
                    >
                      <span className={`flex-1 truncate ${!n.visible ? "opacity-40 line-through" : ""}`}>{n.name}</span>
                      <button onClick={(e) => { e.stopPropagation(); moveLayer(n.id, 1); }} className="text-slate-500 hover:text-white cursor-pointer" title="Bring forward"><ArrowUp className="h-3 w-3" /></button>
                      <button onClick={(e) => { e.stopPropagation(); moveLayer(n.id, -1); }} className="text-slate-500 hover:text-white cursor-pointer" title="Send backward"><ArrowDown className="h-3 w-3" /></button>
                      <button onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, locked: !x.locked } as SceneNode : x) })); }} className="text-slate-500 hover:text-amber-300 cursor-pointer" title="Lock">
                        {n.locked ? <Lock className="h-3 w-3 text-amber-400" /> : <Unlock className="h-3 w-3" />}
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setScene((p) => ({ ...p, nodes: p.nodes.map((x) => x.id === n.id ? { ...x, visible: !x.visible } as SceneNode : x) })); }} className="text-slate-500 hover:text-emerald-300 cursor-pointer" title="Show/Hide">
                        {n.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER INTERACTIVE ATOMIC CANVAS */}
        <main
          ref={mainRef}
          className="studio-dots flex-1 overflow-auto p-10"
          onClick={() => setSelectedId(null)}
        >
          <div className="mx-auto flex justify-center">
            <div
              style={{
                width: Math.round(scene.canvas.width * zoom),
                height: Math.round(scene.canvas.height * zoom),
              }}
              className="relative shrink-0"
            >
              <div
                style={{
                  width: scene.canvas.width,
                  height: scene.canvas.height,
                  transform: `scale(${zoom})`,
                  transformOrigin: "top left",
                }}
                className="relative shadow-2xl"
              >
                {/* Live Compiled Atomic SVG (exact 1:1 GitHub output!) */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={svgDataUri}
                  alt="Live Atomic Skin Canvas"
                  draggable={false}
                  className="pointer-events-none block h-full w-full select-none"
                />

                {/* Smart Magnetic Snap Guides */}
                {guides.x !== null && (
                  <div
                    style={{ left: guides.x, top: 0, bottom: 0 }}
                    className="pointer-events-none absolute z-40 w-[1.5px] bg-pink-500"
                  />
                )}
                {guides.y !== null && (
                  <div
                    style={{ top: guides.y, left: 0, right: 0 }}
                    className="pointer-events-none absolute z-40 h-[1.5px] bg-cyan-400"
                  />
                )}

                {/* Transparent Hit-Boxes + Drag + 8-Point Resize Handles for Every Single Atomic Element */}
                {scene.nodes.map((node, idx) => {
                  if (!node.visible) return null;
                  const active = node.id === selectedId;
                  return (
                    <div
                      key={node.id}
                      style={{
                        left: node.x,
                        top: node.y,
                        width: node.width,
                        height: node.height,
                        zIndex: active ? 30 : idx + 2,
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(node.id);
                      }}
                      onPointerDown={(e) => {
                        e.stopPropagation();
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
                        node.locked ? "cursor-not-allowed" : "cursor-move"
                      } ${
                        active
                          ? "ring-2 ring-emerald-400"
                          : "hover:ring-1 hover:ring-cyan-400/60"
                      }`}
                    >
                      {active && (
                        <>
                          {/* Floating Figma-style label + actions */}
                          <div className="absolute -top-7 left-0 flex items-center gap-1 whitespace-nowrap rounded-md border border-emerald-400/60 bg-[#070b0f]/95 px-2 py-0.5 font-mono text-[10px] text-emerald-300 shadow">
                            <span className="font-bold text-white">{node.name}</span>
                            <span className="text-slate-400">
                              {Math.round(node.x)},{Math.round(node.y)} · {Math.round(node.width)}×{Math.round(node.height)}
                            </span>
                            <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); duplicateNode(node.id); }} className="ml-1 rounded p-0.5 hover:bg-white/10 cursor-pointer" title="Duplicate (Ctrl+D)"><Copy className="h-3 w-3" /></button>
                            <button onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); deleteNode(node.id); }} className="rounded p-0.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer" title="Delete"><Trash2 className="h-3 w-3" /></button>
                          </div>

                          {/* 8 Resize Handles */}
                          {!node.locked &&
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
                                className="absolute h-2.5 w-2.5 rounded-sm border border-[#031510] bg-emerald-400 shadow"
                              />
                            ))}
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT GRANULAR INSPECTOR */}
        <ProInspector
          node={selectedNode}
          canvas={scene.canvas}
          activeTab={inspectorTab}
          onTabChange={setInspectorTab}
          onUpdateNode={updateNode}
          onUpdateCanvas={updateCanvas}
          onDeleteNode={() => selectedId && deleteNode(selectedId)}
        />
      </div>

      {/* Export Code Modal */}
      <ReadmeExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        skinName={skinName}
        readmeCode={readmeCode}
        svgCode={compiledSvg}
        jsonCode={JSON.stringify(scene, null, 2)}
      />

      {/* Publish for Sale Modal */}
      {publishOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0c1218] p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Publish Atomic Design for Sale</h3>
                <p className="text-xs text-slate-400">Saves every layer, gradient, font, logo &amp; animation speed live to the Marketplace.</p>
              </div>
              <button onClick={() => setPublishOpen(false)} aria-label="Close" className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {publishedSlug ? (
              <div className="mt-5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h4 className="mt-2 font-bold text-white">Published Live!</h4>
                <p className="mt-1 text-xs text-slate-300">Your custom atomic skin <code>/skins/{publishedSlug}</code> is now live.</p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link href={`/skins/${encodeURIComponent(publishedSlug)}`} className="rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-[#031510]">View Listing</Link>
                  <Link href="/" className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white">Marketplace</Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <input value={skinName} onChange={(e) => setSkinName(e.target.value)} placeholder="Skin name" className="w-full rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 text-sm text-white" />
                <textarea rows={2} value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder="Description" className="w-full rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 text-xs text-white" />
                <div className="grid grid-cols-2 gap-3">
                  <select value={category} onChange={(e) => setCategory(e.target.value as SkinRecord["category"])} className="rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 text-xs text-white">
                    <option value="Terminal">Terminal</option><option value="Studio">Studio</option><option value="Hardware">Hardware</option><option value="Minimal">Minimal</option><option value="Custom">Custom</option>
                  </select>
                  <input type="number" min="0" step="0.50" value={priceDollars} onChange={(e) => setPriceDollars(e.target.value)} className="rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 font-mono text-xs text-white" placeholder="Price USD" />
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
