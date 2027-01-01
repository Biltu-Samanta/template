import { studioFetch } from "@/lib/api-fetch";
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/StudioLink";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  Box,
  CheckCircle2,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FolderGit2,
  GripVertical,
  LayoutGrid,
  Minus,
  Moon,
  MousePointer2,
  Plus,
  Redo2,
  Rocket,
  Search,
  Sparkles,
  Sun,
  Terminal,
  Trash2,
  Type,
  Undo2,
  Waves,
  X,
} from "lucide-react";
import type {
  BlockType,
  CanvasBlock,
  GitHubProfileData,
  SkinRecord,
  SkinTheme,
  ThemePalette,
} from "@/types/skin";
import {
  blockIntrinsicHeight,
  compileBlockSvg,
  compileFullSkinSvg,
  compileReadmeMarkdown,
} from "@/lib/svg-compiler";
import { ReadmeExportModal } from "@/components/ReadmeExportModal";
import { PropertyInspector } from "./PropertyInspector";

const BLOCK_LIBRARY: { type: BlockType; label: string; icon: typeof Terminal; desc: string }[] = [
  { type: "hero", label: "Hero Terminal", icon: Terminal, desc: "tmux + avatar + typing" },
  { type: "nav_pills", label: "Nav Pills", icon: LayoutGrid, desc: "Clickable link chips" },
  { type: "divider", label: "PCB Divider", icon: Minus, desc: "Animated circuit trace" },
  { type: "hud", label: "Telemetry HUD", icon: BarChart3, desc: "4 KPI tiles + langs" },
  { type: "projects", label: "Projects 2×2", icon: FolderGit2, desc: "Live repos + sprites" },
  { type: "stack", label: "Tech Stack", icon: Box, desc: "Grouped skill chips" },
  { type: "city", label: "3D City", icon: Sparkles, desc: "Isometric commit skyline" },
  { type: "snake", label: "Commit Snake", icon: Waves, desc: "Sweeping neon snake" },
  { type: "custom_text", label: "Custom Banner", icon: Type, desc: "Free text + CTA button" },
  { type: "footer", label: "Signal Footer", icon: Waves, desc: "Animated oscilloscope" },
];

function createNewBlock(type: BlockType, yOffset: number): CanvasBlock {
  const id = `blk-${type}-${Math.random().toString(36).slice(2, 7)}`;
  const defaults: Record<BlockType, CanvasBlock["props"]> = {
    hero: {
      badge: "ONLINE · BUILDING",
      typingRoles: ["Backend Engineer", "Full-Stack Developer", "AI Explorer"],
      avatarStyle: "photo",
      showWindowDots: true,
      buildingText: "Building cool open-source tools",
      missionText: "Ship clean, scalable software",
    },
    nav_pills: {
      align: "center",
      links: [
        { label: "Repositories", url: "https://github.com", primary: true },
        { label: "Portfolio", url: "https://github.com" },
      ],
    },
    divider: { accent: "primary" },
    hud: { title: "TELEMETRY.HUD", subtitle: "LIVE GITHUB METRICS" },
    projects: { title: "SELECTED PROJECTS", subtitle: "Live metadata & procedural sprites" },
    stack: {
      title: "STACK.ARCHITECTURE",
      subtitle: "Core tools & languages",
      stackTags: ["TypeScript", "Next.js", "Python", "Docker", "PostgreSQL", "IoT / C++"],
    },
    city: { title: "CONTRIBUTION.CITY", subtitle: "52-week isometric voxel skyline" },
    pond: { title: "CONTRIBUTION.POND", subtitle: "Realistic koi sized by daily commits" },
    snake: { title: "SNAKE.STREAM", subtitle: "Animated sweep across commits" },
    custom_text: {
      title: "Available for Collaborations & Internships",
      subtitle: "Let's build reliable backend systems, full-stack products & AI workflows.",
      ctaText: "Get in touch",
      align: "center",
      fontSize: 21,
      height: 120,
    },
    footer: { title: "BUILT WITH GITSKIN STUDIO", subtitle: "Drag, drop, compile & ship" },
  };
  const label = BLOCK_LIBRARY.find((b) => b.type === type)?.label || type;
  return {
    id,
    type,
    label,
    visible: true,
    x: 0,
    y: yOffset,
    width: 860,
    props: defaults[type],
  };
}

