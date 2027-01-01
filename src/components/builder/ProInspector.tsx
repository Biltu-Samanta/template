import { validCanvasDimension } from "./template-customization";
"use client";

import { useState } from "react";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  ChevronDown,
  ChevronRight,
  ImagePlus,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import {
  FONT_OPTIONS,
  type AnimationEasing,
  type AnimationPreset,
  type FillSpec,
  type SceneCanvasConfig,
  type SceneNode,
} from "@/types/scene";
import { TECH_LOGOS } from "@/lib/tech-logos";
import {
  CANVAS_SIZES,
  GRADIENT_PRESETS,
  PRO_COLORS,
  SPEED_PRESETS,
  TEXT_GRADIENT_PRESETS,
  gradientToCss,
} from "./studio-tokens";

interface Props {
  node: SceneNode | null;
  canvas: SceneCanvasConfig;
  activeTab: "design" | "animate" | "position";
  onTabChange: (tab: "design" | "animate" | "position") => void;
  onUpdateNode: (patch: Partial<SceneNode>) => void;
  onUpdateCanvas: (patch: Partial<SceneCanvasConfig>) => void;
  onDeleteNode: () => void;
}

const ANIM_CARDS: { value: AnimationPreset; label: string; hint: string }[] = [
  { value: "none", label: "Static", hint: "No motion" },
  { value: "pulse", label: "Pulse", hint: "Soft breathe" },
  { value: "float", label: "Float", hint: "Gentle drift" },
  { value: "glow", label: "Glow", hint: "Soft shine" },
  { value: "blink", label: "Blink", hint: "Terminal dot" },
  { value: "bounce", label: "Bounce", hint: "Playful hop" },
  { value: "slide_up", label: "Rise", hint: "Enter up" },
  { value: "fade_in", label: "Fade", hint: "Smooth in" },
  { value: "wave", label: "Drift", hint: "Side wave" },
  { value: "spin", label: "Spin", hint: "Full turn" },
];

const EASINGS: { label: string; value: AnimationEasing }[] = [
  { label: "Smooth", value: "ease-in-out" },
  { label: "Linear", value: "linear" },
  { label: "Snappy", value: "ease-out" },
  { label: "Stepped", value: "steps(2, start)" },
];

const SMART_VARS = [
  ["Name", "{{displayName}}"],
  ["User", "{{handle}}"],
  ["Contribs", "{{contributions}}"],
  ["Repos", "{{repos}}"],
  ["Stars", "{{stars}}"],
  ["Streak", "{{bestStreak}}"],
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2.5 border-b border-border pb-4 last:border-b-0">
      <div className="text-[11px] font-semibold text-foreground">{title}</div>
      {children}
    </div>
  );
}

