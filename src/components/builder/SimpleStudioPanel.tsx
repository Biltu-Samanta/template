"use client";

import {
  AlignCenter,
  Eye,
  EyeOff,
  ImagePlus,
  Palette,
  Sparkles,
  Trash2,
  Type,
  Wand2,
  Zap,
} from "lucide-react";
import { FONT_OPTIONS, type SceneCanvasConfig, type SceneDocument, type SceneNode } from "@/types/scene";
import { TemplateControls } from "./TemplateControls";
import { PRO_COLORS, SPEED_PRESETS } from "./studio-tokens";

export interface ThemeShuffle {
  id: string;
  name: string;
  bg1: string;
  bg2: string;
  accent: string;
  accent2: string;
  ink: string;
  muted: string;
  card: string;
}

export const SIMPLE_THEMES: ThemeShuffle[] = [
  { id: "cyber", name: "Cyber Mint", bg1: "#0c1d19", bg2: "#090f16", accent: "#34d399", accent2: "#38bdf8", ink: "#e6edf3", muted: "#9fb1ad", card: "#0b1516" },
  { id: "aurora", name: "Aurora Glass", bg1: "#131738", bg2: "#0b1120", accent: "#22d3ee", accent2: "#c084fc", ink: "#f1f5f9", muted: "#94a3b8", card: "#10172b" },
  { id: "warm", name: "Warm Film", bg1: "#1f1b18", bg2: "#14110f", accent: "#f59e0b", accent2: "#6ee7b7", ink: "#fafaf9", muted: "#d6d3d1", card: "#292524" },
  { id: "paper", name: "Clean Paper", bg1: "#f6f1e7", bg2: "#ede6d6", accent: "#c81e1e", accent2: "#18181b", ink: "#18181b", muted: "#52525b", card: "#fffdf8" },
  { id: "coral", name: "Sunset Coral", bg1: "#1f121e", bg2: "#0f0d16", accent: "#fb7185", accent2: "#fbbf24", ink: "#fdf2f8", muted: "#cbd5e1", card: "#221524" },
  { id: "gold", name: "Midnight Gold", bg1: "#0f172a", bg2: "#0b1220", accent: "#d4af37", accent2: "#38bdf8", ink: "#fef3c7", muted: "#94a3b8", card: "#162138" },
];

export const FONT_PAIRS = [
  { id: "sans", label: "Modern Sans", value: (FONT_OPTIONS[1]?.value ?? "monospace") },
  { id: "serif", label: "Editorial Serif", value: (FONT_OPTIONS[5]?.value ?? "monospace") },
  { id: "mono", label: "Dev Mono", value: (FONT_OPTIONS[0]?.value ?? "monospace") },
  { id: "bold", label: "Poster Bold", value: (FONT_OPTIONS[6]?.value ?? "monospace") },
];

interface Props {
  scene: SceneDocument;
  selectedNode: SceneNode | null;
  onUpdateCanvas: (patch: Partial<SceneCanvasConfig>) => void;
  onApplyTheme: (theme: ThemeShuffle) => void;
  onApplyFont: (fontFamily: string) => void;
  onAutoTidy: () => void;
  onToggleTypeVisible: (types: SceneNode["type"][]) => void;
  onUpdateNode: (patch: Partial<SceneNode>) => void;
  onDeleteNode: () => void;
  onSwitchToPro: () => void;
}

