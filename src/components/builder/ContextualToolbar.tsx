"use client";

import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  ImagePlus,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { FONT_OPTIONS, type SceneNode } from "@/types/scene";
import { TEXT_GRADIENT_PRESETS, gradientToCss } from "./studio-tokens";

interface Props {
  node: SceneNode | null;
  canvasWidth: number;
  onUpdateNode: (patch: Partial<SceneNode>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onOpenAnimate: () => void;
  onCenterH: () => void;
}

export function ContextualToolbar({
  node,
  onUpdateNode,
  onDuplicate,
  onDelete,
  onOpenAnimate,
  onCenterH,
}: Props) {
  function uploadPhoto(file: File | undefined) {
    if (!file || !node || node.type !== "image") return;
    if (file.size > 400_000) {
      alert("Please pick an image under 400 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onUpdateNode({ sourceMode: "custom_data", customDataUri: reader.result } as Partial<SceneNode>);
      }
    };
    reader.readAsDataURL(file);
  }

  if (!node) {
    return (
      <div className="flex h-11 shrink-0 items-center justify-center gap-2 border-b border-white/[0.06] bg-[#0e141b] px-4 text-xs text-slate-400">
        <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
        <span>
          Click any element to edit · <b className="text-slate-200">Double-click text</b> to type directly · Drag elements from the left panel onto the canvas
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-1.5 border-b border-white/[0.08] bg-[#101720] px-2.5 py-1.5">
      <div className="flex flex-wrap items-center gap-1">
        <span className="max-w-[96px] truncate rounded-md bg-white/[0.06] px-1.5 py-1 text-[10px] font-semibold text-emerald-300" title={node.name}>
          {node.name}
        </span>

        {/* TEXT quick bar */}
        {node.type === "text" && (
          <>
            <select
              value={node.fontFamily}
              onChange={(e) => onUpdateNode({ fontFamily: e.target.value } as Partial<SceneNode>)}
              className="h-7 max-w-[116px] truncate rounded-lg border border-white/10 bg-[#080d12] px-1.5 text-[11px] text-white outline-none hover:border-white/25"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.label} value={f.value}>{f.label}</option>
              ))}
            </select>

            <div className="flex h-7 items-center rounded-lg border border-white/10 bg-[#080d12]">
              <button
                onClick={() => onUpdateNode({ fontSize: Math.max(8, node.fontSize - 2) } as Partial<SceneNode>)}
                className="px-1.5 text-slate-300 hover:text-white cursor-pointer"
                title="Decrease size"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-8 text-center font-mono text-[11px] font-semibold text-white">
                {node.fontSize}
              </span>
              <button
                onClick={() => onUpdateNode({ fontSize: Math.min(72, node.fontSize + 2) } as Partial<SceneNode>)}
                className="px-1.5 text-slate-300 hover:text-white cursor-pointer"
                title="Increase size"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            <button
              onClick={() =>
                onUpdateNode({ fontWeight: node.fontWeight >= 700 ? 500 : 800 } as Partial<SceneNode>)
              }
              className={`flex h-7 w-7 items-center justify-center rounded-lg border cursor-pointer ${
                node.fontWeight >= 700
                  ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                  : "border-white/10 bg-[#080d12] text-slate-300"
              }`}
              title="Toggle Bold"
            >
              <Bold className="h-3.5 w-3.5" />
            </button>

            <label
              title="Text Color"
              className="flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#080d12] px-1.5"
            >
              <span className="text-[11px] font-bold text-white">A</span>
              <input
                type="color"
                value={node.textColor.slice(0, 7)}
                onChange={(e) => onUpdateNode({ textColor: e.target.value, textGradient: null } as Partial<SceneNode>)}
                className="h-4 w-4 cursor-pointer rounded border border-white/25 bg-transparent"
              />
            </label>

            <div className="flex items-center gap-1 pl-0.5">
              {TEXT_GRADIENT_PRESETS.slice(0, 3).map((gp) => (
                <button
                  key={gp.id}
                  onClick={() => onUpdateNode({ textGradient: gp.spec } as Partial<SceneNode>)}
                  title={`Text gradient: ${gp.name}`}
                  style={{ background: gradientToCss(gp.spec) }}
                  className="h-5 w-5 rounded-full border border-white/30 cursor-pointer hover:scale-110 transition"
                />
              ))}
            </div>

            <div className="flex h-7 items-center overflow-hidden rounded-lg border border-white/10 bg-[#080d12]">
              {(
                [
                  ["left", AlignLeft],
                  ["center", AlignCenter],
                  ["right", AlignRight],
                ] as const
              ).map(([al, Icon]) => (
                <button
                  key={al}
                  onClick={() => onUpdateNode({ align: al } as Partial<SceneNode>)}
                  className={`flex h-full w-7 items-center justify-center cursor-pointer ${
                    node.align === al ? "bg-emerald-500/20 text-emerald-300" : "text-slate-400 hover:text-white"
                  }`}
                  title={`Align ${al}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </>
        )}

        {/* TECH BADGE quick bar */}
        {node.type === "tech_badge" && (
          <>
            <div className="flex h-7 overflow-hidden rounded-lg border border-white/10 bg-[#080d12]">
              {(
                [
                  ["both", "Logo + Text"],
                  ["logo", "Logo Only"],
                  ["text", "Text Only"],
                ] as const
              ).map(([dm, label]) => (
                <button
                  key={dm}
                  onClick={() => {
                    const nextW =
                      dm === "logo"
                        ? Math.max(38, node.height + 6)
                        : dm === "text"
                          ? Math.max(74, Math.round(node.label.length * node.fontSize * 0.72 + 26))
                          : Math.max(96, Math.round(node.label.length * node.fontSize * 0.68 + node.iconSize + node.gap + 28));
                    onUpdateNode({ displayMode: dm, width: nextW } as Partial<SceneNode>);
                  }}
                  className={`px-2.5 text-[11px] font-medium cursor-pointer transition ${
                    node.displayMode === dm
                      ? "bg-emerald-400 text-[#031510] font-bold"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <label className="flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-[#080d12] px-2 text-[11px] text-slate-300">
              Icon
              <input
                type="color"
                value={node.iconColor.slice(0, 7)}
                onChange={(e) => onUpdateNode({ iconColor: e.target.value } as Partial<SceneNode>)}
                className="h-4 w-4 cursor-pointer rounded border border-white/25 bg-transparent"
              />
            </label>
          </>
        )}

        {/* IMAGE quick bar */}
        {node.type === "image" && (
          <>
            <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2.5 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/30">
              <ImagePlus className="h-3.5 w-3.5" />
              Replace Photo
              <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
            </label>
            <button
              onClick={() =>
                onUpdateNode({ borderRadius: node.borderRadius > 40 ? 12 : Math.round(node.width / 2) } as Partial<SceneNode>)
              }
              className="h-7 rounded-lg border border-white/10 bg-[#080d12] px-2.5 text-[11px] text-slate-200 hover:border-white/25 cursor-pointer"
            >
              {node.borderRadius > 40 ? "Rounded Square" : "Make Circle"}
            </button>
            <button
              onClick={() => onUpdateNode({ sourceMode: "github_avatar", customDataUri: null } as Partial<SceneNode>)}
              className="h-7 rounded-lg border border-white/10 bg-[#080d12] px-2.5 text-[11px] text-slate-200 hover:border-white/25 cursor-pointer"
            >
              Use GH Avatar
            </button>
          </>
        )}

        {/* SHAPE / CARD quick fill */}
        {(node.type === "shape" || node.type === "stat_card" || node.type === "repo_card") && (
          <label className="flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#080d12] px-2 text-[11px] text-slate-300">
            Fill
            <input
              type="color"
              value={node.fill.color.startsWith("#") ? node.fill.color.slice(0, 7) : "#0b1516"}
              onChange={(e) =>
                onUpdateNode({ fill: { ...node.fill, kind: "solid", color: e.target.value } })
              }
              className="h-4 w-4 cursor-pointer rounded border border-white/25 bg-transparent"
            />
          </label>
        )}

        {/* Common Actions */}
        <div className="mx-1 h-4 w-px bg-white/10" />
        <button
          onClick={onOpenAnimate}
          className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold cursor-pointer ${
            node.animation.preset !== "none"
              ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-200"
              : "border-white/10 bg-[#080d12] text-slate-300 hover:text-white"
          }`}
        >
          <Zap className="h-3 w-3" />
          {node.animation.preset !== "none" ? `${node.animation.preset} · ${node.animation.duration}s` : "Animate"}
        </button>
        <button
          onClick={onCenterH}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#080d12] text-slate-300 hover:text-white cursor-pointer"
          title="Center Horizontally"
        >
          <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={onDuplicate}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-[#080d12] text-slate-200 hover:bg-white/10 cursor-pointer"
          title="Duplicate (Ctrl+D)"
          aria-label="Duplicate"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/15 text-rose-200 hover:bg-rose-500/30 cursor-pointer"
          title="Delete (Del)"
          aria-label="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