function SwatchRow({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
}) {
  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{label}</span>
          <label className="relative flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-foreground">
            <span
              className="inline-block h-3.5 w-3.5 rounded-sm border border-border"
              style={{ background: value }}
            />
            <input
              type="color"
              value={value.startsWith("#") && value.length >= 7 ? value.slice(0, 7) : "#34d399"}
              onChange={(e) => onChange(e.target.value)}
              className="sr-only"
            />
            {value}
          </label>
        </div>
      )}
      <div className="grid grid-cols-8 gap-1.5">
        {PRO_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            title={hex}
            style={{ background: hex }}
            className={`h-6 w-full rounded-md border transition cursor-pointer hover:scale-110 ${
              value.toLowerCase() === hex.toLowerCase()
                ? "border-border ring-2 ring-primary/70"
                : "border-border"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function GradientPicker({
  fill,
  onChange,
  allowNone = true,
}: {
  fill: FillSpec;
  onChange: (next: FillSpec) => void;
  allowNone?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="flex rounded-lg border border-border bg-card p-0.5">
        {((allowNone ? ["none", "solid", "gradient"] : ["solid", "gradient"]) as FillSpec["kind"][]).map((k) => (
          <button
            key={k}
            onClick={() => onChange({ ...fill, kind: k })}
            className={`flex-1 rounded-md py-1.5 text-[11px] font-semibold capitalize cursor-pointer transition ${
              fill.kind === k ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {k === "none" ? "Transparent" : k}
          </button>
        ))}
      </div>

      {fill.kind === "solid" && (
        <SwatchRow value={fill.color} onChange={(color) => onChange({ ...fill, color })} label="Color" />
      )}

      {fill.kind === "gradient" && (
        <div className="space-y-3">
          <div className="grid grid-cols-4 gap-1.5">
            {GRADIENT_PRESETS.map((gp) => (
              <button
                key={gp.id}
                onClick={() => onChange({ ...fill, kind: "gradient", gradient: gp.spec })}
                title={gp.name}
                style={{ background: gradientToCss(gp.spec) }}
                className="h-9 rounded-lg border border-border transition hover:scale-105 cursor-pointer"
              />
            ))}
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-[11px] text-muted-foreground">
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
              className="w-full accent-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            {fill.gradient.stops.map((st, idx) => (
              <label key={idx} className="relative flex flex-1 flex-col items-center gap-1 rounded-lg border border-border bg-card p-1.5 cursor-pointer">
                <span
                  className="block h-5 w-full rounded border border-border"
                  style={{ background: st.color }}
                />
                <input
                  type="color"
                  value={st.color.slice(0, 7)}
                  onChange={(e) => {
                    const stops = [...fill.gradient.stops];
                    stops[idx] = { ...st, color: e.target.value };
                    onChange({ ...fill, gradient: { ...fill.gradient, stops } });
                  }}
                  className="sr-only"
                />
                <span className="font-mono text-[9px] text-muted-foreground">{st.offset}%</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ProInspector({
  node,
  canvas,
  activeTab,
  onTabChange,
  onUpdateNode,
  onUpdateCanvas,
  onDeleteNode,
}: Props) {
  const [showAdvancedAnim, setShowAdvancedAnim] = useState(false);

  function uploadPhoto(file: File | undefined) {
    if (!file || !node || node.type !== "image") return;
    if (file.size > 400_000) {
      alert("Please choose an image under 400 KB.");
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

  // When nothing is selected: Clean Canvas & Theme Studio!
  if (!node) {
    return (
      <aside className="flex h-full w-[308px] shrink-0 flex-col border-l border-border bg-card">
        <div className="border-b border-border px-4 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Canvas &amp; Theme
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Click any element to customize it, or style the entire skin here.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          <Section title="Custom Canvas Size">
            <div className="grid grid-cols-2 gap-2">
              {(["width", "height"] as const).map((dimension) => <label key={dimension} className="text-xs text-muted-foreground">{dimension}
                <input aria-label={`Canvas ${dimension}`} type="number" min={100} max={4000} value={canvas[dimension]} onChange={(event) => { const value = Number(event.target.value); if (validCanvasDimension(value)) onUpdateCanvas({ [dimension]: Math.round(value) }); }} className="mt-1 w-full rounded-md border border-border p-2 text-foreground"/>
              </label>)}
            </div>
          </Section>
          <Section title="Canvas Size Preset">
            <div className="grid grid-cols-3 gap-1.5">
              {CANVAS_SIZES.map((cs) => (
                <button
                  key={cs.label}
                  onClick={() => onUpdateCanvas({ width: cs.w, height: cs.h })}
                  className={`rounded-xl border px-2 py-2 text-center transition cursor-pointer ${
                    canvas.height === cs.h
                      ? "border-primary/50 bg-primary/15 text-primary"
                      : "border-border bg-card text-foreground hover:border-border"
                  }`}
                >
                  <div className="text-[11px] font-semibold leading-tight">{cs.label}</div>
                  <div className="mt-0.5 font-mono text-[9px] text-muted-foreground">{cs.w}×{cs.h}</div>
                </button>
              ))}
            </div>
          </Section>

          <Section title="Background Style">
            <GradientPicker
              fill={canvas.background}
              allowNone={false}
              onChange={(background) => onUpdateCanvas({ background })}
            />
          </Section>

          <Section title="Global Animation Speed">
            <div className="grid grid-cols-4 gap-1.5">
              {[
                ["0.5×", 0.5],
                ["1×", 1],
                ["1.5×", 1.5],
                ["2×", 2],
              ].map(([lbl, v]) => (
                <button
                  key={lbl}
                  onClick={() => onUpdateCanvas({ globalAnimationSpeed: Number(v) })}
                  className={`rounded-lg border py-1.5 font-mono text-xs font-semibold cursor-pointer ${
                    Math.abs(canvas.globalAnimationSpeed - Number(v)) < 0.05
                      ? "border-primary/60 bg-primary/15 text-primary"
                      : "border-border bg-card text-foreground"
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={0.25}
              max={3}
              step={0.05}
              value={canvas.globalAnimationSpeed}
              onChange={(e) => onUpdateCanvas({ globalAnimationSpeed: Number(e.target.value) })}
              className="w-full accent-primary"
            />
          </Section>

          <Section title="Surface Texture">
            <label className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5 text-xs text-foreground cursor-pointer">
              <span>Subtle Micro-Grid</span>
              <input
                type="checkbox"
                checked={canvas.showGrid}
                onChange={(e) => onUpdateCanvas({ showGrid: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5 text-xs text-foreground cursor-pointer">
              <span>CRT Scanlines</span>
              <input
                type="checkbox"
                checked={canvas.showScanlines}
                onChange={(e) => onUpdateCanvas({ showScanlines: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
            </label>
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] text-muted-foreground">
                <span>Corner Radius</span>
                <span className="font-mono">{canvas.borderRadius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={36}
                value={canvas.borderRadius}
                onChange={(e) => onUpdateCanvas({ borderRadius: Number(e.target.value) })}
                className="w-full accent-primary"
              />
            </div>
          </Section>
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-[308px] shrink-0 flex-col border-l border-border bg-card">
      {/* Clean header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-mono uppercase tracking-wider text-primary">
            {node.type.replace("_", " ")}
          </div>
          <input
            value={node.name}
            onChange={(e) => onUpdateNode({ name: e.target.value })}
            className="w-full bg-transparent text-sm font-bold text-foreground outline-hidden"
          />
        </div>
        <button
          onClick={onDeleteNode}
          className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/20 hover:text-destructive cursor-pointer"
          title="Delete element"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* 3 Clean Pill Tabs */}
      <div className="grid grid-cols-3 gap-1 border-b border-border bg-card p-2">
        {(
          [
            ["design", "Design"],
            ["animate", "Animate"],
            ["position", "Position"],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            onClick={() => onTabChange(k)}
            className={`rounded-lg py-1.5 text-xs font-semibold cursor-pointer transition ${
              activeTab === k
                ? "bg-primary text-primary-foreground shadow"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {activeTab === "design" && (
          <>
            {/* TEXT */}
            {node.type === "text" && (
              <>
                <Section title="Text">
                  <textarea
                    rows={3}
                    value={node.text}
                    onChange={(e) => onUpdateNode({ text: e.target.value } as Partial<SceneNode>)}
                    className="w-full rounded-xl border border-border bg-card p-2.5 text-xs text-foreground outline-hidden focus:border-primary/60"
                  />
                  <div className="flex flex-wrap gap-1">
                    {SMART_VARS.map(([lbl, token]) => (
                      <button
                        key={token}
                        onClick={() => onUpdateNode({ text: `${node.text} ${token}` } as Partial<SceneNode>)}
                        className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-medium text-primary hover:border-primary/40 cursor-pointer"
                      >
                        + {lbl}
                      </button>
                    ))}
                  </div>
                </Section>

                <Section title="Font & Size">
                  <select
                    value={node.fontFamily}
                    onChange={(e) => onUpdateNode({ fontFamily: e.target.value } as Partial<SceneNode>)}
                    className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground outline-hidden"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.label} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span>Size</span><span className="font-mono text-foreground">{node.fontSize}px</span>
                      </div>
                      <input type="range" min={8} max={64} value={node.fontSize} onChange={(e) => onUpdateNode({ fontSize: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span>Weight</span><span className="font-mono text-foreground">{node.fontWeight}</span>
                      </div>
                      <input type="range" min={400} max={900} step={100} value={node.fontWeight} onChange={(e) => onUpdateNode({ fontWeight: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
                    </div>
                  </div>
                </Section>

                <Section title="Text Color & Gradient">
                  <SwatchRow
                    value={node.textColor}
                    onChange={(textColor) => onUpdateNode({ textColor, textGradient: null } as Partial<SceneNode>)}
                    label="Solid color"
                  />
                  <div className="pt-1">
                    <div className="mb-1.5 text-[11px] text-muted-foreground">1-Click Gradient Text</div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {TEXT_GRADIENT_PRESETS.map((gp) => (
                        <button
                          key={gp.id}
                          onClick={() => onUpdateNode({ textGradient: gp.spec } as Partial<SceneNode>)}
                          style={{ background: gradientToCss(gp.spec) }}
                          title={gp.name}
                          className="h-8 rounded-lg border border-border cursor-pointer hover:scale-105 transition"
                        />
                      ))}
                    </div>
                  </div>
                </Section>

                <Section title="Background Pill">
                  <GradientPicker fill={node.fill} onChange={(fill) => onUpdateNode({ fill })} />
                </Section>
              </>
            )}

            {/* TYPING TEXT */}
            {node.type === "typing_text" && (
              <>
                <Section title="Typing Roles">
                  <textarea
                    rows={3}
                    value={node.roles.join("\n")}
                    onChange={(e) =>
                      onUpdateNode({
                        roles: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
                      } as Partial<SceneNode>)
                    }
                    className="w-full rounded-xl border border-border bg-card p-2.5 text-xs text-foreground outline-hidden"
                    placeholder="One role per line"
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground">
                    <span>Typing Speed</span>
                    <span className="font-mono text-primary">{node.cycleSeconds}s / role</span>
                  </div>
                  <input type="range" min={1.2} max={8} step={0.2} value={node.cycleSeconds} onChange={(e) => onUpdateNode({ cycleSeconds: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
                </Section>
                <Section title="Text Color">
                  <SwatchRow value={node.textColor} onChange={(textColor) => onUpdateNode({ textColor } as Partial<SceneNode>)} />
                </Section>
              </>
            )}

            {/* IMAGE */}
            {node.type === "image" && (
              <>
                <Section title="Photo Source">
                  <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed border-primary/45 bg-primary/[0.06] py-5 text-xs font-semibold text-primary hover:bg-primary/15 transition">
                    <ImagePlus className="h-5 w-5" />
                    Upload Custom Image
                    <span className="text-[10px] font-normal text-muted-foreground">PNG, JPG, WebP (max 400 KB)</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      onClick={() => onUpdateNode({ sourceMode: "github_avatar", customDataUri: null } as Partial<SceneNode>)}
                      className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${node.sourceMode === "github_avatar" ? "border-primary/50 bg-primary/15 text-primary" : "border-border bg-card text-foreground"}`}
                    >
                      GitHub Photo
                    </button>
                    <button
                      onClick={() => onUpdateNode({ objectFit: node.objectFit === "cover" ? "contain" : "cover" } as Partial<SceneNode>)}
                      className="rounded-lg border border-border bg-card py-2 text-xs font-semibold text-foreground hover:text-foreground cursor-pointer"
                    >
                      Fit: {node.objectFit}
                    </button>
                  </div>
                </Section>
                <Section title="Frame Shape">
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      ["Square", 0],
                      ["Rounded", 14],
                      ["Circle", Math.round(node.width / 2)],
                    ].map(([lbl, r]) => (
                      <button
                        key={String(lbl)}
                        onClick={() => onUpdateNode({ borderRadius: Number(r) })}
                        className="rounded-lg border border-border bg-card py-1.5 text-xs text-foreground hover:border-primary/40 cursor-pointer"
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center justify-between pt-1 text-xs text-foreground cursor-pointer">
                    <span>Corner Reticles</span>
                    <input type="checkbox" checked={node.showReticles} onChange={(e) => onUpdateNode({ showReticles: e.target.checked } as Partial<SceneNode>)} className="h-4 w-4 accent-primary" />
                  </label>
                </Section>
              </>
            )}

            {/* TECH BADGE */}
            {node.type === "tech_badge" && (
              <>
                <Section title="Display Style">
                  <div className="grid grid-cols-3 gap-1.5">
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
                        className={`rounded-xl border py-2 text-[11px] font-semibold cursor-pointer ${
                          node.displayMode === dm
                            ? "border-primary/60 bg-primary/15 text-primary"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <input
                    value={node.label}
                    onChange={(e) => onUpdateNode({ label: e.target.value } as Partial<SceneNode>)}
                    className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground outline-hidden"
                    placeholder="Label text"
                  />
                </Section>
                <Section title="Swap Logo Icon">
                  <div className="grid grid-cols-6 gap-1.5">
                    {TECH_LOGOS.map((lg) => (
                      <button
                        key={lg.id}
                        title={lg.label}
                        onClick={() =>
                          onUpdateNode({
                            techId: lg.id,
                            label: lg.label,
                            iconColor: lg.defaultColor,
                          } as Partial<SceneNode>)
                        }
                        className={`flex h-9 items-center justify-center rounded-lg border cursor-pointer transition ${
                          node.techId === lg.id
                            ? "border-primary bg-primary/15"
                            : "border-border bg-card hover:border-border"
                        }`}
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: lg.paths(lg.defaultColor) }} />
                      </button>
                    ))}
                  </div>
                </Section>
                <Section title="Badge Fill">
                  <GradientPicker fill={node.fill} onChange={(fill) => onUpdateNode({ fill })} />
                </Section>
              </>
            )}

            {/* STAT / REPO / SHAPE / DIVIDER / CITY / SNAKE */}
            {node.type === "stat_card" && (
              <>
                <Section title="Live GitHub Metric">
                  <select value={node.metric} onChange={(e) => onUpdateNode({ metric: e.target.value } as Partial<SceneNode>)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground">
                    {["contributions", "public_repos", "own_repos", "best_streak", "current_streak", "stars", "forks", "followers", "active_days"].map((m) => (
                      <option key={m} value={m}>{m.replace("_", " ")}</option>
                    ))}
                  </select>
                  <input value={node.label} onChange={(e) => onUpdateNode({ label: e.target.value } as Partial<SceneNode>)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground" placeholder="Label" />
                  <input value={node.sublabel} onChange={(e) => onUpdateNode({ sublabel: e.target.value } as Partial<SceneNode>)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground" placeholder="Sublabel" />
                </Section>
                <Section title="Accent Color">
                  <SwatchRow value={node.accentColor} onChange={(accentColor) => onUpdateNode({ accentColor } as Partial<SceneNode>)} />
                </Section>
              </>
            )}

            {node.type === "repo_card" && (
              <>
                <Section title="Repository Slot">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0, 1, 2, 3].map((i) => (
                      <button
                        key={i}
                        onClick={() => onUpdateNode({ repoIndex: i } as Partial<SceneNode>)}
                        className={`rounded-lg border py-2 font-mono text-xs font-bold cursor-pointer ${node.repoIndex === i ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-foreground"}`}
                      >
                        #{i + 1}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center justify-between pt-1 text-xs text-foreground cursor-pointer">
                    <span>Show Pixel Sprite</span>
                    <input type="checkbox" checked={node.showSprite} onChange={(e) => onUpdateNode({ showSprite: e.target.checked } as Partial<SceneNode>)} className="h-4 w-4 accent-primary" />
                  </label>
                </Section>
                <Section title="Accent Color">
                  <SwatchRow value={node.accentColor} onChange={(accentColor) => onUpdateNode({ accentColor } as Partial<SceneNode>)} />
                </Section>
              </>
            )}

            {node.type === "divider" && (
              <Section title="Trace Style & Speed">
                <div className="grid grid-cols-3 gap-1.5">
                  {(["pcb", "straight", "dashed"] as const).map((v) => (
                    <button key={v} onClick={() => onUpdateNode({ variant: v } as Partial<SceneNode>)} className={`rounded-lg border py-1.5 text-xs uppercase font-mono cursor-pointer ${node.variant === v ? "border-primary bg-primary/15 text-primary" : "border-border bg-card text-foreground"}`}>
                      {v}
                    </button>
                  ))}
                </div>
                <SwatchRow value={node.strokeColor} onChange={(strokeColor) => onUpdateNode({ strokeColor } as Partial<SceneNode>)} label="Trace Color" />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Pulse Speed</span><span className="font-mono text-foreground">{node.packetSpeed}s</span>
                </div>
                <input type="range" min={0.8} max={10} step={0.2} value={node.packetSpeed} onChange={(e) => onUpdateNode({ packetSpeed: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
              </Section>
            )}

            {(node.type === "city" || node.type === "snake") && (
              <Section title={node.type === "city" ? "Skyline Colors" : "Snake Colors & Speed"}>
                <SwatchRow
                  value={node.type === "city" ? node.accentPrimary : node.snakeColor}
                  onChange={(col) =>
                    onUpdateNode(
                      node.type === "city"
                        ? ({ accentPrimary: col } as Partial<SceneNode>)
                        : ({ snakeColor: col } as Partial<SceneNode>)
                    )
                  }
                  label="Primary Color"
                />
                {node.type === "snake" && (
                  <>
                    <div className="flex justify-between text-[11px] text-muted-foreground pt-1">
                      <span>Sweep Speed</span><span className="font-mono text-primary">{node.sweepSeconds}s</span>
                    </div>
                    <input type="range" min={6} max={42} value={node.sweepSeconds} onChange={(e) => onUpdateNode({ sweepSeconds: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
                  </>
                )}
              </Section>
            )}

            {(node.type === "shape" || node.type === "stat_card" || node.type === "repo_card" || node.type === "lang_bar") && (
              <Section title="Fill / Gradient">
                <GradientPicker fill={node.fill} onChange={(fill) => onUpdateNode({ fill })} />
              </Section>
            )}

            <Section title="Border & Glow">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex justify-between text-[11px] text-muted-foreground"><span>Radius</span><span className="font-mono">{node.borderRadius}px</span></div>
                  <input type="range" min={0} max={80} value={node.borderRadius} onChange={(e) => onUpdateNode({ borderRadius: Number(e.target.value) })} className="w-full accent-primary" />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-muted-foreground"><span>Glow</span><span className="font-mono">{node.shadowGlow}%</span></div>
                  <input type="range" min={0} max={100} value={node.shadowGlow} onChange={(e) => onUpdateNode({ shadowGlow: Number(e.target.value) })} className="w-full accent-primary" />
                </div>
              </div>
              <SwatchRow value={node.borderColor} onChange={(borderColor) => onUpdateNode({ borderColor })} label="Border Color" />
            </Section>
          </>
        )}

        {activeTab === "animate" && (
          <>
            <Section title="Choose Effect">
              <div className="grid grid-cols-2 gap-2">
                {ANIM_CARDS.map((card) => {
                  const active = node.animation.preset === card.value;
                  return (
                    <button
                      key={card.value}
                      onClick={() =>
                        onUpdateNode({
                          animation: { ...node.animation, preset: card.value },
                        })
                      }
                      className={`flex items-center gap-2 rounded-xl border p-2.5 text-left transition cursor-pointer ${
                        active
                          ? "border-primary bg-primary/15 text-foreground"
                          : "border-border bg-card text-foreground hover:border-border"
                      }`}
                    >
                      <Zap className={`h-3.5 w-3.5 shrink-0 ${active ? "text-primary" : "text-muted-foreground"}`} />
                      <div>
                        <div className="text-xs font-semibold leading-tight">{card.label}</div>
                        <div className="text-[10px] text-muted-foreground">{card.hint}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Section>

            <Section title="Speed">
              <div className="grid grid-cols-4 gap-1.5">
                {SPEED_PRESETS.map((sp) => (
                  <button
                    key={sp.label}
                    onClick={() =>
                      onUpdateNode({ animation: { ...node.animation, duration: sp.value } })
                    }
                    className={`rounded-lg border py-1.5 text-[11px] font-semibold cursor-pointer ${
                      Math.abs(node.animation.duration - sp.value) < 0.15
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border bg-card text-foreground"
                    }`}
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
              <div className="flex justify-between pt-1 text-[11px] text-muted-foreground">
                <span>Custom Duration</span>
                <span className="font-mono text-primary">{node.animation.duration.toFixed(1)}s</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={10}
                step={0.1}
                value={node.animation.duration}
                onChange={(e) =>
                  onUpdateNode({ animation: { ...node.animation, duration: Number(e.target.value) } })
                }
                className="w-full accent-primary"
              />
            </Section>

            <div>
              <button
                onClick={() => setShowAdvancedAnim((s) => !s)}
                className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground cursor-pointer"
              >
                <span>Advanced Timing</span>
                {showAdvancedAnim ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              </button>
              {showAdvancedAnim && (
                <div className="mt-2 space-y-3 rounded-xl border border-border bg-card p-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-muted-foreground">
                      <span>Delay</span><span className="font-mono">{node.animation.delay.toFixed(1)}s</span>
                    </div>
                    <input type="range" min={0} max={5} step={0.1} value={node.animation.delay} onChange={(e) => onUpdateNode({ animation: { ...node.animation, delay: Number(e.target.value) } })} className="w-full accent-primary" />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {EASINGS.map((es) => (
                      <button
                        key={es.value}
                        onClick={() => onUpdateNode({ animation: { ...node.animation, easing: es.value } })}
                        className={`rounded-lg border py-1.5 text-[10.5px] font-medium cursor-pointer ${node.animation.easing === es.value ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}
                      >
                        {es.label}
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                    <span>Reverse (Ping-Pong)</span>
                    <input type="checkbox" checked={node.animation.alternate} onChange={(e) => onUpdateNode({ animation: { ...node.animation, alternate: e.target.checked } })} className="h-4 w-4 accent-primary" />
                  </label>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "position" && (
          <>
            <Section title="Align to Canvas">
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  ["Left", AlignStartVertical, () => onUpdateNode({ x: 16 })],
                  ["Center", AlignCenterVertical, () => onUpdateNode({ x: Math.round((canvas.width - node.width) / 2) })],
                  ["Right", AlignEndVertical, () => onUpdateNode({ x: Math.max(0, canvas.width - node.width - 16) })],
                  ["Top", AlignStartHorizontal, () => onUpdateNode({ y: 16 })],
                  ["Middle", AlignCenterHorizontal, () => onUpdateNode({ y: Math.round((canvas.height - node.height) / 2) })],
                  ["Bottom", AlignEndHorizontal, () => onUpdateNode({ y: Math.max(0, canvas.height - node.height - 16) })],
                ].map(([lbl, Icon, fn]) => {
                  const Ico = Icon as typeof AlignStartVertical;
                  return (
                    <button
                      key={String(lbl)}
                      onClick={fn as () => void}
                      className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card py-2 text-[10px] text-foreground hover:border-primary/40 hover:text-foreground cursor-pointer"
                    >
                      <Ico className="h-4 w-4 text-primary" />
                      {String(lbl)}
                    </button>
                  );
                })}
              </div>
            </Section>

            <Section title="Size & Transform">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["Width", node.width, (v: number) => onUpdateNode({ width: Math.max(12, v) })],
                    ["Height", node.height, (v: number) => onUpdateNode({ height: Math.max(8, v) })],
                    ["X", node.x, (v: number) => onUpdateNode({ x: v })],
                    ["Y", node.y, (v: number) => onUpdateNode({ y: v })],
                  ] as const
                ).map(([lbl, val, fn]) => (
                  <label key={lbl} className="rounded-lg border border-border bg-card px-2.5 py-1.5">
                    <span className="text-[9.5px] font-mono text-muted-foreground">{lbl}</span>
                    <input type="number" value={Math.round(val)} onChange={(e) => fn(Number(e.target.value) || 0)} className="block w-full bg-transparent font-mono text-xs font-semibold text-foreground outline-hidden" />
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <div className="flex justify-between text-[11px] text-muted-foreground"><span>Opacity</span><span className="font-mono">{Math.round(node.opacity * 100)}%</span></div>
                  <input type="range" min={0.05} max={1} step={0.05} value={node.opacity} onChange={(e) => onUpdateNode({ opacity: Number(e.target.value) })} className="w-full accent-primary" />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-muted-foreground"><span>Rotate</span><span className="font-mono">{node.rotation}°</span></div>
                  <input type="range" min={-180} max={180} value={node.rotation} onChange={(e) => onUpdateNode({ rotation: Number(e.target.value) })} className="w-full accent-primary" />
                </div>
              </div>
            </Section>
          </>
        )}
      </div>
    </aside>
  );
}
