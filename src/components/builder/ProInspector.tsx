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
  ExternalLink,
  ImagePlus,
  MousePointerClick,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import {
  COMPUTER_LANGUAGES,
  COMPUTER_VARIANTS,
  CONTRIBUTION_GAMES,
  DIVIDER_VARIANTS,
  FONT_OPTIONS,
  LANG_BAR_VARIANTS,
  LINK_STYLES,
  LOGO_MOTIONS,
  LOGO_STYLES,
  REPO_CARD_VARIANTS,
  STAT_CARD_VARIANTS,
  type AnimationEasing,
  type AnimationPreset,
  type ComputerLanguage,
  type ComputerVariant,
  type ContributionGame,
  type DividerVariant,
  type FillSpec,
  type LangBarVariant,
  type LinkPlatform,
  type LinkStyle,
  type LogoMotion,
  type LogoStyle,
  type RepoCardVariant,
  type SceneCanvasConfig,
  type SceneNode,
  type StatCardVariant,
} from "@/types/scene";
import { fitImportedSize, importCustomImage, importCustomLogo } from "@/lib/image-import";
import {
  LINK_PLATFORMS,
  defaultSizeForLinkStyle,
  detectPlatformFromUrl,
  getLinkPlatform,
  renderLinkIconMarkup,
  sanitizeLinkUrl,
} from "@/lib/social-links";
import { TECH_LOGOS, getTechLogo, renderTechLogoSvg } from "@/lib/tech-logos";
import { FontPicker } from "./FontPicker";
import {
  GRADIENT_PRESETS,
  PRO_COLORS,
  SPEED_PRESETS,
  TEXT_GRADIENT_PRESETS,
  gradientToCss,
} from "./studio-tokens";

function FontSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = FONT_OPTIONS.find((f) => f.value === value);
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-3 py-2 text-left text-xs text-foreground hover:border-primary/50 cursor-pointer"
      >
        <span style={{ fontFamily: value }} className="truncate font-semibold">
          {current?.label ?? "Choose font"}
        </span>
        <span className="ml-2 shrink-0 text-[10px] font-mono text-muted-foreground">
          {open ? "Hide" : `${FONT_OPTIONS.length} fonts`}
        </span>
      </button>
      {open && (
        <FontPicker
          currentFont={value}
          compact
          onSelectFont={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

interface Props {
  node: SceneNode | null;
  canvas: SceneCanvasConfig;
  activeTab: "design" | "animate" | "position";
  onTabChange: (tab: "design" | "animate" | "position") => void;
  onUpdateNode: (patch: Partial<SceneNode>) => void;
  onUpdateCanvas: (patch: Partial<SceneCanvasConfig>) => void;
  onDeleteNode: () => void;
  onOpenCanvasSettings?: () => void;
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
  allowNone = false,
}: {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  allowNone?: boolean;
}) {
  const isTransparent = !value || value.toLowerCase() === "transparent" || value.toLowerCase() === "none";
  const checkerBg =
    "repeating-conic-gradient(#d1d5db 0% 25%, #ffffff 0% 50%) 50% / 8px 8px";
  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>{label}</span>
          <div className="flex items-center gap-1">
            {allowNone && (
              <button
                type="button"
                aria-pressed={isTransparent}
                onClick={() => onChange("transparent")}
                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium cursor-pointer transition ${
                  isTransparent
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                None
              </button>
            )}
            <label className="relative flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-foreground">
              <span
                className="inline-block h-3.5 w-3.5 rounded-sm border border-border"
                style={{ background: isTransparent ? checkerBg : value }}
              />
              <input
                type="color"
                value={!isTransparent && value.startsWith("#") && value.length >= 7 ? value.slice(0, 7) : "#34d399"}
                onChange={(e) => onChange(e.target.value)}
                className="sr-only"
              />
              {isTransparent ? "Transparent" : value}
            </label>
          </div>
        </div>
      )}
      <div className="grid grid-cols-8 gap-1.5">
        {allowNone && (
          <button
            type="button"
            onClick={() => onChange("transparent")}
            title="No color (transparent)"
            aria-label="Transparent (no color)"
            style={{ background: checkerBg }}
            className={`relative h-6 w-full overflow-hidden rounded-md border transition cursor-pointer ${
              isTransparent
                ? "border-primary ring-2 ring-primary/60"
                : "border-border hover:border-foreground"
            }`}
          >
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="block h-[1.5px] w-7 -rotate-45 bg-destructive" />
            </span>
          </button>
        )}
        {PRO_COLORS.map((hex) => (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            title={hex}
            style={{ background: hex }}
            className={`h-6 w-full rounded-md border transition cursor-pointer hover:scale-110 ${
              !isTransparent && value.toLowerCase() === hex.toLowerCase()
                ? "border-border ring-2 ring-primary/70"
                : "border-border"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export function GradientPicker({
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
  onDeleteNode,
  onOpenCanvasSettings,
}: Props) {
  const [showAdvancedAnim, setShowAdvancedAnim] = useState(false);
  const [uploadError, setUploadError] = useState("");

  async function uploadPhoto(file: File | undefined) {
    if (!file || !node || node.type !== "image") return;
    setUploadError("");
    try {
      const res = await importCustomImage(file);
      const fit = fitImportedSize(res.width, res.height, Math.max(node.width, 320), Math.max(node.height, 220));
      onUpdateNode({
        sourceMode: "custom_data",
        customDataUri: res.dataUri,
        objectFit: res.isGif ? "contain" : node.objectFit,
        altText: res.name,
        ...(node.sourceMode !== "custom_data" ? fit : {}),
      } as Partial<SceneNode>);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not import image.");
    }
  }

  async function uploadBadgeLogo(file: File | undefined) {
    if (!file || !node || node.type !== "tech_badge") return;
    setUploadError("");
    try {
      const res = await importCustomLogo(file);
      onUpdateNode({
        customIconDataUri: res.dataUri,
        label: node.label || res.name,
      } as Partial<SceneNode>);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not import logo.");
    }
  }

  // Right panel only displays properties of the currently selected item or object.
  if (!node) {
    return (
      <aside className="flex h-full w-full shrink-0 flex-col border-l border-border bg-card">
        <div className="border-b border-border px-4 py-3.5">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            Object Properties
          </div>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            Inspect and edit the selected canvas item.
          </p>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-border bg-muted/50 text-primary">
            <MousePointerClick className="h-5 w-5" />
          </div>
          <div className="text-sm font-semibold text-foreground">No element selected</div>
          <p className="mt-1 max-w-[220px] text-[11.5px] leading-relaxed text-muted-foreground">
            Click any item on the canvas or in the <b className="text-foreground">Layers</b> panel to edit its design, motion, and position here.
          </p>
          {onOpenCanvasSettings && (
            <button
              type="button"
              onClick={onOpenCanvasSettings}
              className="mt-4 inline-flex items-center gap-1.5 rounded-[5px] border border-input bg-card px-3 py-1.5 text-[12px] font-medium text-foreground transition hover:border-foreground cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Canvas &amp; Theme
            </button>
          )}
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-[308px] shrink-0 flex-col border-l border-border bg-card">
      {/* Clean header */}
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-medium capitalize text-primary">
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
                  <FontSelect
                    value={node.fontFamily}
                    onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)}
                  />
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
                <Section title="Font">
                  <FontSelect
                    value={node.fontFamily}
                    onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)}
                  />
                </Section>
                <Section title="Text Color">
                  <SwatchRow value={node.textColor} onChange={(textColor) => onUpdateNode({ textColor } as Partial<SceneNode>)} />
                </Section>
              </>
            )}

            {/* IMAGE */}
            {node.type === "image" && (
              <>
                <Section title="Image / GIF Source">
                  <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed border-primary/45 bg-primary/[0.06] py-5 text-xs font-semibold text-primary hover:bg-primary/15 transition">
                    <ImagePlus className="h-5 w-5" />
                    Import Custom Image / GIF
                    <span className="text-[10px] font-normal text-muted-foreground">PNG, JPG, WebP, GIF, SVG</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
                  </label>
                  {uploadError && (
                    <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-[11px] text-destructive">
                      {uploadError}
                    </p>
                  )}
                  {node.sourceMode === "custom_data" && node.customDataUri?.startsWith("data:image/gif") && (
                    <div className="rounded-lg border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-mono text-primary">
                      Animated GIF embedded self-contained
                    </div>
                  )}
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

            {/* CUSTOM LINK */}
            {node.type === "link" && (
              <>
                <Section title="Destination URL">
                  <div className="flex gap-1.5">
                    <input
                      aria-label="Link URL"
                      value={node.url}
                      onChange={(e) => onUpdateNode({ url: e.target.value } as Partial<SceneNode>)}
                      placeholder={getLinkPlatform(node.platform).placeholder}
                      className="min-w-0 flex-1 rounded-xl border border-border bg-card px-2.5 py-2 font-mono text-[11px] text-foreground outline-hidden focus:border-primary"
                    />
                    {sanitizeLinkUrl(node.url) && (
                      <a
                        href={sanitizeLinkUrl(node.url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Test link"
                        className="flex shrink-0 items-center justify-center rounded-xl border border-primary/40 bg-primary/15 px-2.5 text-primary hover:bg-primary/25"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                  {!sanitizeLinkUrl(node.url) && node.url.trim() && (
                    <p className="text-[10.5px] text-destructive">
                      Enter a valid http(s) URL or email address.
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const detected = detectPlatformFromUrl(node.url);
                      const meta = getLinkPlatform(detected);
                      onUpdateNode({
                        platform: detected,
                        iconColor: meta.brandColor,
                        borderColor: meta.brandColor,
                      } as Partial<SceneNode>);
                    }}
                    className="w-full rounded-lg border border-border bg-muted py-1.5 text-[10.5px] font-semibold text-foreground hover:border-primary/50 cursor-pointer"
                  >
                    Auto-detect Platform from URL
                  </button>
                  <p className="text-[10px] leading-snug text-muted-foreground">
                    Clickable inside standalone SVGs and automatically exported as clickable badges in <code className="font-mono">README.md</code>.
                  </p>
                </Section>

                <Section title="Label & Style">
                  <input
                    aria-label="Link label"
                    value={node.label}
                    onChange={(e) => onUpdateNode({ label: e.target.value, name: `${e.target.value || "Link"} Link` } as Partial<SceneNode>)}
                    className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground outline-hidden focus:border-primary"
                    placeholder="Display label (e.g. Portfolio)"
                  />
                  <input
                    aria-label="Link handle or subtitle"
                    value={node.subtitle ?? ""}
                    onChange={(e) => onUpdateNode({ subtitle: e.target.value } as Partial<SceneNode>)}
                    className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground outline-hidden focus:border-primary"
                    placeholder="@handle or subtitle (optional)"
                  />
                  <div className="grid grid-cols-5 gap-1">
                    {LINK_STYLES.map((st) => (
                      <button
                        key={st.id}
                        title={st.hint}
                        onClick={() => {
                          const sz = defaultSizeForLinkStyle(st.id, node.label, Boolean(node.subtitle));
                          onUpdateNode({
                            linkStyle: st.id as LinkStyle,
                            width: sz.width,
                            height: sz.height,
                            borderRadius: st.id === "card" || st.id === "icon_only" ? 12 : 99,
                            showArrow: st.id !== "icon_only",
                            showSubtitle: st.id === "card" ? true : node.showSubtitle,
                          } as Partial<SceneNode>);
                        }}
                        className={`rounded-lg border py-1.5 text-[10px] font-semibold cursor-pointer ${
                          node.linkStyle === st.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 pt-1 text-xs text-foreground">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={node.showArrow}
                        onChange={(e) => onUpdateNode({ showArrow: e.target.checked } as Partial<SceneNode>)}
                        className="h-3.5 w-3.5 accent-primary"
                      />
                      Arrow ↗
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={node.showSubtitle}
                        onChange={(e) => onUpdateNode({ showSubtitle: e.target.checked } as Partial<SceneNode>)}
                        className="h-3.5 w-3.5 accent-primary"
                      />
                      Subtitle
                    </label>
                  </div>
                  <FontSelect
                    value={node.fontFamily}
                    onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)}
                  />
                </Section>

                <Section title={`Platform Icon (${LINK_PLATFORMS.length})`}>
                  <div className="grid max-h-48 grid-cols-6 gap-1.5 overflow-y-auto pr-1">
                    {LINK_PLATFORMS.map((pl) => (
                      <button
                        key={pl.id}
                        title={pl.label}
                        onClick={() =>
                          onUpdateNode({
                            platform: pl.id as LinkPlatform,
                            iconColor: pl.brandColor,
                            borderColor: pl.brandColor,
                          } as Partial<SceneNode>)
                        }
                        className={`flex h-9 items-center justify-center rounded-lg border bg-[#0d1117] cursor-pointer transition ${
                          node.platform === pl.id ? "border-primary ring-1 ring-primary" : "border-border hover:border-primary/50"
                        }`}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          dangerouslySetInnerHTML={{ __html: renderLinkIconMarkup(pl, pl.brandColor) }}
                        />
                      </button>
                    ))}
                  </div>
                  <SwatchRow
                    value={node.iconColor}
                    onChange={(iconColor) => onUpdateNode({ iconColor } as Partial<SceneNode>)}
                    label="Accent / Icon Color"
                  />
                  <SwatchRow
                    value={node.textColor}
                    onChange={(textColor) => onUpdateNode({ textColor } as Partial<SceneNode>)}
                    label="Label Color"
                  />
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
                  <FontSelect
                    value={node.fontFamily}
                    onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)}
                  />
                </Section>

                <Section title="Logo Quality & Style">
                  <div className="grid grid-cols-3 gap-1.5">
                    {LOGO_STYLES.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => onUpdateNode({ logoStyle: st.id } as Partial<SceneNode>)}
                        title={st.hint}
                        className={`rounded-lg border py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                          (node.logoStyle ?? "brand") === st.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex justify-between text-[11px] text-muted-foreground"><span>Icon Size</span><span className="font-mono">{node.iconSize}px</span></div>
                      <input
                        aria-label="Logo icon size"
                        type="range"
                        min={12}
                        max={160}
                        value={node.iconSize}
                        onChange={(e) => {
                          const nextSize = Number(e.target.value);
                          const bc = (node.borderColor || "").trim().toLowerCase();
                          const hasVisBorder = node.borderWidth > 0 && bc !== "" && bc !== "transparent" && bc !== "none";
                          const pad = hasVisBorder || node.fill.kind !== "none" ? 12 : 4;
                          const nextH =
                            node.displayMode === "logo"
                              ? Math.max(24, nextSize + pad)
                              : Math.max(node.height, nextSize + pad);
                          const nextW =
                            node.displayMode === "logo"
                              ? Math.max(24, nextSize + pad)
                              : node.displayMode === "both"
                                ? Math.max(node.width, Math.round(nextSize + node.gap + node.label.length * node.fontSize * 0.65 + 24))
                                : node.width;
                          onUpdateNode({ iconSize: nextSize, width: nextW, height: nextH } as Partial<SceneNode>);
                        }}
                        className="w-full accent-primary"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-muted-foreground"><span>Gap</span><span className="font-mono">{node.gap}px</span></div>
                      <input type="range" min={2} max={24} value={node.gap} onChange={(e) => onUpdateNode({ gap: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
                    </div>
                  </div>
                  <SwatchRow
                    value={node.iconColor}
                    onChange={(iconColor) => onUpdateNode({ iconColor } as Partial<SceneNode>)}
                    label="Mono / Outline Color"
                  />
                  <button
                    onClick={() => {
                      const lg = getTechLogo(node.techId);
                      onUpdateNode({ iconColor: lg.defaultColor, logoStyle: "brand" } as Partial<SceneNode>);
                    }}
                    className="w-full rounded-lg border border-border bg-muted py-1.5 text-[10.5px] font-semibold text-foreground hover:border-primary/50 cursor-pointer"
                  >
                    Use Official Brand Color
                  </button>
                </Section>

                <Section title="Static / Animated Logo">
                  <div className="grid grid-cols-4 gap-1">
                    {LOGO_MOTIONS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => onUpdateNode({ logoMotion: m.id } as Partial<SceneNode>)}
                        className={`rounded-lg border py-1.5 text-[10px] font-semibold cursor-pointer ${
                          (node.logoMotion ?? "static") === m.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </Section>

                <Section title="Custom Third-Party Logo / GIF">
                  <label className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-primary/45 bg-primary/[0.06] py-3.5 text-xs font-semibold text-primary hover:bg-primary/15 transition">
                    <ImagePlus className="h-4 w-4" />
                    Import Custom Logo (Any Format)
                    <span className="text-[9.5px] font-normal text-muted-foreground">PNG, SVG, GIF, WebP, JPG, ICO, BMP</span>
                    <input
                      type="file"
                      accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.svg,.ico,.avif,.bmp,.tif,.tiff"
                      className="hidden"
                      onChange={(e) => {
                        void uploadBadgeLogo(e.target.files?.[0]);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                  {uploadError && <p className="text-[10.5px] text-destructive">{uploadError}</p>}
                  {node.customIconDataUri && (
                    <button
                      onClick={() => onUpdateNode({ customIconDataUri: null } as Partial<SceneNode>)}
                      className="w-full rounded-lg border border-border bg-card py-1.5 text-[11px] font-semibold text-foreground hover:border-destructive/50 cursor-pointer"
                    >
                      Revert to Official Logo
                    </button>
                  )}
                </Section>

                <Section title={`Swap Official Logo (${TECH_LOGOS.length})`}>
                  <div className="grid max-h-56 grid-cols-6 gap-1.5 overflow-y-auto pr-1">
                    {TECH_LOGOS.map((lg) => {
                      const prev = renderTechLogoSvg(lg, {
                        style: node.logoStyle ?? "brand",
                        color: lg.defaultColor,
                        uid: `ins-${lg.id}-${node.logoStyle ?? "brand"}`,
                      });
                      return (
                        <button
                          key={lg.id}
                          title={lg.label}
                          onClick={() =>
                            onUpdateNode({
                              techId: lg.id,
                              label: lg.label,
                              iconColor: lg.defaultColor,
                              customIconDataUri: null,
                            } as Partial<SceneNode>)
                          }
                          className={`flex h-9 items-center justify-center rounded-lg border cursor-pointer transition bg-[#0d1117] ${
                            node.techId === lg.id && !node.customIconDataUri
                              ? "border-primary ring-1 ring-primary"
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <svg
                            width="16"
                            height="16"
                            viewBox="-3 -3 30 30"
                            dangerouslySetInnerHTML={{
                              __html: `${prev.defs ? `<defs>${prev.defs}</defs>` : ""}<g${prev.filterAttr}>${prev.markup}</g>`,
                            }}
                          />
                        </button>
                      );
                    })}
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
                <Section title="Card Style Variant">
                  <div className="grid grid-cols-2 gap-1.5">
                    {STAT_CARD_VARIANTS.map((v) => (
                      <button
                        key={v.id}
                        title={v.hint}
                        onClick={() =>
                          onUpdateNode({
                            variant: v.id as StatCardVariant,
                            ...(v.id === "pill_badge" ? { height: 64, width: Math.max(node.width, 224) } : {}),
                            ...(v.id === "gauge" ? { width: Math.max(node.width, 212), height: Math.max(node.height, 92) } : {}),
                          } as Partial<SceneNode>)
                        }
                        className={`rounded-lg border px-2 py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                          (node.variant ?? "classic") === v.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </Section>
                <Section title="Live GitHub Metric">
                  <select value={node.metric} onChange={(e) => onUpdateNode({ metric: e.target.value } as Partial<SceneNode>)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground">
                    {["contributions", "public_repos", "own_repos", "best_streak", "current_streak", "stars", "forks", "followers", "active_days"].map((m) => (
                      <option key={m} value={m}>{m.replace("_", " ")}</option>
                    ))}
                  </select>
                  <input value={node.label} onChange={(e) => onUpdateNode({ label: e.target.value } as Partial<SceneNode>)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground" placeholder="Label" />
                  <input value={node.sublabel} onChange={(e) => onUpdateNode({ sublabel: e.target.value } as Partial<SceneNode>)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground" placeholder="Sublabel" />
                </Section>
                <Section title="Accent Color & Font">
                  <SwatchRow value={node.accentColor} onChange={(accentColor) => onUpdateNode({ accentColor } as Partial<SceneNode>)} />
                  <FontSelect value={node.fontFamily} onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)} />
                </Section>
              </>
            )}

            {node.type === "lang_bar" && (
              <>
                <Section title="Chart Style Variant">
                  <div className="grid grid-cols-2 gap-1.5">
                    {LANG_BAR_VARIANTS.map((v) => (
                      <button
                        key={v.id}
                        title={v.hint}
                        onClick={() =>
                          onUpdateNode({
                            variant: v.id as LangBarVariant,
                            ...(v.id === "donut" || v.id === "bars_list" || v.id === "vertical_cols" || v.id === "radar"
                              ? { height: Math.max(node.height, 130) }
                              : {}),
                            ...(v.id === "pills" ? { height: Math.max(node.height, 108) } : {}),
                          } as Partial<SceneNode>)
                        }
                        className={`rounded-lg border px-2 py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                          (node.variant ?? "bar") === v.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </Section>
                <Section title="Language Chart Options">
                  <input value={node.title} onChange={(e) => onUpdateNode({ title: e.target.value } as Partial<SceneNode>)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground" placeholder="Section title" />
                  <label className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                    <span>Show Legend</span>
                    <input type="checkbox" checked={node.showLegend} onChange={(e) => onUpdateNode({ showLegend: e.target.checked } as Partial<SceneNode>)} className="h-4 w-4 accent-primary" />
                  </label>
                  <FontSelect value={node.fontFamily} onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)} />
                </Section>
              </>
            )}

            {node.type === "repo_card" && (
              <>
                <Section title="Card Style Variant">
                  <div className="grid grid-cols-2 gap-1.5">
                    {REPO_CARD_VARIANTS.map((v) => (
                      <button
                        key={v.id}
                        title={v.hint}
                        onClick={() => onUpdateNode({ variant: v.id as RepoCardVariant } as Partial<SceneNode>)}
                        className={`rounded-lg border px-2 py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                          (node.variant ?? "classic") === v.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                </Section>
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
                <Section title="Accent Color & Font">
                  <SwatchRow value={node.accentColor} onChange={(accentColor) => onUpdateNode({ accentColor } as Partial<SceneNode>)} />
                  <FontSelect value={node.fontFamily} onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)} />
                </Section>
              </>
            )}

            {node.type === "divider" && (
              <Section title={`PCB & Line Style (${DIVIDER_VARIANTS.length})`}>
                <div className="grid grid-cols-2 gap-1.5">
                  {DIVIDER_VARIANTS.map((v) => (
                    <button
                      key={v.id}
                      title={v.hint}
                      onClick={() => onUpdateNode({ variant: v.id as DividerVariant } as Partial<SceneNode>)}
                      className={`rounded-lg border px-2 py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                        node.variant === v.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
                <SwatchRow value={node.strokeColor} onChange={(strokeColor) => onUpdateNode({ strokeColor } as Partial<SceneNode>)} label="Primary Trace" />
                <SwatchRow value={node.secondaryColor} onChange={(secondaryColor) => onUpdateNode({ secondaryColor } as Partial<SceneNode>)} label="Secondary Trace" />
                <label className="flex items-center justify-between text-xs text-foreground cursor-pointer">
                  <span>Animated Packets</span>
                  <input type="checkbox" checked={node.showPackets} onChange={(e) => onUpdateNode({ showPackets: e.target.checked } as Partial<SceneNode>)} className="h-4 w-4 accent-primary" />
                </label>
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>Pulse Speed</span><span className="font-mono text-foreground">{node.packetSpeed}s</span>
                </div>
                <input type="range" min={0.8} max={10} step={0.2} value={node.packetSpeed} onChange={(e) => onUpdateNode({ packetSpeed: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
              </Section>
            )}

            {(node.type === "city" || node.type === "snake") && (
              <>
                {node.type === "snake" && (
                  <Section title="Contribution Game">
                    <div className="grid grid-cols-2 gap-1.5">
                      {CONTRIBUTION_GAMES.map((g) => {
                        const active = (node.game ?? "snake") === g.id;
                        return (
                          <button
                            key={g.id}
                            onClick={() =>
                              onUpdateNode({
                                game: g.id,
                                title: g.defaultTitle,
                                name: g.label,
                              } as Partial<SceneNode>)
                            }
                            className={`rounded-lg border px-2 py-2 text-[11px] font-semibold cursor-pointer transition ${
                              active
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border bg-card text-foreground hover:border-primary/50"
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      value={node.title}
                      onChange={(e) => onUpdateNode({ title: e.target.value } as Partial<SceneNode>)}
                      className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground"
                      placeholder="Game header title"
                    />
                  </Section>
                )}
                <Section title={node.type === "city" ? "Skyline Colors & Font" : "Game Colors, Speed & Font"}>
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
                  <SwatchRow
                    value={node.accentSecondary}
                    onChange={(accentSecondary) => onUpdateNode({ accentSecondary } as Partial<SceneNode>)}
                    label="Secondary Color"
                  />
                  <FontSelect
                    value={node.fontFamily}
                    onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)}
                  />
                  {node.type === "snake" && (
                    <>
                      <div className="flex justify-between text-[11px] text-muted-foreground pt-1">
                        <span>Game Speed</span><span className="font-mono text-primary">{node.sweepSeconds}s</span>
                      </div>
                      <input type="range" min={6} max={42} value={node.sweepSeconds} onChange={(e) => onUpdateNode({ sweepSeconds: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
                    </>
                  )}
                </Section>
              </>
            )}

            {node.type === "pond" && (
              <>
                <Section title="Koi Pond Settings">
                  <input
                    value={node.title}
                    onChange={(e) => onUpdateNode({ title: e.target.value } as Partial<SceneNode>)}
                    className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground"
                    placeholder="Pond header title"
                  />
                  <FontSelect
                    value={node.fontFamily}
                    onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)}
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground pt-1">
                    <span>Swim Pace</span><span className="font-mono text-primary">{node.speedSeconds}s</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={36}
                    value={node.speedSeconds}
                    onChange={(e) => onUpdateNode({ speedSeconds: Number(e.target.value) } as Partial<SceneNode>)}
                    className="w-full accent-primary"
                  />
                </Section>
                <Section title="Water & Koi Colors">
                  <SwatchRow value={node.waterColor} onChange={(waterColor) => onUpdateNode({ waterColor } as Partial<SceneNode>)} label="Shallow Water" />
                  <SwatchRow value={node.deepColor} onChange={(deepColor) => onUpdateNode({ deepColor } as Partial<SceneNode>)} label="Deep Water" />
                  <SwatchRow value={node.fishPrimary} onChange={(fishPrimary) => onUpdateNode({ fishPrimary } as Partial<SceneNode>)} label="Small / Mid Fish" />
                  <SwatchRow value={node.fishSecondary} onChange={(fishSecondary) => onUpdateNode({ fishSecondary } as Partial<SceneNode>)} label="Large Fish" />
                  <SwatchRow value={node.fishTertiary} onChange={(fishTertiary) => onUpdateNode({ fishTertiary } as Partial<SceneNode>)} label="Giant Koi Accent" />
                </Section>
              </>
            )}

            {node.type === "computer" && (
              <>
                <Section title="Computer Rig">
                  <div className="grid grid-cols-1 gap-1.5">
                    {COMPUTER_VARIANTS.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => onUpdateNode({ variant: v.id, name: v.label } as Partial<SceneNode>)}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left cursor-pointer transition ${
                          node.variant === v.id
                            ? "border-primary bg-primary/15 text-primary"
                            : "border-border bg-card text-foreground hover:border-primary/50"
                        }`}
                      >
                        <span className="text-xs font-semibold">{v.label}</span>
                        <span className="text-[10px] text-muted-foreground">{v.subtitle}</span>
                      </button>
                    ))}
                  </div>
                </Section>
                <Section title="Running Code Stream">
                  <div className="flex flex-wrap gap-1.5">
                    {COMPUTER_LANGUAGES.map((l) => (
                      <button
                        key={l.id}
                        onClick={() => onUpdateNode({ language: l.id } as Partial<SceneNode>)}
                        className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                          node.language === l.id
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-card text-foreground"
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      onUpdateNode({ seed: Math.floor(Math.random() * 999999) + 1 } as Partial<SceneNode>)
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/15 py-2 text-xs font-bold text-primary hover:bg-primary/25 cursor-pointer"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                    Randomize Code
                  </button>
                  <input
                    value={node.title}
                    onChange={(e) => onUpdateNode({ title: e.target.value } as Partial<SceneNode>)}
                    className="w-full rounded-xl border border-border bg-card px-3 py-2 text-xs text-foreground"
                    placeholder="Terminal title"
                  />
                  <FontSelect
                    value={node.fontFamily}
                    onChange={(fontFamily) => onUpdateNode({ fontFamily } as Partial<SceneNode>)}
                  />
                  <div className="flex justify-between text-[11px] text-muted-foreground pt-1">
                    <span>Scroll Speed</span><span className="font-mono text-primary">{node.speedSeconds}s</span>
                  </div>
                  <input type="range" min={3} max={24} value={node.speedSeconds} onChange={(e) => onUpdateNode({ speedSeconds: Number(e.target.value) } as Partial<SceneNode>)} className="w-full accent-primary" />
                </Section>
                <Section title="Computer Colors">
                  <SwatchRow value={node.primaryColor} onChange={(primaryColor) => onUpdateNode({ primaryColor } as Partial<SceneNode>)} label="Primary Code" />
                  <SwatchRow value={node.secondaryColor} onChange={(secondaryColor) => onUpdateNode({ secondaryColor } as Partial<SceneNode>)} label="Secondary Accent" />
                  <SwatchRow value={node.screenColor} onChange={(screenColor) => onUpdateNode({ screenColor } as Partial<SceneNode>)} label="Screen BG" />
                </Section>
              </>
            )}

            {(node.type === "shape" || node.type === "stat_card" || node.type === "repo_card" || node.type === "lang_bar" || node.type === "link") && (
              <Section title="Fill / Gradient">
                <GradientPicker fill={node.fill} onChange={(fill) => onUpdateNode({ fill })} />
              </Section>
            )}

            <Section title="Border & Glow">
              {(() => {
                const borderCol = (node.borderColor || "").trim().toLowerCase();
                const noBorder =
                  node.borderWidth <= 0 ||
                  borderCol === "" ||
                  borderCol === "transparent" ||
                  borderCol === "none";
                return (
                  <div className="space-y-3">
                    <div className="flex rounded-[5px] border border-border bg-muted p-0.5" role="group" aria-label="Border mode">
                      <button
                        type="button"
                        aria-pressed={!noBorder}
                        onClick={() =>
                          onUpdateNode({
                            borderColor:
                              borderCol === "" || borderCol === "transparent" || borderCol === "none"
                                ? "#27272a"
                                : node.borderColor,
                            borderWidth: node.borderWidth > 0 ? node.borderWidth : 1,
                          })
                        }
                        className={`flex-1 rounded-[3px] py-1 text-[11px] font-medium cursor-pointer transition ${
                          !noBorder
                            ? "bg-card text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Visible
                      </button>
                      <button
                        type="button"
                        aria-pressed={noBorder}
                        onClick={() =>
                          onUpdateNode({ borderColor: "transparent", borderWidth: 0 })
                        }
                        className={`flex-1 rounded-[3px] py-1 text-[11px] font-medium cursor-pointer transition ${
                          noBorder
                            ? "bg-card text-foreground shadow-xs"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        No border (transparent)
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Width</span>
                          <span className="font-mono">{noBorder ? "0px" : `${node.borderWidth}px`}</span>
                        </div>
                        <input
                          aria-label="Border width"
                          type="range"
                          min={0}
                          max={8}
                          step={0.5}
                          value={noBorder ? 0 : node.borderWidth}
                          onChange={(e) => {
                            const w = Number(e.target.value);
                            onUpdateNode(
                              w === 0
                                ? { borderWidth: 0, borderColor: "transparent" }
                                : {
                                    borderWidth: w,
                                    borderColor:
                                      borderCol === "" || borderCol === "transparent" || borderCol === "none"
                                        ? "#27272a"
                                        : node.borderColor,
                                  },
                            );
                          }}
                          className="w-full accent-primary"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Radius</span>
                          <span className="font-mono">{node.borderRadius}px</span>
                        </div>
                        <input
                          aria-label="Corner radius"
                          type="range"
                          min={0}
                          max={80}
                          value={node.borderRadius}
                          onChange={(e) => onUpdateNode({ borderRadius: Number(e.target.value) })}
                          className="w-full accent-primary"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-muted-foreground">
                        <span>Glow</span>
                        <span className="font-mono">{node.shadowGlow}%</span>
                      </div>
                      <input
                        aria-label="Glow intensity"
                        type="range"
                        min={0}
                        max={100}
                        value={node.shadowGlow}
                        onChange={(e) => onUpdateNode({ shadowGlow: Number(e.target.value) })}
                        className="w-full accent-primary"
                      />
                    </div>

                    {!noBorder && (
                      <label className="flex items-center justify-between text-[11px] text-foreground cursor-pointer">
                        <span>Dashed border</span>
                        <input
                          type="checkbox"
                          checked={node.borderDashed}
                          onChange={(e) => onUpdateNode({ borderDashed: e.target.checked })}
                          className="h-3.5 w-3.5 accent-primary"
                        />
                      </label>
                    )}

                    <SwatchRow
                      value={noBorder ? "transparent" : node.borderColor}
                      allowNone
                      onChange={(borderColor) =>
                        onUpdateNode(
                          borderColor === "transparent"
                            ? { borderColor: "transparent", borderWidth: 0 }
                            : { borderColor, borderWidth: node.borderWidth > 0 ? node.borderWidth : 1 },
                        )
                      }
                      label="Border Color"
                    />
                  </div>
                );
              })()}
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