export function SimpleStudioPanel({
  scene,
  selectedNode,
  onUpdateCanvas,
  onApplyTheme,
  onApplyFont,
  onAutoTidy,
  onToggleTypeVisible,
  onUpdateNode,
  onDeleteNode,
  onSwitchToPro,
}: Props) {
  function isTypeShown(types: SceneNode["type"][]) {
    return scene.nodes.some((n) => types.includes(n.type) && n.visible);
  }
  function hasType(types: SceneNode["type"][]) {
    return scene.nodes.some((n) => types.includes(n.type));
  }
  function uploadPhoto(file: File | undefined) {
    if (!file || !selectedNode || selectedNode.type !== "image") return;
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

  return (
    <aside className="flex h-full w-[296px] shrink-0 flex-col border-l border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm font-bold text-foreground">
            <Wand2 className="h-4 w-4 text-primary" />
            Design essentials
          </div>
          <button
            onClick={onSwitchToPro}
            className="rounded-md border border-border bg-muted px-2 py-0.5 text-[10px] font-mono text-primary hover:bg-muted cursor-pointer"
          >
            Advanced →
          </button>
        </div>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Fine-tune your colors, typography, and sections.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <TemplateControls scene={scene} onUpdateCanvas={onUpdateCanvas} onApplyFont={onApplyFont} onApplyTheme={onApplyTheme}/>
        {/* Selected Quick Edit Card */}
        {selectedNode && (
          <div className="space-y-3 rounded-2xl border border-primary/35 bg-primary/[0.06] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-foreground truncate">
                Editing: {selectedNode.name}
              </span>
              <button
                onClick={onDeleteNode}
                className="rounded-md p-1 text-destructive hover:bg-destructive/20 cursor-pointer"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {selectedNode.type === "text" && (
              <textarea
                rows={2}
                value={selectedNode.text}
                onChange={(e) => onUpdateNode({ text: e.target.value } as Partial<SceneNode>)}
                className="w-full rounded-xl border border-border bg-card p-2 text-xs text-foreground outline-hidden focus:border-primary"
              />
            )}

            {selectedNode.type === "image" && (
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-black/25 py-2.5 text-xs font-semibold text-primary hover:bg-primary/15">
                <ImagePlus className="h-4 w-4" />
                Change Photo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
              </label>
            )}

            {selectedNode.type === "tech_badge" && (
              <div className="grid grid-cols-3 gap-1">
                {(["both", "logo", "text"] as const).map((dm) => (
                  <button
                    key={dm}
                    onClick={() => onUpdateNode({ displayMode: dm } as Partial<SceneNode>)}
                    className={`rounded-lg border py-1.5 text-[10.5px] font-semibold cursor-pointer ${
                      selectedNode.displayMode === dm
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground"
                    }`}
                  >
                    {dm === "both" ? "Both" : dm === "logo" ? "Logo" : "Text"}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-8 gap-1">
              {PRO_COLORS.slice(0, 8).map((hex) => (
                <button
                  key={hex}
                  onClick={() =>
                    onUpdateNode(
                      selectedNode.type === "text"
                        ? ({ textColor: hex, textGradient: null } as Partial<SceneNode>)
                        : ({ borderColor: hex, glowColor: hex } as Partial<SceneNode>)
                    )
                  }
                  style={{ background: hex }}
                  className="h-5 w-full rounded border border-border cursor-pointer hover:scale-110 transition"
                />
              ))}
            </div>

            <div className="flex items-center gap-1">
              <Zap className="mr-1 h-3 w-3 text-primary" />
              {SPEED_PRESETS.map((sp) => (
                <button
                  key={sp.label}
                  onClick={() =>
                    onUpdateNode({
                      animation: {
                        ...selectedNode.animation,
                        preset: selectedNode.animation.preset === "none" ? "pulse" : selectedNode.animation.preset,
                        duration: sp.value,
                      },
                    })
                  }
                  className="flex-1 rounded-md border border-border bg-card py-1 text-[10px] font-medium text-foreground hover:border-primary/50 cursor-pointer"
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 1-Click Magic Color Themes */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Palette className="h-3.5 w-3.5 text-primary" />
            Color themes
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SIMPLE_THEMES.map((th) => (
              <button
                key={th.id}
                onClick={() => onApplyTheme(th)}
                className="overflow-hidden rounded-xl border border-border bg-card text-left hover:border-primary/60 transition cursor-pointer"
              >
                <div
                  className="flex h-9 items-center justify-end gap-1 px-2"
                  style={{ background: `linear-gradient(135deg, ${th.bg1}, ${th.bg2})` }}
                >
                  <span className="h-3.5 w-3.5 rounded-full border border-border" style={{ background: th.accent }} />
                  <span className="h-3.5 w-3.5 rounded-full border border-border" style={{ background: th.accent2 }} />
                </div>
                <div className="px-2.5 py-1.5 text-[11px] font-semibold text-foreground">{th.name}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 1-Click Font Pair */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Type className="h-3.5 w-3.5 text-primary" />
            Font Style
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {FONT_PAIRS.map((fp) => (
              <button
                key={fp.id}
                onClick={() => onApplyFont(fp.value)}
                style={{ fontFamily: fp.value }}
                className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-primary/50 cursor-pointer"
              >
                {fp.label}
              </button>
            ))}
          </div>
        </div>

        {/* Quick Section Toggles */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Show / Hide Sections
          </div>
          <div className="space-y-1.5">
            {(
              [
                ["Profile Photo", ["image"]],
                ["Stats / KPIs", ["stat_card"]],
                ["Featured Repos", ["repo_card"]],
                ["Language Bar", ["lang_bar"]],
                ["3D Skyline / City", ["city"]],
                ["Commit Snake", ["snake"]],
              ] as [string, SceneNode["type"][]][]
            )
              .filter(([, types]) => hasType(types))
              .map(([label, types]) => {
                const shown = isTypeShown(types);
                return (
                  <button
                    key={label}
                    onClick={() => onToggleTypeVisible(types)}
                    className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium cursor-pointer transition ${
                      shown
                        ? "border-border bg-card text-foreground"
                        : "border-border bg-card text-muted-foreground"
                    }`}
                  >
                    <span>{label}</span>
                    {shown ? <Eye className="h-3.5 w-3.5 text-primary" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                );
              })}
          </div>
        </div>

        {/* Magic Auto-Tidy */}
        <button
          onClick={onAutoTidy}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/15 py-2.5 text-xs font-bold text-primary hover:bg-primary/25 cursor-pointer"
        >
          <AlignCenter className="h-4 w-4" />
          Auto-Tidy Alignment
        </button>
      </div>
    </aside>
  );
}
