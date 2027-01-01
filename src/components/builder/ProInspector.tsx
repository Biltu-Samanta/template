"use client";

import { useState } from "react";
import {
  ImagePlus,
  LayoutTemplate,
  Palette,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  Zap,
} from "lucide-react";
import {
  FONT_OPTIONS,
  type AnimationEasing,
  type AnimationPreset,
  type FillSpec,
  type GradientSpec,
  type SceneCanvasConfig,
  type SceneNode,
} from "@/types/scene";
import { TECH_LOGOS } from "@/lib/tech-logos";

interface Props {
  node: SceneNode | null;
  canvas: SceneCanvasConfig;
  activeTab: "content" | "style" | "motion" | "canvas";
  onTabChange: (tab: "content" | "style" | "motion" | "canvas") => void;
  onUpdateNode: (patch: Partial<SceneNode>) => void;
  onUpdateCanvas: (patch: Partial<SceneCanvasConfig>) => void;
  onDeleteNode: () => void;
}

const ANIM_PRESETS: { value: AnimationPreset; label: string }[] = [
  { value: "none", label: "None (Static)" },
  { value: "pulse", label: "Pulse" },
  { value: "float", label: "Float Vertical" },
  { value: "glow", label: "Soft Glow" },
  { value: "blink", label: "Cursor Blink" },
  { value: "fade_in", label: "Fade In" },
  { value: "slide_up", label: "Slide Up" },
  { value: "bounce", label: "Bounce" },
  { value: "spin", label: "Slow Spin" },
  { value: "wave", label: "Wave Drift" },
];

const EASINGS: AnimationEasing[] = ["ease-in-out", "linear", "ease", "ease-out", "steps(2, start)"];

const VARS = ["{{displayName}}", "{{username}}", "{{contributions}}", "{{repos}}", "{{stars}}", "{{bestStreak}}", "{{topLang}}"];