export function SkinBuilder({
  initialSkin,
  initialStats,
  isNew = false,
}: {
  initialSkin: SkinRecord;
  initialStats: GitHubProfileData;
  isNew?: boolean;
}) {
  const [skinId, setSkinId] = useState<string | undefined>(isNew ? undefined : initialSkin.id);
  const [skinName, setSkinName] = useState(isNew ? `${initialSkin.name} Remix` : initialSkin.name);
  const [tagline, setTagline] = useState(initialSkin.tagline);
  const [category, setCategory] = useState<SkinRecord["category"]>(initialSkin.category);
  const [priceDollars, setPriceDollars] = useState((initialSkin.priceCents / 100).toFixed(2));
  const [featured, setFeatured] = useState(initialSkin.featured);
  const [layoutMode, setLayoutMode] = useState<"stack" | "free">(initialSkin.layoutMode);
  const [theme, setTheme] = useState<SkinTheme>(initialSkin.theme);
  const [blocks, setBlocks] = useState<CanvasBlock[]>(initialSkin.blocks);
  const [history, setHistory] = useState<{ blocks: CanvasBlock[]; theme: SkinTheme }[]>([]);
  const [future, setFuture] = useState<{ blocks: CanvasBlock[]; theme: SkinTheme }[]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(initialSkin.blocks[0]?.id ?? null);
  const [mode, setMode] = useState<"dark" | "light">("dark");
  const [zoom, setZoom] = useState(0.72);
  const [usernameInput, setUsernameInput] = useState(initialStats.username);
  const [stats, setStats] = useState<GitHubProfileData>(initialStats);
  const [loadingUser, setLoadingUser] = useState(false);

  // Drag reorder state (stack mode)
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropIndex, setDropIndex] = useState<number | null>(null);

  // Free canvas pointer drag state
  const freeDragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const [exportOpen, setExportOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  const selectedBlock = useMemo(
    () => blocks.find((b) => b.id === selectedId) ?? null,
    [blocks, selectedId]
  );

  function pushHistory(nextBlocks: CanvasBlock[], nextTheme: SkinTheme) {
    setHistory((h) => [...h.slice(-19), { blocks, theme }]);
    setFuture([]);
    setBlocks(nextBlocks);
    setTheme(nextTheme);
  }

  function undo() {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    if (!prev) return;
    setFuture((f) => [{ blocks, theme }, ...f]);
    setHistory((h) => h.slice(0, -1));
    setBlocks(prev.blocks);
    setTheme(prev.theme);
  }

  function redo() {
    if (future.length === 0) return;
    const nxt = future[0];
    if (!nxt) return;
    setHistory((h) => [...h, { blocks, theme }]);
    setFuture((f) => f.slice(1));
    setBlocks(nxt.blocks);
    setTheme(nxt.theme);
  }

  function addBlock(type: BlockType) {
    const nextY = blocks.reduce((max, b) => Math.max(max, b.y + blockIntrinsicHeight(b) + 14), 0);
    const created = createNewBlock(type, nextY);
    pushHistory([...blocks, created], theme);
    setSelectedId(created.id);
  }

  function updateBlock(patch: Partial<CanvasBlock> & { props?: Partial<CanvasBlock["props"]> }) {
    if (!selectedId) return;
    const next = blocks.map((b) =>
      b.id === selectedId
        ? { ...b, ...patch, props: patch.props ? { ...b.props, ...patch.props } : b.props }
        : b
    );
    setBlocks(next);
  }

  function updateTheme(patch: Partial<SkinTheme>) {
    setTheme((t) => ({ ...t, ...patch }));
  }

  function updatePalette(m: "dark" | "light", key: keyof ThemePalette, value: string) {
    setTheme((t) => ({
      ...t,
      [m]: { ...t[m], [key]: value },
    }));
  }

  function reorderBlock(from: number, to: number) {
    if (from === to || to < 0 || to >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    pushHistory(next, theme);
  }

  function duplicateBlock(id: string) {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const orig = blocks[idx];
    if (!orig) return;
    const copy: CanvasBlock = {
      ...orig,
      id: `blk-${orig.type}-${Math.random().toString(36).slice(2, 7)}`,
      label: `${orig.label} Copy`,
      x: orig.x + 20,
      y: orig.y + 30,
      props: {
        ...orig.props,
        ...(orig.props.typingRoles ? {typingRoles: [...orig.props.typingRoles]} : {}),
        ...(orig.props.links ? {links: orig.props.links.map((l) => ({ ...l }))} : {}),
        ...(orig.props.stackTags ? {stackTags: [...orig.props.stackTags]} : {}),
      },
    };
    const next = [...blocks];
    next.splice(idx + 1, 0, copy);
    pushHistory(next, theme);
    setSelectedId(copy.id);
  }

  function deleteBlock(id: string) {
    const next = blocks.filter((b) => b.id !== id);
    pushHistory(next, theme);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
  }

  async function loadGitHubUser(e?: React.FormEvent) {
    e?.preventDefault();
    const u = usernameInput.trim().replace(/^@/, "");
    if (!u) return;
    setLoadingUser(true);
    try {
      const res = await studioFetch(`/api/github/${encodeURIComponent(u)}`);
      if (res.ok) {
        const data = (await res.json()) as GitHubProfileData;
        setStats(data);
      }
    } finally {
      setLoadingUser(false);
    }
  }

  // Free canvas pointer dragging
  useEffect(() => {
    function onMove(ev: PointerEvent) {
      const drag = freeDragRef.current;
      if (!drag) return;
      const dx = (ev.clientX - drag.startX) / zoom;
      const dy = (ev.clientY - drag.startY) / zoom;
      const nx = Math.round((drag.origX + dx) / 10) * 10;
      const ny = Math.max(0, Math.round((drag.origY + dy) / 10) * 10);
      setBlocks((prev) => prev.map((b) => (b.id === drag.id ? { ...b, x: nx, y: ny } : b)));
    }
    function onUp() {
      freeDragRef.current = null;
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [zoom]);

  const originUrl = typeof window !== "undefined" ? window.location.origin : "http://127.0.0.1:3000";
  const slugPreview = publishedSlug || skinName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-") || "custom-skin";

  const fullSvg = useMemo(
    () => compileFullSkinSvg({ name: skinName, theme, blocks, layoutMode }, stats, mode),
    [skinName, theme, blocks, layoutMode, stats, mode]
  );

  const readmeCode = useMemo(
    () => compileReadmeMarkdown({ slug: slugPreview, name: skinName, blocks }, stats.username, originUrl),
    [slugPreview, skinName, blocks, stats.username, originUrl]
  );

  const jsonSchema = useMemo(
    () => JSON.stringify({ name: skinName, category, layoutMode, theme, blocks }, null, 2),
    [skinName, category, layoutMode, theme, blocks]
  );

  async function publishSkin(status: "published" | "draft") {
    setPublishing(true);
    setPublishError("");
    try {
      const priceCents = Math.max(0, Math.round((parseFloat(priceDollars) || 0) * 100));
      const res = await studioFetch("/api/skins", {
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
          layoutMode,
          theme,
          blocks,
        }),
      });
      const json = (await res.json()) as { skin?: SkinRecord; error?: string };
      if (!res.ok || !json.skin) {
        setPublishError(json.error || "Could not publish skin.");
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

  const freeHeight = Math.max(
    900,
    blocks.filter((b) => b.visible).reduce((m, b) => Math.max(m, b.y + blockIntrinsicHeight(b) + 60), 0)
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col overflow-hidden bg-[#070b0f]">
      {/* Top Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0a1016] px-4 py-2">
        <div className="flex items-center gap-2.5">
          <input
            value={skinName}
            onChange={(e) => setSkinName(e.target.value)}
            aria-label="Skin name"
            className="w-44 rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-sm font-bold text-white outline-none focus:border-emerald-400/60"
          />
          <form onSubmit={loadGitHubUser} className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1">
            <span className="font-mono text-xs text-emerald-400">@</span>
            <input
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              className="w-28 bg-transparent font-mono text-xs text-white outline-none"
              placeholder="username"
            />
            <button
              type="submit"
              disabled={loadingUser}
              className="rounded bg-white/10 p-1 text-slate-300 hover:text-white cursor-pointer"
              title="Fetch real GitHub profile data"
            >
              <Search className="h-3 w-3" />
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={undo}
            disabled={history.length === 0}
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            title="Undo"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="rounded-lg border border-white/10 p-1.5 text-slate-300 hover:bg-white/10 disabled:opacity-30 cursor-pointer"
            title="Redo"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>

          <div className="mx-1 h-5 w-px bg-white/10" />

          <button
            onClick={() => setLayoutMode(layoutMode === "stack" ? "free" : "stack")}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-mono font-semibold cursor-pointer ${
              layoutMode === "free"
                ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300"
                : "border-white/10 bg-white/5 text-slate-300"
            }`}
            title="Toggle between Stack Reorder and Canva Free X/Y Drag"
          >
            <MousePointer2 className="h-3.5 w-3.5" />
            {layoutMode === "free" ? "Free Canvas" : "Stack Drag"}
          </button>

          <button
            onClick={() => setMode(mode === "dark" ? "light" : "dark")}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10 cursor-pointer"
          >
            {mode === "dark" ? <Moon className="h-3.5 w-3.5 text-indigo-300" /> : <Sun className="h-3.5 w-3.5 text-amber-300" />}
            {mode === "dark" ? "Dark" : "Light"}
          </button>

          <select
            value={Math.round(zoom * 100)}
            onChange={(e) => setZoom(Number(e.target.value) / 100)}
            className="rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs font-mono text-slate-200 outline-none"
          >
            <option value={60}>60%</option>
            <option value={72}>72%</option>
            <option value={84}>84%</option>
            <option value={100}>100%</option>
          </select>

          <div className="mx-1 h-5 w-px bg-white/10" />

          <button
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
          >
            <Code2 className="h-3.5 w-3.5 text-cyan-400" />
            Auto Code
          </button>

          <button
            onClick={() => {
              setPublishedSlug(null);
              setPublishError("");
              setPublishOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3.5 py-1.5 text-xs font-bold text-[#031510] hover:bg-emerald-300 cursor-pointer"
          >
            <Rocket className="h-3.5 w-3.5" />
            Publish for Sale
          </button>
        </div>
      </div>

      {/* 3-Pane Studio Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* LEFT: Elements Library & Layers */}
        <aside className="flex h-full w-60 shrink-0 flex-col border-r border-white/[0.08] bg-[#0a1016]">
          <div className="border-b border-white/[0.08] p-3">
            <div className="mb-2 text-[10px] font-mono uppercase tracking-wider text-emerald-400">
              + Drag / Add Elements
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {BLOCK_LIBRARY.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.type}
                    onClick={() => addBlock(item.type)}
                    className="flex flex-col items-start rounded-lg border border-white/10 bg-[#0d151d] p-2 text-left hover:border-emerald-400/45 hover:bg-emerald-500/10 transition cursor-pointer"
                  >
                    <div className="flex w-full items-center justify-between">
                      <Icon className="h-3.5 w-3.5 text-emerald-400" />
                      <Plus className="h-3 w-3 text-slate-500" />
                    </div>
                    <span className="mt-1.5 text-[11px] font-semibold text-white leading-tight">{item.label}</span>
                    <span className="text-[9px] text-slate-400 leading-tight">{item.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3">
            <div className="mb-2 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
              <span>Layers ({blocks.length})</span>
              <span className="text-cyan-400">{layoutMode}</span>
            </div>
            <div className="space-y-1.5">
              {blocks.map((blk, i) => {
                const active = blk.id === selectedId;
                return (
                  <div
                    key={blk.id}
                    draggable={layoutMode === "stack"}
                    onDragStart={() => setDragIndex(i)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDropIndex(i);
                    }}
                    onDrop={() => {
                      if (dragIndex !== null) reorderBlock(dragIndex, i);
                      setDragIndex(null);
                      setDropIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDropIndex(null);
                    }}
                    onClick={() => setSelectedId(blk.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs transition cursor-pointer ${
                      active
                        ? "border-emerald-400/55 bg-emerald-500/10 text-white"
                        : dropIndex === i
                          ? "border-cyan-400 bg-cyan-500/15 text-white"
                          : "border-white/[0.06] bg-white/[0.02] text-slate-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <GripVertical className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                    <span className={`flex-1 truncate font-medium ${!blk.visible ? "opacity-40 line-through" : ""}`}>
                      {blk.label}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        reorderBlock(i, i - 1);
                      }}
                      className="text-slate-500 hover:text-white cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        reorderBlock(i, i + 1);
                      }}
                      className="text-slate-500 hover:text-white cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setBlocks((prev) =>
                          prev.map((b) => (b.id === blk.id ? { ...b, visible: !b.visible } : b))
                        );
                      }}
                      className="text-slate-500 hover:text-emerald-300 cursor-pointer"
                      title="Show / Hide"
                    >
                      {blk.visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* CENTER: Live Canva-Style Drag-and-Drop Canvas */}
        <main
          className={`flex-1 overflow-auto px-6 pb-20 pt-12 ${mode === "dark" ? "studio-dots" : "studio-dots-light"}`}
          onClick={() => setSelectedId(null)}
        >
          <div className="mx-auto flex justify-center">
            <div
              style={{
                width: Math.round(892 * zoom),
                minHeight: layoutMode === "free" ? Math.round(freeHeight * zoom) : undefined,
              }}
              className="relative shrink-0"
            >
            <div
              style={{
                width: 892,
                transform: `scale(${zoom})`,
                transformOrigin: "top left",
                minHeight: layoutMode === "free" ? freeHeight : undefined,
                background: mode === "dark" ? theme.dark.canvasBg : theme.light.canvasBg,
              }}
              className={`relative rounded-2xl border border-white/15 p-4 shadow-2xl ${
                layoutMode === "stack" ? "space-y-3" : ""
              }`}
            >
              {blocks.map((blk, i) => {
                if (!blk.visible) return null;
                const active = blk.id === selectedId;
                const svg = compileBlockSvg(blk, theme, stats, mode);
                const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
                const posStyle: React.CSSProperties =
                  layoutMode === "free"
                    ? {
                        position: "absolute",
                        left: blk.x,
                        top: blk.y,
                        width: blk.width,
                        zIndex: active ? 20 : i + 1,
                      }
                    : { position: "relative", width: "100%" };

                return (
                  <div
                    key={blk.id}
                    style={posStyle}
                    draggable={layoutMode === "stack"}
                    onDragStart={() => setDragIndex(i)}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDropIndex(i);
                    }}
                    onDrop={() => {
                      if (dragIndex !== null) reorderBlock(dragIndex, i);
                      setDragIndex(null);
                      setDropIndex(null);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDropIndex(null);
                    }}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setSelectedId(blk.id);
                      if (layoutMode === "free") {
                        freeDragRef.current = {
                          id: blk.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: blk.x,
                          origY: blk.y,
                        };
                      }
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedId(blk.id);
                    }}
                    className={`group rounded-xl transition ${
                      layoutMode === "free" ? "cursor-move" : "cursor-grab active:cursor-grabbing"
                    } ${
                      active
                        ? "ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/20"
                        : dropIndex === i
                          ? "ring-2 ring-cyan-400"
                          : "hover:ring-1 hover:ring-emerald-400/50"
                    }`}
                  >
                    {/* Canva-style floating action pill on selection */}
                    <div
                      className={`absolute -top-7 right-2 z-30 flex items-center gap-1 rounded-lg border border-emerald-400/50 bg-[#070b0f]/95 px-2 py-1 text-[10px] font-mono text-emerald-300 shadow ${
                        active ? "flex" : "hidden group-hover:flex"
                      }`}
                    >
                      <span className="mr-1 text-slate-300">{blk.label}</span>
                      {layoutMode === "free" && (
                        <span className="mr-1 text-cyan-300">
                          ({blk.x},{blk.y})
                        </span>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateBlock(blk.id);
                        }}
                        className="rounded p-0.5 hover:bg-white/10 cursor-pointer"
                        title="Duplicate block"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteBlock(blk.id);
                        }}
                        className="rounded p-0.5 text-rose-300 hover:bg-rose-500/20 cursor-pointer"
                        title="Delete block"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={encoded}
                      alt={blk.label}
                      draggable={false}
                      className="pointer-events-none block h-auto w-full rounded-lg select-none"
                    />
                  </div>
                );
              })}

              {blocks.filter((b) => b.visible).length === 0 && (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/20 text-sm text-slate-400">
                  Add any block from the left Elements panel to start designing.
                </div>
              )}
            </div>
            </div>
          </div>
        </main>

        {/* RIGHT: Inspector & Global Theme */}
        <PropertyInspector
          selectedBlock={selectedBlock}
          theme={theme}
          mode={mode}
          onUpdateBlock={updateBlock}
          onUpdateTheme={updateTheme}
          onUpdatePalette={updatePalette}
        />
      </div>

      {/* Auto-Generated Code Export Modal */}
      <ReadmeExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        skinName={skinName}
        readmeCode={readmeCode}
        svgCode={fullSvg}
        jsonCode={jsonSchema}
      />

      {/* Publish for Sale Modal */}
      {publishOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#0c1218] p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Publish Skin to Marketplace</h3>
                <p className="text-xs text-slate-400">
                  Automatically compiles your design and lists it live for developers to preview &amp; buy.
                </p>
              </div>
              <button onClick={() => setPublishOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            {publishedSlug ? (
              <div className="mt-5 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h4 className="mt-2 text-base font-bold text-white">Listed Live on Marketplace!</h4>
                <p className="mt-1 text-xs text-slate-300">
                  Your skin <code className="text-emerald-300">{publishedSlug}</code> is now published with live SVG compilation.
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  <Link
                    href={`/skins/${encodeURIComponent(publishedSlug)}`}
                    className="rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-[#031510] hover:bg-emerald-300"
                  >
                    View Live Listing
                  </Link>
                  <Link
                    href="/"
                    className="rounded-xl border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Open Marketplace
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="text-xs text-slate-300">Listing Title</span>
                  <input
                    value={skinName}
                    onChange={(e) => setSkinName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 text-sm text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
                <label className="block">
                  <span className="text-xs text-slate-300">Short Tagline</span>
                  <textarea
                    rows={2}
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 text-xs text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-xs text-slate-300">Category</span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as SkinRecord["category"])}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 text-xs text-white outline-none"
                    >
                      <option value="Terminal">Terminal</option>
                      <option value="Studio">Studio</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Minimal">Minimal</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs text-slate-300">Price (USD — 0 for Free)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.50"
                      value={priceDollars}
                      onChange={(e) => setPriceDollars(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-[#060a0e] px-3 py-2 text-xs font-mono text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="accent-emerald-400"
                  />
                  Feature on top of Marketplace
                </label>

                {publishError && (
                  <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                    {publishError}
                  </p>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    disabled={publishing}
                    onClick={() => publishSkin("draft")}
                    className="flex-1 rounded-xl border border-white/15 bg-white/5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 disabled:opacity-50 cursor-pointer"
                  >
                    Save as Draft
                  </button>
                  <button
                    disabled={publishing}
                    onClick={() => publishSkin("published")}
                    className="flex-1 rounded-xl bg-emerald-400 py-2.5 text-xs font-bold text-[#031510] hover:bg-emerald-300 disabled:opacity-50 cursor-pointer"
                  >
                    {publishing ? "Publishing…" : "Publish Live for Sale"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
