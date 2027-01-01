"use client";

import { useState } from "react";
import { Palette, Plus, Sliders, Trash2 } from "lucide-react";
import type { CanvasBlock, SkinTheme, ThemePalette } from "@/types/skin";

interface Props {
  selectedBlock: CanvasBlock | null;
  theme: SkinTheme;
  mode: "dark" | "light";
  onUpdateBlock: (patch: Partial<CanvasBlock> & { props?: Partial<CanvasBlock["props"]> }) => void;
  onUpdateTheme: (patch: Partial<SkinTheme>) => void;
  onUpdatePalette: (mode: "dark" | "light", key: keyof ThemePalette, value: string) => void;
}

export function PropertyInspector({
  selectedBlock,
  theme,
  mode,
  onUpdateBlock,
  onUpdateTheme,
  onUpdatePalette,
}: Props) {
  const [tab, setTab] = useState<"block" | "theme">("block");
  const palette = mode === "dark" ? theme.dark : theme.light;

  const colorFields: { key: keyof ThemePalette; label: string }[] = [
    { key: "canvasBg", label: "Canvas BG" },
    { key: "panelStart", label: "Panel Start" },
    { key: "panelEnd", label: "Panel End" },
    { key: "cardBg", label: "Card Fill" },
    { key: "border", label: "Border" },
    { key: "textPrimary", label: "Heading Text" },
    { key: "textSecondary", label: "Body Text" },
    { key: "accentPrimary", label: "Accent 1" },
    { key: "accentSecondary", label: "Accent 2" },
    { key: "accentTertiary", label: "Accent 3" },
  ];

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-l border-white/[0.08] bg-[#0a1016]">
      <div className="flex border-b border-white/[0.08] p-2 gap-1.5">
        <button
          onClick={() => setTab("block")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold cursor-pointer transition ${
            tab === "block"
              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/35"
              : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          Block Props
        </button>
        <button
          onClick={() => setTab("theme")}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold cursor-pointer transition ${
            tab === "theme"
              ? "bg-cyan-500/15 text-cyan-300 border border-cyan-400/35"
              : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
          }`}
        >
          <Palette className="h-3.5 w-3.5" />
          Global Theme
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "block" ? (
          selectedBlock ? (
            <>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
                <div className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                  Selected · {selectedBlock.type}
                </div>
                <input
                  value={selectedBlock.label}
                  onChange={(e) => onUpdateBlock({ label: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-sm font-semibold text-white outline-none focus:border-emerald-400/60"
                />
              </div>

              {/* Position & Width */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["X", selectedBlock.x, (v: number) => onUpdateBlock({ x: v })],
                    ["Y", selectedBlock.y, (v: number) => onUpdateBlock({ y: v })],
                    ["Width", selectedBlock.width, (v: number) => onUpdateBlock({ width: Math.max(320, Math.min(860, v)) })],
                  ] as const
                ).map(([lbl, val, setter]) => (
                  <label key={lbl} className="block">
                    <span className="text-[10px] font-mono text-slate-400">{lbl}</span>
                    <input
                      type="number"
                      value={Math.round(val)}
                      onChange={(e) => setter(Number(e.target.value) || 0)}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs font-mono text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                ))}
              </div>

              {/* Title & Subtitle */}
              {(["hud", "projects", "stack", "city", "snake", "custom_text", "footer"].includes(selectedBlock.type)) && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-[11px] text-slate-300">Title</span>
                    <input
                      value={selectedBlock.props.title || ""}
                      onChange={(e) => onUpdateBlock({ props: { title: e.target.value } })}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-300">Subtitle</span>
                    <input
                      value={selectedBlock.props.subtitle || ""}
                      onChange={(e) => onUpdateBlock({ props: { subtitle: e.target.value } })}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                </div>
              )}

              {/* Hero Specific */}
              {selectedBlock.type === "hero" && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="text-[11px] text-slate-300">Status Badge</span>
                    <input
                      value={selectedBlock.props.badge || ""}
                      onChange={(e) => onUpdateBlock({ props: { badge: e.target.value } })}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-300">Typing Roles (comma-separated)</span>
                    <input
                      value={(selectedBlock.props.typingRoles || []).join(", ")}
                      onChange={(e) =>
                        onUpdateBlock({
                          props: {
                            typingRoles: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          },
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-300">Building Line</span>
                    <input
                      value={selectedBlock.props.buildingText || ""}
                      onChange={(e) => onUpdateBlock({ props: { buildingText: e.target.value } })}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-300">Mission Line</span>
                    <input
                      value={selectedBlock.props.missionText || ""}
                      onChange={(e) => onUpdateBlock({ props: { missionText: e.target.value } })}
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white outline-none focus:border-emerald-400/60"
                    />
                  </label>
                  <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2">
                    <span className="text-xs text-slate-300">Avatar Mode</span>
                    <div className="flex gap-1">
                      {(["photo", "initials"] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => onUpdateBlock({ props: { avatarStyle: st } })}
                          className={`rounded px-2 py-1 text-[10px] font-mono uppercase cursor-pointer ${
                            (selectedBlock.props.avatarStyle || "photo") === st
                              ? "bg-emerald-400 text-[#031510] font-bold"
                              : "bg-white/5 text-slate-300"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-slate-300 cursor-pointer">
                    <span>macOS Window Dots</span>
                    <input
                      type="checkbox"
                      checked={selectedBlock.props.showWindowDots !== false}
                      onChange={(e) => onUpdateBlock({ props: { showWindowDots: e.target.checked } })}
                      className="accent-emerald-400"
                    />
                  </label>
                </div>
              )}

              {/* Custom Banner Specific */}
              {selectedBlock.type === "custom_text" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Font Size</span>
                      <input
                        type="number"
                        min={12}
                        max={42}
                        value={selectedBlock.props.fontSize || 20}
                        onChange={(e) => onUpdateBlock({ props: { fontSize: Number(e.target.value) || 20 } })}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs text-white"
                      />
                    </label>
                    <label className="block">
                      <span className="text-[11px] text-slate-300">Height</span>
                      <input
                        type="number"
                        min={70}
                        max={280}
                        value={selectedBlock.props.height || 116}
                        onChange={(e) => onUpdateBlock({ props: { height: Number(e.target.value) || 116 } })}
                        className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 text-xs text-white"
                      />
                    </label>
                  </div>
                  <label className="block">
                    <span className="text-[11px] text-slate-300">CTA Button Text (optional)</span>
                    <input
                      value={selectedBlock.props.ctaText || ""}
                      onChange={(e) => onUpdateBlock({ props: { ctaText: e.target.value } })}
                      placeholder="View Portfolio"
                      className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] px-2.5 py-1.5 text-xs text-white"
                    />
                  </label>
                  <div className="flex gap-1">
                    {(["left", "center", "right"] as const).map((al) => (
                      <button
                        key={al}
                        onClick={() => onUpdateBlock({ props: { align: al } })}
                        className={`flex-1 rounded-lg py-1.5 text-xs capitalize cursor-pointer border ${
                          (selectedBlock.props.align || "left") === al
                            ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                            : "border-white/10 bg-white/5 text-slate-400"
                        }`}
                      >
                        {al}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Stack Tags */}
              {selectedBlock.type === "stack" && (
                <label className="block">
                  <span className="text-[11px] text-slate-300">Tech Badges (comma-separated, max 12)</span>
                  <textarea
                    rows={3}
                    value={(selectedBlock.props.stackTags || []).join(", ")}
                    onChange={(e) =>
                      onUpdateBlock({
                        props: {
                          stackTags: e.target.value
                            .split(",")
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .slice(0, 12),
                        },
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-white/10 bg-[#060a0e] p-2.5 text-xs text-white outline-none focus:border-emerald-400/60"
                  />
                </label>
              )}

              {/* Nav Pills Editor */}
              {selectedBlock.type === "nav_pills" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-300">Navigation Links</span>
                    <button
                      onClick={() =>
                        onUpdateBlock({
                          props: {
                            links: [
                              ...(selectedBlock.props.links || []),
                              { label: "New Link", url: "https://github.com", primary: false },
                            ],
                          },
                        })
                      }
                      className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  </div>
                  {(selectedBlock.props.links || []).map((lnk, idx) => (
                    <div key={idx} className="space-y-1 rounded-lg border border-white/10 bg-white/[0.02] p-2">
                      <div className="flex gap-1.5">
                        <input
                          value={lnk.label}
                          onChange={(e) => {
                            const next = [...(selectedBlock.props.links || [])];
                            next[idx] = { ...next[idx], label: e.target.value };
                            onUpdateBlock({ props: { links: next } });
                          }}
                          className="flex-1 rounded bg-[#060a0e] px-2 py-1 text-xs text-white border border-white/10"
                        />
                        <button
                          onClick={() => {
                            const next = (selectedBlock.props.links || []).filter((_, i) => i !== idx);
                            onUpdateBlock({ props: { links: next } });
                          }}
                          className="rounded p-1 text-slate-400 hover:text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        value={lnk.url}
                        onChange={(e) => {
                          const next = [...(selectedBlock.props.links || [])];
                          next[idx] = { ...next[idx], url: e.target.value };
                          onUpdateBlock({ props: { links: next } });
                        }}
                        className="w-full rounded bg-[#060a0e] px-2 py-1 text-[10px] font-mono text-slate-300 border border-white/10"
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Accent Choice */}
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-300">Block Accent Token</span>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["primary", "secondary", "tertiary"] as const).map((ak) => {
                    const col =
                      ak === "primary"
                        ? palette.accentPrimary
                        : ak === "secondary"
                          ? palette.accentSecondary
                          : palette.accentTertiary;
                    return (
                      <button
                        key={ak}
                        onClick={() => onUpdateBlock({ props: { accent: ak } })}
                        className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-[10px] font-mono uppercase cursor-pointer ${
                          (selectedBlock.props.accent || "primary") === ak
                            ? "border-emerald-400/60 bg-white/10 text-white"
                            : "border-white/10 bg-white/[0.02] text-slate-400"
                        }`}
                      >
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: col }} />
                        {ak.slice(0, 4)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-slate-400">
              Click any block on the canvas to edit its content, links, accent, and layout.
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div className="space-y-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                Shape &amp; Effects
              </div>
              <label className="block">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Panel Radius</span>
                  <span className="font-mono">{theme.radius}px</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={28}
                  value={theme.radius}
                  onChange={(e) => onUpdateTheme({ radius: Number(e.target.value) })}
                  className="mt-1 w-full accent-emerald-400"
                />
              </label>
              <label className="block">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Glow Intensity</span>
                  <span className="font-mono">{theme.glowIntensity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={theme.glowIntensity}
                  onChange={(e) => onUpdateTheme({ glowIntensity: Number(e.target.value) })}
                  className="mt-1 w-full accent-cyan-400"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>CRT Scanlines</span>
                <input
                  type="checkbox"
                  checked={theme.scanlines}
                  onChange={(e) => onUpdateTheme({ scanlines: e.target.checked })}
                  className="accent-emerald-400"
                />
              </label>
              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>Background Micro-Grid</span>
                <input
                  type="checkbox"
                  checked={theme.showGrid}
                  onChange={(e) => onUpdateTheme({ showGrid: e.target.checked })}
                  className="accent-emerald-400"
                />
              </label>
              <div className="flex gap-1.5 pt-1">
                {(["mono", "sans"] as const).map((fs) => (
                  <button
                    key={fs}
                    onClick={() => onUpdateTheme({ fontStyle: fs })}
                    className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                      theme.fontStyle === fs
                        ? "border-cyan-400/50 bg-cyan-500/15 text-cyan-300"
                        : "border-white/10 bg-white/5 text-slate-400"
                    }`}
                  >
                    {fs}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.02] p-3">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                <span>Palette ({mode})</span>
                <span>live SVG</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {colorFields.map(({ key, label }) => (
                  <label key={key} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060a0e] px-2 py-1.5 cursor-pointer">
                    <span className="truncate text-[10px] text-slate-300">{label}</span>
                    <input
                      type="color"
                      value={palette[key]}
                      onChange={(e) => onUpdatePalette(mode, key, e.target.value)}
                      className="h-5 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