function FillEditor({
  label,
  fill,
  onChange,
  allowNone = true,
}: {
  label: string;
  fill: FillSpec;
  onChange: (next: FillSpec) => void;
  allowNone?: boolean;
}) {
  const kinds: FillSpec["kind"][] = allowNone ? ["none", "solid", "gradient"] : ["solid", "gradient"];
  const updateStop = (idx: number, patch: Partial<{ color: string; offset: number }>) => {
    const stops = [...fill.gradient.stops];
    stops[idx] = { ...stops[idx], ...patch };
    onChange({ ...fill, gradient: { ...fill.gradient, stops } });
  };

  return (
    <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">{label}</span>
        <div className="flex gap-1">
          {kinds.map((k) => (
            <button
              key={k}
              onClick={() => onChange({ ...fill, kind: k })}
              className={`rounded px-2 py-0.5 text-[10px] font-mono uppercase cursor-pointer ${
                fill.kind === k
                  ? "bg-emerald-400 text-[#031510] font-bold"
                  : "bg-white/5 text-slate-400 hover:text-white"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {fill.kind === "solid" && (
        <label className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5">
          <span className="font-mono text-[11px] text-slate-300">{fill.color}</span>
          <input
            type="color"
            value={fill.color.startsWith("#") && fill.color.length >= 7 ? fill.color.slice(0, 7) : "#34d399"}
            onChange={(e) => onChange({ ...fill, color: e.target.value })}
            className="h-5 w-7 cursor-pointer rounded border border-white/30 bg-transparent"
          />
        </label>
      )}

      {fill.kind === "gradient" && (
        <div className="space-y-2">
          <div className="flex gap-1">
            {(["linear", "radial"] as const).map((t) => (
              <button
                key={t}
                onClick={() => onChange({ ...fill, gradient: { ...fill.gradient, type: t } })}
                className={`flex-1 rounded border py-1 text-[10px] font-mono uppercase cursor-pointer ${
                  fill.gradient.type === t
                    ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300"
                    : "border-white/10 bg-white/5 text-slate-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          {fill.gradient.type === "linear" && (
            <label className="block">
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Angle</span>
                <span className="font-mono">{fill.gradient.angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={fill.gradient.angle}
                onChange={(e) =>
                  onChange({ ...fill, gradient: { ...fill.gradient, angle: Number(e.target.value) } })
                }
                className="w-full accent-cyan-400"
              />
            </label>
          )}
          <div className="space-y-1">
            {fill.gradient.stops.map((st, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={st.color.slice(0, 7)}
                  onChange={(e) => updateStop(idx, { color: e.target.value })}
                  className="h-5 w-6 cursor-pointer rounded border border-white/30 bg-transparent shrink-0"
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={st.offset}
                  onChange={(e) => updateStop(idx, { offset: Number(e.target.value) })}
                  className="flex-1 accent-emerald-400"
                />
                <span className="w-8 text-right font-mono text-[10px] text-slate-400">{st.offset}%</span>
                {fill.gradient.stops.length > 2 && (
                  <button
                    onClick={() =>
                      onChange({
                        ...fill,
                        gradient: {
                          ...fill.gradient,
                          stops: fill.gradient.stops.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="text-slate-500 hover:text-rose-400 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            ))}
          </div>
          {fill.gradient.stops.length < 4 && (
            <button
              onClick={() =>
                onChange({
                  ...fill,
                  gradient: {
                    ...fill.gradient,
                    stops: [...fill.gradient.stops, { color: "#818cf8", offset: 50 }].sort(
                      (a, b) => a.offset - b.offset
                    ),
                  },
                })
              }
              className="w-full rounded-lg border border-dashed border-white/15 py-1 text-[10px] font-mono text-slate-300 hover:border-cyan-400/50 cursor-pointer"
            >
              + Add Color Stop
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function ColorRow({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5">
      <span className="text-[11px] text-slate-300 truncate">{label}</span>
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[9.5px] text-slate-500">{value}</span>
        <input
          type="color"
          value={value.startsWith("#") && value.length >= 7 ? value.slice(0, 7) : "#34d399"}
          onChange={(e) => onChange(e.target.value)}
          className="h-5 w-6 cursor-pointer rounded border border-white/30 bg-transparent"
        />
      </div>
    </label>
  );
}

export function ProInspector({ node, canvas, activeTab: tab, onTabChange: setTab, onUpdateNode, onUpdateCanvas, onDeleteNode }: Props) {

  function handleImageUpload(file: File | undefined) {
    if (!file || !node || node.type !== "image") return;
    if (file.size > 400_000) {
      alert("Please choose an image under 400 KB so GitHub renders the SVG fast.");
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

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-white/[0.08] bg-[#0a1016]">
      <div className="grid grid-cols-4 gap-1 border-b border-white/[0.08] p-1.5">
        {(
          [
            ["content", Type, "Edit"],
            ["style", Palette, "Style"],
            ["motion", Zap, "Motion"],
            ["canvas", LayoutTemplate, "Canvas"],
          ] as const
        ).map(([key, Icon, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-semibold cursor-pointer transition ${
              tab === key
                ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/40"
                : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {tab === "canvas" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[10px] font-mono text-slate-400">Canvas W</span>
                <input
                  type="number"
                  min={420}
                  max={1200}
                  value={canvas.width}
                  onChange={(e) => onUpdateCanvas({ width: Math.max(420, Math.min(1200, Number(e.target.value) || 860)) })}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 font-mono text-xs text-white"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-mono text-slate-400">Canvas H</span>
                <input
                  type="number"
                  min={220}
                  max={2400}
                  value={canvas.height}
                  onChange={(e) => onUpdateCanvas({ height: Math.max(220, Math.min(2400, Number(e.target.value) || 1484)) })}
                  className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 font-mono text-xs text-white"
                />
              </label>
            </div>

            <FillEditor
              label="Canvas Background"
              fill={canvas.background}
              allowNone={false}
              onChange={(background) => onUpdateCanvas({ background })}
            />

            <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5">
              <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">Border &amp; Radius</div>
              <label className="block">
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Corner Radius</span>
                  <span className="font-mono">{canvas.borderRadius}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={canvas.borderRadius}
                  onChange={(e) => onUpdateCanvas({ borderRadius: Number(e.target.value) })}
                  className="w-full accent-emerald-400"
                />
              </label>
              <ColorRow label="Border Color" value={canvas.borderColor} onChange={(borderColor) => onUpdateCanvas({ borderColor })} />
            </div>

            <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5">
              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer">
                <span>Show Micro-Grid</span>
                <input type="checkbox" checked={canvas.showGrid} onChange={(e) => onUpdateCanvas({ showGrid: e.target.checked })} className="accent-emerald-400" />
              </label>
              {canvas.showGrid && (
                <>
                  <ColorRow label="Grid Color" value={canvas.gridColor} onChange={(gridColor) => onUpdateCanvas({ gridColor })} />
                  <label className="block">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>Grid Opacity</span>
                      <span className="font-mono">{Math.round(canvas.gridOpacity * 100)}%</span>
                    </div>
                    <input type="range" min={0} max={0.6} step={0.02} value={canvas.gridOpacity} onChange={(e) => onUpdateCanvas({ gridOpacity: Number(e.target.value) })} className="w-full accent-emerald-400" />
                  </label>
                </>
              )}
              <label className="flex items-center justify-between text-xs text-slate-200 cursor-pointer pt-1">
                <span>CRT Scanlines</span>
                <input type="checkbox" checked={canvas.showScanlines} onChange={(e) => onUpdateCanvas({ showScanlines: e.target.checked })} className="accent-emerald-400" />
              </label>
              {canvas.showScanlines && (
                <label className="block">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Scanline Opacity</span>
                    <span className="font-mono">{Math.round(canvas.scanlineOpacity * 1000) / 10}%</span>
                  </div>
                  <input type="range" min={0.01} max={0.14} step={0.005} value={canvas.scanlineOpacity} onChange={(e) => onUpdateCanvas({ scanlineOpacity: Number(e.target.value) })} className="w-full accent-emerald-400" />
                </label>
              )}
            </div>

            <div className="space-y-2 rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] p-2.5">
              <div className="flex justify-between text-[11px] font-semibold text-emerald-300">
                <span>Global Motion Speed</span>
                <span className="font-mono">{canvas.globalAnimationSpeed.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={3.0}
                step={0.05}
                value={canvas.globalAnimationSpeed}
                onChange={(e) => onUpdateCanvas({ globalAnimationSpeed: Number(e.target.value) })}
                className="w-full accent-emerald-400"
              />
              <p className="text-[10px] text-slate-400">Scales every SVG animation speed across the entire skin simultaneously.</p>
            </div>
          </div>
        ) : !node ? (
          <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
            <SlidersHorizontal className="mx-auto mb-2 h-6 w-6 text-emerald-400/60" />
            Click any tiny element on the canvas (title, photo, logo, badge, stat, card, divider, orb) to edit its typography, colors, gradient, image, or animation speed.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="text-[9.5px] font-mono uppercase tracking-wider text-emerald-400">{node.type} layer</div>
                <input
                  value={node.name}
                  onChange={(e) => onUpdateNode({ name: e.target.value })}
                  className="w-full bg-transparent text-xs font-bold text-white outline-none"
                />
              </div>
              <button
                onClick={onDeleteNode}
                title="Delete element"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {tab === "content" && (
              <div className="space-y-3">
                {/* TEXT NODE */}
                {node.type === "text" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Text Content</span>
                      <textarea
                        rows={3}
                        value={node.text}
                        onChange={(e) => onUpdateNode({ text: e.target.value } as Partial<SceneNode>)}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] p-2 text-xs text-white outline-none focus:border-emerald-400/60"
                      />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      {VARS.map((v) => (
                        <button
                          key={v}
                          onClick={() => onUpdateNode({ text: `${node.text} ${v}` } as Partial<SceneNode>)}
                          className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-cyan-300 hover:bg-cyan-500/20 cursor-pointer"
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Font Family</span>
                      <select
                        value={node.fontFamily}
                        onChange={(e) => onUpdateNode({ fontFamily: e.target.value } as Partial<SceneNode>)}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs text-white outline-none"
                      >
                        {FONT_OPTIONS.map((f) => (
                          <option key={f.label} value={f.value}>{f.label}</option>
                        ))}
                      </select>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[10px] text-slate-400">Size ({node.fontSize}px)</span>
                        <input type="range" min={8} max={64} value={node.fontSize} onChange={(e) => onUpdateNode({ fontSize: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-emerald-400" />
                      </label>
                      <label className="block">
                        <span className="text-[10px] text-slate-400">Weight</span>
                        <select value={node.fontWeight} onChange={(e) => onUpdateNode({ fontWeight: Number(e.target.value) } as Partial<SceneNode>)} className="mt-1 w-full rounded border border-white/10 bg-[#060a0e] px-1.5 py-1 text-xs text-white">
                          {[400, 500, 600, 700, 800, 900].map((w) => <option key={w} value={w}>{w}</option>)}
                        </select>
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[10px] text-slate-400">Tracking ({node.letterSpacing})</span>
                        <input type="range" min={-2} max={8} step={0.1} value={node.letterSpacing} onChange={(e) => onUpdateNode({ letterSpacing: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-cyan-400" />
                      </label>
                      <label className="block">
                        <span className="text-[10px] text-slate-400">Line Height ({node.lineHeight})</span>
                        <input type="range" min={0.9} max={2.2} step={0.05} value={node.lineHeight} onChange={(e) => onUpdateNode({ lineHeight: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-cyan-400" />
                      </label>
                    </div>
                    <div className="flex gap-1">
                      {(["left", "center", "right"] as const).map((al) => (
                        <button
                          key={al}
                          onClick={() => onUpdateNode({ align: al } as Partial<SceneNode>)}
                          className={`flex-1 rounded-lg border py-1 text-[10px] uppercase font-mono cursor-pointer ${
                            node.align === al ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "border-white/10 bg-white/5 text-slate-400"
                          }`}
                        >
                          {al}
                        </button>
                      ))}
                    </div>
                    <ColorRow label="Text Color" value={node.textColor} onChange={(textColor) => onUpdateNode({ textColor, textGradient: null } as Partial<SceneNode>)} />
                    <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                      <span>Use Text Gradient</span>
                      <input
                        type="checkbox"
                        checked={Boolean(node.textGradient)}
                        onChange={(e) =>
                          onUpdateNode({
                            textGradient: e.target.checked
                              ? ({
                                  type: "linear",
                                  angle: 90,
                                  stops: [
                                    { color: node.textColor, offset: 0 },
                                    { color: "#34d399", offset: 55 },
                                    { color: "#38bdf8", offset: 100 },
                                  ],
                                } as GradientSpec)
                              : null,
                          } as Partial<SceneNode>)
                        }
                        className="accent-emerald-400"
                      />
                    </label>
                    {node.textGradient && (
                      <div className="flex gap-2">
                        {node.textGradient.stops.map((st, idx) => (
                          <input
                            key={idx}
                            type="color"
                            value={st.color.slice(0, 7)}
                            onChange={(e) => {
                              const nextStops = [...node.textGradient!.stops];
                              nextStops[idx] = { ...nextStops[idx], color: e.target.value };
                              onUpdateNode({ textGradient: { ...node.textGradient!, stops: nextStops } } as Partial<SceneNode>);
                            }}
                            className="h-7 flex-1 cursor-pointer rounded bg-transparent"
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* TYPING TEXT */}
                {node.type === "typing_text" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Prefix</span>
                      <input value={node.prefix} onChange={(e) => onUpdateNode({ prefix: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 font-mono text-xs text-white" />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Roles (comma-separated)</span>
                      <textarea rows={2} value={node.roles.join(", ")} onChange={(e) => onUpdateNode({ roles: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] p-2 text-xs text-white" />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Font Family</span>
                      <select value={node.fontFamily} onChange={(e) => onUpdateNode({ fontFamily: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs text-white">
                        {FONT_OPTIONS.map((f) => <option key={f.label} value={f.value}>{f.label}</option>)}
                      </select>
                    </label>
                    <label className="block">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Font Size</span><span className="font-mono">{node.fontSize}px</span>
                      </div>
                      <input type="range" min={10} max={32} value={node.fontSize} onChange={(e) => onUpdateNode({ fontSize: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-emerald-400" />
                    </label>
                    <label className="block">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Typing Speed (sec / role)</span><span className="font-mono">{node.cycleSeconds}s</span>
                      </div>
                      <input type="range" min={1.2} max={8} step={0.2} value={node.cycleSeconds} onChange={(e) => onUpdateNode({ cycleSeconds: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-cyan-400" />
                    </label>
                    <ColorRow label="Text Color" value={node.textColor} onChange={(textColor) => onUpdateNode({ textColor } as Partial<SceneNode>)} />
                    <ColorRow label="Prefix Color" value={node.cursorColor} onChange={(cursorColor) => onUpdateNode({ cursorColor } as Partial<SceneNode>)} />
                  </>
                )}

                {/* IMAGE / AVATAR */}
                {node.type === "image" && (
                  <>
                    <div className="flex gap-1.5">
                      {(["github_avatar", "custom_data"] as const).map((src) => (
                        <button
                          key={src}
                          onClick={() => onUpdateNode({ sourceMode: src } as Partial<SceneNode>)}
                          className={`flex-1 rounded-lg border py-1.5 text-[10px] font-semibold cursor-pointer ${
                            node.sourceMode === src ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "border-white/10 bg-white/5 text-slate-400"
                          }`}
                        >
                          {src === "github_avatar" ? "GitHub Avatar" : "Custom Image"}
                        </button>
                      ))}
                    </div>
                    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-400/40 bg-emerald-500/[0.06] py-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/15">
                      <ImagePlus className="h-4 w-4" />
                      Upload PNG / JPG / WebP
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e.target.files?.[0])} />
                    </label>
                    {node.customDataUri && (
                      <button
                        onClick={() => onUpdateNode({ customDataUri: null, sourceMode: "github_avatar" } as Partial<SceneNode>)}
                        className="w-full rounded-lg border border-rose-400/30 bg-rose-500/10 py-1.5 text-xs text-rose-200 hover:bg-rose-500/20 cursor-pointer"
                      >
                        Remove Custom Image
                      </button>
                    )}
                    <div className="flex gap-1.5">
                      {(["cover", "contain"] as const).map((fit) => (
                        <button key={fit} onClick={() => onUpdateNode({ objectFit: fit } as Partial<SceneNode>)} className={`flex-1 rounded-lg border py-1 text-[10px] uppercase font-mono cursor-pointer ${node.objectFit === fit ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300" : "border-white/10 bg-white/5 text-slate-400"}`}>
                          {fit}
                        </button>
                      ))}
                    </div>
                    <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                      <span>Corner Reticle Brackets</span>
                      <input type="checkbox" checked={node.showReticles} onChange={(e) => onUpdateNode({ showReticles: e.target.checked } as Partial<SceneNode>)} className="accent-emerald-400" />
                    </label>
                  </>
                )}

                {/* TECH BADGE (Text / Logo / Both!) */}
                {node.type === "tech_badge" && (
                  <>
                    <div>
                      <span className="text-[11px] text-slate-300">Display Mode</span>
                      <div className="mt-1 grid grid-cols-3 gap-1">
                        {(["both", "logo", "text"] as const).map((dm) => (
                          <button
                            key={dm}
                            onClick={() => {
                              const nextWidth =
                                dm === "logo"
                                  ? Math.max(38, node.height + 6)
                                  : dm === "text"
                                    ? Math.max(76, Math.round(node.label.length * node.fontSize * 0.72 + 26))
                                    : Math.max(96, Math.round(node.label.length * node.fontSize * 0.68 + node.iconSize + node.gap + 28));
                              onUpdateNode({ displayMode: dm, width: nextWidth } as Partial<SceneNode>);
                            }}
                            className={`rounded-lg border py-1.5 text-[10px] font-mono uppercase cursor-pointer ${
                              node.displayMode === dm
                                ? "border-emerald-400/55 bg-emerald-500/15 text-emerald-300 font-bold"
                                : "border-white/10 bg-white/5 text-slate-400"
                            }`}
                          >
                            {dm === "both" ? "Logo+Txt" : dm}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Logo Icon</span>
                      <select
                        value={node.techId}
                        onChange={(e) => {
                          const found = TECH_LOGOS.find((t) => t.id === e.target.value);
                          onUpdateNode({
                            techId: e.target.value,
                            iconColor: found?.defaultColor || node.iconColor,
                          } as Partial<SceneNode>);
                        }}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs text-white"
                      >
                        {TECH_LOGOS.map((t) => (
                          <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Label Text</span>
                      <input value={node.label} onChange={(e) => onUpdateNode({ label: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white" />
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block">
                        <span className="text-[10px] text-slate-400">Icon Size ({node.iconSize})</span>
                        <input type="range" min={12} max={36} value={node.iconSize} onChange={(e) => onUpdateNode({ iconSize: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-emerald-400" />
                      </label>
                      <label className="block">
                        <span className="text-[10px] text-slate-400">Font Size ({node.fontSize})</span>
                        <input type="range" min={8} max={24} value={node.fontSize} onChange={(e) => onUpdateNode({ fontSize: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-cyan-400" />
                      </label>
                    </div>
                    <ColorRow label="Icon Color" value={node.iconColor} onChange={(iconColor) => onUpdateNode({ iconColor } as Partial<SceneNode>)} />
                    <ColorRow label="Text Color" value={node.textColor} onChange={(textColor) => onUpdateNode({ textColor } as Partial<SceneNode>)} />
                  </>
                )}

                {/* STAT CARD */}
                {node.type === "stat_card" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Live Metric</span>
                      <select value={node.metric} onChange={(e) => onUpdateNode({ metric: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs text-white">
                        {["contributions", "public_repos", "own_repos", "best_streak", "current_streak", "stars", "forks", "followers", "active_days"].map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Label</span>
                      <input value={node.label} onChange={(e) => onUpdateNode({ label: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white" />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Sublabel</span>
                      <input value={node.sublabel} onChange={(e) => onUpdateNode({ sublabel: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white" />
                    </label>
                    <label className="block">
                      <span className="text-[10px] text-slate-400">Number Size ({node.valueSize}px)</span>
                      <input type="range" min={18} max={44} value={node.valueSize} onChange={(e) => onUpdateNode({ valueSize: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-emerald-400" />
                    </label>
                    <ColorRow label="Accent Bar" value={node.accentColor} onChange={(accentColor) => onUpdateNode({ accentColor } as Partial<SceneNode>)} />
                    <ColorRow label="Value Color" value={node.valueColor} onChange={(valueColor) => onUpdateNode({ valueColor } as Partial<SceneNode>)} />
                  </>
                )}

                {/* REPO CARD */}
                {node.type === "repo_card" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Repository Slot</span>
                      <select value={node.repoIndex} onChange={(e) => onUpdateNode({ repoIndex: Number(e.target.value) } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs text-white">
                        {[0, 1, 2, 3].map((i) => <option key={i} value={i}>Top Repo #{i + 1}</option>)}
                      </select>
                    </label>
                    <ColorRow label="Accent Color" value={node.accentColor} onChange={(accentColor) => onUpdateNode({ accentColor } as Partial<SceneNode>)} />
                    <ColorRow label="Title Color" value={node.titleColor} onChange={(titleColor) => onUpdateNode({ titleColor } as Partial<SceneNode>)} />
                    <ColorRow label="Desc Color" value={node.descColor} onChange={(descColor) => onUpdateNode({ descColor } as Partial<SceneNode>)} />
                    <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                      <span>Show Pixel Sprite</span>
                      <input type="checkbox" checked={node.showSprite} onChange={(e) => onUpdateNode({ showSprite: e.target.checked } as Partial<SceneNode>)} className="accent-emerald-400" />
                    </label>
                  </>
                )}

                {/* DIVIDER */}
                {node.type === "divider" && (
                  <>
                    <div className="flex gap-1">
                      {(["pcb", "straight", "dashed"] as const).map((v) => (
                        <button key={v} onClick={() => onUpdateNode({ variant: v } as Partial<SceneNode>)} className={`flex-1 rounded-lg border py-1 text-[10px] font-mono uppercase cursor-pointer ${node.variant === v ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "border-white/10 bg-white/5 text-slate-400"}`}>
                          {v}
                        </button>
                      ))}
                    </div>
                    <ColorRow label="Primary Trace" value={node.strokeColor} onChange={(strokeColor) => onUpdateNode({ strokeColor } as Partial<SceneNode>)} />
                    <ColorRow label="Secondary Trace" value={node.secondaryColor} onChange={(secondaryColor) => onUpdateNode({ secondaryColor } as Partial<SceneNode>)} />
                    <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                      <span>Traveling Data Packet</span>
                      <input type="checkbox" checked={node.showPackets} onChange={(e) => onUpdateNode({ showPackets: e.target.checked } as Partial<SceneNode>)} className="accent-emerald-400" />
                    </label>
                    <label className="block">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Packet Speed</span><span className="font-mono">{node.packetSpeed}s</span>
                      </div>
                      <input type="range" min={0.8} max={10} step={0.2} value={node.packetSpeed} onChange={(e) => onUpdateNode({ packetSpeed: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-cyan-400" />
                    </label>
                  </>
                )}

                {/* SHAPE */}
                {node.type === "shape" && (
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["rect", "circle", "pill", "line"] as const).map((sk) => (
                      <button key={sk} onClick={() => onUpdateNode({ shapeKind: sk } as Partial<SceneNode>)} className={`rounded-lg border py-1.5 text-[10px] font-mono uppercase cursor-pointer ${node.shapeKind === sk ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300" : "border-white/10 bg-white/5 text-slate-400"}`}>
                        {sk}
                      </button>
                    ))}
                  </div>
                )}

                {/* LANG BAR */}
                {node.type === "lang_bar" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Title</span>
                      <input value={node.title} onChange={(e) => onUpdateNode({ title: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white" />
                    </label>
                    <label className="block">
                      <div className="flex justify-between text-[10px] text-slate-400"><span>Bar Height</span><span className="font-mono">{node.barHeight}px</span></div>
                      <input type="range" min={6} max={24} value={node.barHeight} onChange={(e) => onUpdateNode({ barHeight: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-emerald-400" />
                    </label>
                    <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                      <span>Show Legend</span>
                      <input type="checkbox" checked={node.showLegend} onChange={(e) => onUpdateNode({ showLegend: e.target.checked } as Partial<SceneNode>)} className="accent-emerald-400" />
                    </label>
                  </>
                )}

                {/* CITY */}
                {node.type === "city" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Title</span>
                      <input value={node.title} onChange={(e) => onUpdateNode({ title: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white" />
                    </label>
                    <ColorRow label="Tower Low" value={node.accentPrimary} onChange={(accentPrimary) => onUpdateNode({ accentPrimary } as Partial<SceneNode>)} />
                    <ColorRow label="Tower Mid" value={node.accentSecondary} onChange={(accentSecondary) => onUpdateNode({ accentSecondary } as Partial<SceneNode>)} />
                    <ColorRow label="Tower Peak" value={node.accentTertiary} onChange={(accentTertiary) => onUpdateNode({ accentTertiary } as Partial<SceneNode>)} />
                    <ColorRow label="Base Pad" value={node.baseColor} onChange={(baseColor) => onUpdateNode({ baseColor } as Partial<SceneNode>)} />
                  </>
                )}

                {/* SNAKE */}
                {node.type === "snake" && (
                  <>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Title</span>
                      <input value={node.title} onChange={(e) => onUpdateNode({ title: e.target.value } as Partial<SceneNode>)} className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white" />
                    </label>
                    <label className="block">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Sweep Speed</span><span className="font-mono">{node.sweepSeconds}s</span>
                      </div>
                      <input type="range" min={6} max={42} value={node.sweepSeconds} onChange={(e) => onUpdateNode({ sweepSeconds: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-emerald-400" />
                    </label>
                    <ColorRow label="Snake Head" value={node.snakeColor} onChange={(snakeColor) => onUpdateNode({ snakeColor } as Partial<SceneNode>)} />
                    <ColorRow label="Snake Mid" value={node.accentSecondary} onChange={(accentSecondary) => onUpdateNode({ accentSecondary } as Partial<SceneNode>)} />
                    <ColorRow label="Snake Tail" value={node.accentTertiary} onChange={(accentTertiary) => onUpdateNode({ accentTertiary } as Partial<SceneNode>)} />
                    <ColorRow label="Empty Cell" value={node.emptyCellColor} onChange={(emptyCellColor) => onUpdateNode({ emptyCellColor } as Partial<SceneNode>)} />
                  </>
                )}
              </div>
            )}

            {tab === "style" && (
              <div className="space-y-3">
                {/* Transform Grid */}
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ["X", node.x, (v: number) => onUpdateNode({ x: v })],
                      ["Y", node.y, (v: number) => onUpdateNode({ y: v })],
                      ["W", node.width, (v: number) => onUpdateNode({ width: Math.max(10, v) })],
                      ["H", node.height, (v: number) => onUpdateNode({ height: Math.max(4, v) })],
                    ] as const
                  ).map(([lbl, val, fn]) => (
                    <label key={lbl} className="block">
                      <span className="text-[9.5px] font-mono text-slate-400">{lbl}</span>
                      <input
                        type="number"
                        value={Math.round(val)}
                        onChange={(e) => fn(Number(e.target.value) || 0)}
                        className="mt-0.5 w-full rounded border border-white/10 bg-[#060a0e] px-1.5 py-1 font-mono text-[11px] text-white"
                      />
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <div className="flex justify-between text-[10px] text-slate-400"><span>Opacity</span><span className="font-mono">{Math.round(node.opacity * 100)}%</span></div>
                    <input type="range" min={0.05} max={1} step={0.05} value={node.opacity} onChange={(e) => onUpdateNode({ opacity: Number(e.target.value) })} className="w-full accent-emerald-400" />
                  </label>
                  <label className="block">
                    <div className="flex justify-between text-[10px] text-slate-400"><span>Rotate</span><span className="font-mono">{node.rotation}°</span></div>
                    <input type="range" min={-180} max={180} value={node.rotation} onChange={(e) => onUpdateNode({ rotation: Number(e.target.value) })} className="w-full accent-cyan-400" />
                  </label>
                </div>

                <FillEditor label="Fill / Gradient" fill={node.fill} onChange={(fill) => onUpdateNode({ fill })} />

                <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">Border &amp; Radius</div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <div className="flex justify-between text-[10px] text-slate-400"><span>Radius</span><span className="font-mono">{node.borderRadius}px</span></div>
                      <input type="range" min={0} max={100} value={node.borderRadius} onChange={(e) => onUpdateNode({ borderRadius: Number(e.target.value) })} className="w-full accent-emerald-400" />
                    </label>
                    <label className="block">
                      <div className="flex justify-between text-[10px] text-slate-400"><span>Width</span><span className="font-mono">{node.borderWidth}px</span></div>
                      <input type="range" min={0} max={8} step={0.5} value={node.borderWidth} onChange={(e) => onUpdateNode({ borderWidth: Number(e.target.value) })} className="w-full accent-cyan-400" />
                    </label>
                  </div>
                  <ColorRow label="Border Color" value={node.borderColor} onChange={(borderColor) => onUpdateNode({ borderColor })} />
                  <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                    <span>Dashed Border</span>
                    <input type="checkbox" checked={node.borderDashed} onChange={(e) => onUpdateNode({ borderDashed: e.target.checked })} className="accent-emerald-400" />
                  </label>
                </div>

                <div className="space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.02] p-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-indigo-300">
                    <span className="inline-flex items-center gap-1"><Sparkles className="h-3 w-3" /> Neon Glow</span>
                    <span>{node.shadowGlow}%</span>
                  </div>
                  <input type="range" min={0} max={100} value={node.shadowGlow} onChange={(e) => onUpdateNode({ shadowGlow: Number(e.target.value) })} className="w-full accent-indigo-400" />
                  {node.shadowGlow > 0 && (
                    <ColorRow label="Glow Color" value={node.glowColor} onChange={(glowColor) => onUpdateNode({ glowColor })} />
                  )}
                </div>
              </div>
            )}

            {tab === "motion" && (
              <div className="space-y-3">
                <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.05] p-2.5 text-[10.5px] text-slate-300">
                  Every setting compiles directly into GitHub-safe SVG CSS <code>@keyframes</code> &amp; SMIL animations.
                </div>
                <label className="block">
                  <span className="text-[11px] text-slate-300">Animation Preset</span>
                  <select
                    value={node.animation.preset}
                    onChange={(e) =>
                      onUpdateNode({
                        animation: { ...node.animation, preset: e.target.value as AnimationPreset },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-2 text-xs text-white"
                  >
                    {ANIM_PRESETS.map((ap) => (
                      <option key={ap.value} value={ap.value}>{ap.label}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <div className="flex justify-between text-[11px] text-slate-300">
                    <span>Speed (Duration)</span>
                    <span className="font-mono text-emerald-300">{node.animation.duration.toFixed(1)}s</span>
                  </div>
                  <input
                    type="range"
                    min={0.3}
                    max={12}
                    step={0.1}
                    value={node.animation.duration}
                    onChange={(e) =>
                      onUpdateNode({ animation: { ...node.animation, duration: Number(e.target.value) } })
                    }
                    className="mt-1 w-full accent-emerald-400"
                  />
                  <div className="flex justify-between text-[9px] font-mono text-slate-500">
                    <span>Faster (0.3s)</span>
                    <span>Slower (12s)</span>
                  </div>
                </label>

                <label className="block">
                  <div className="flex justify-between text-[11px] text-slate-300">
                    <span>Start Delay</span>
                    <span className="font-mono">{node.animation.delay.toFixed(1)}s</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={0.1}
                    value={node.animation.delay}
                    onChange={(e) =>
                      onUpdateNode({ animation: { ...node.animation, delay: Number(e.target.value) } })
                    }
                    className="mt-1 w-full accent-cyan-400"
                  />
                </label>

                <label className="block">
                  <span className="text-[11px] text-slate-300">Easing Curve</span>
                  <select
                    value={node.animation.easing}
                    onChange={(e) =>
                      onUpdateNode({
                        animation: { ...node.animation, easing: e.target.value as AnimationEasing },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 font-mono text-xs text-white"
                  >
                    {EASINGS.map((es) => (
                      <option key={es} value={es}>{es}</option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-slate-300 cursor-pointer">
                  <span>Ping-Pong (Alternate)</span>
                  <input
                    type="checkbox"
                    checked={node.animation.alternate}
                    onChange={(e) =>
                      onUpdateNode({ animation: { ...node.animation, alternate: e.target.checked } })
                    }
                    className="accent-emerald-400"
                  />
                </label>
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
