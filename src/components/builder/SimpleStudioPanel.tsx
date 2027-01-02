"use client";

import { useEffect, useState } from "react";
import {
  AlignCenter,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  ImagePlus,
  Link2,
  MonitorPlay,
  Palette,
  Shuffle,
  Sparkles,
  Trash2,
  Type,
  Wand2,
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
  type ComputerLanguage,
  type ComputerVariant,
  type ContributionGame,
  type DividerVariant,
  type LangBarVariant,
  type LinkNode,
  type LinkPlatform,
  type LinkStyle,
  type LogoMotion,
  type LogoStyle,
  type RepoCardVariant,
  type SceneCanvasConfig,
  type SceneDocument,
  type SceneNode,
  type StatCardVariant,
} from "@/types/scene";
import { fitImportedSize, importCustomImage, importCustomLogo } from "@/lib/image-import";
import {
  LINK_PLATFORMS,
  defaultSizeForLinkStyle,
  detectPlatformFromUrl,
  getLinkPlatform,
  sanitizeLinkUrl,
} from "@/lib/social-links";
import { FontPicker } from "./FontPicker";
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
  { id: "braun", name: "Braun Aluminum", bg1: "#eceae4", bg2: "#e4e0d8", accent: "#d9480f", accent2: "#1a1a18", ink: "#1a1a18", muted: "#5f5c55", card: "#f5f3ee" },
  { id: "graphite", name: "Graphite Dark", bg1: "#09090b", bg2: "#0d0d10", accent: "#3b82f6", accent2: "#a1a1aa", ink: "#fafafa", muted: "#a1a1aa", card: "#111113" },
  { id: "newsprint", name: "Newsprint", bg1: "#f4f0e6", bg2: "#ede8dc", accent: "#991b1b", accent2: "#141413", ink: "#141413", muted: "#57534e", card: "#faf7f0" },
  { id: "github", name: "GitHub Light", bg1: "#ffffff", bg2: "#f6f8fa", accent: "#0969da", accent2: "#1a7f37", ink: "#1f2328", muted: "#656d76", card: "#f6f8fa" },
  { id: "darkroom", name: "Darkroom 35mm", bg1: "#121212", bg2: "#171716", accent: "#e08a1e", accent2: "#a8a29e", ink: "#f0ede6", muted: "#9a958b", card: "#191918" },
  { id: "tokyo", name: "Tokyo Rail", bg1: "#fafaf7", bg2: "#f2f2ec", accent: "#7cb342", accent2: "#0277bd", ink: "#111110", muted: "#52524f", card: "#f2f2ec" },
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
  onSelectGame?: (game: ContributionGame) => void;
  onImportImage?: (file: File) => void;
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
  onSelectGame,
  onImportImage,
}: Props) {
  const [uploadError, setUploadError] = useState("");
  const [fontScope, setFontScope] = useState<"selected" | "template">("template");

  const selectedHasFont = selectedNode != null && "fontFamily" in selectedNode;
  const selectedFont = selectedHasFont ? selectedNode.fontFamily : undefined;
  useEffect(() => {
    setFontScope(selectedHasFont ? "selected" : "template");
  }, [selectedNode?.id, selectedHasFont]);
  const effectiveFontScope: "selected" | "template" =
    selectedHasFont && fontScope === "selected" ? "selected" : "template";
  const templateCommonFont = (() => {
    const fonts = scene.nodes
      .filter((n): n is Extract<SceneNode, { fontFamily: string }> => "fontFamily" in n)
      .map((n) => n.fontFamily);
    if (!fonts.length) return undefined;
    return fonts.every((f) => f === fonts[0]) ? fonts[0] : undefined;
  })();

  function isTypeShown(types: SceneNode["type"][]) {
    return scene.nodes.some((n) => types.includes(n.type) && n.visible);
  }
  function hasType(types: SceneNode["type"][]) {
    return scene.nodes.some((n) => types.includes(n.type));
  }
  const activeGameNode = scene.nodes.find((n) => n.type === "snake");
  const activeGame: ContributionGame =
    activeGameNode && activeGameNode.type === "snake" ? activeGameNode.game ?? "snake" : "snake";

  async function uploadPhoto(file: File | undefined) {
    if (!file || !selectedNode || selectedNode.type !== "image") return;
    setUploadError("");
    try {
      const res = await importCustomImage(file);
      const fit = fitImportedSize(res.width, res.height, Math.max(selectedNode.width, 300), Math.max(selectedNode.height, 220));
      onUpdateNode({
        sourceMode: "custom_data",
        customDataUri: res.dataUri,
        objectFit: res.isGif ? "contain" : selectedNode.objectFit,
        altText: res.name,
        ...(selectedNode.sourceMode !== "custom_data" ? fit : {}),
      } as Partial<SceneNode>);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Could not import image.");
    }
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
          Fine-tune your colors, typography, games, media, and sections.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <TemplateControls
          scene={scene}
          onUpdateCanvas={onUpdateCanvas}
          onApplyFont={onApplyFont}
          onApplyTheme={onApplyTheme}
        />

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
              <div className="space-y-1.5">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-black/15 py-2.5 text-xs font-semibold text-primary hover:bg-primary/15">
                  <ImagePlus className="h-4 w-4" />
                  Replace / Import Image
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    className="hidden"
                    onChange={(e) => uploadPhoto(e.target.files?.[0])}
                  />
                </label>
                {uploadError && <p className="text-[10px] text-destructive">{uploadError}</p>}
              </div>
            )}

            {selectedNode.type === "computer" && (
              <div className="space-y-2">
                <select
                  aria-label="Computer style"
                  value={selectedNode.variant}
                  onChange={(e) =>
                    onUpdateNode({ variant: e.target.value as ComputerVariant } as Partial<SceneNode>)
                  }
                  className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
                >
                  {COMPUTER_VARIANTS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
                <div className="flex gap-1.5">
                  <select
                    aria-label="Code language"
                    value={selectedNode.language}
                    onChange={(e) =>
                      onUpdateNode({ language: e.target.value as ComputerLanguage } as Partial<SceneNode>)
                    }
                    className="flex-1 rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
                  >
                    {COMPUTER_LANGUAGES.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      onUpdateNode({ seed: Math.floor(Math.random() * 999999) + 1 } as Partial<SceneNode>)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-primary/40 bg-primary/15 px-2.5 text-[11px] font-semibold text-primary cursor-pointer"
                  >
                    <Shuffle className="h-3 w-3" />
                    Code
                  </button>
                </div>
              </div>
            )}

            {selectedNode.type === "divider" && (
              <select
                aria-label="PCB line style"
                value={selectedNode.variant}
                onChange={(e) => onUpdateNode({ variant: e.target.value as DividerVariant } as Partial<SceneNode>)}
                className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
              >
                {DIVIDER_VARIANTS.map((v) => (
                  <option key={v.id} value={v.id}>{v.label} — {v.hint}</option>
                ))}
              </select>
            )}
            {selectedNode.type === "repo_card" && (
              <select
                aria-label="Repo card style"
                value={selectedNode.variant ?? "classic"}
                onChange={(e) => onUpdateNode({ variant: e.target.value as RepoCardVariant } as Partial<SceneNode>)}
                className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
              >
                {REPO_CARD_VARIANTS.map((v) => (
                  <option key={v.id} value={v.id}>{v.label} — {v.hint}</option>
                ))}
              </select>
            )}
            {selectedNode.type === "lang_bar" && (
              <select
                aria-label="Language chart style"
                value={selectedNode.variant ?? "bar"}
                onChange={(e) => {
                  const v = e.target.value as LangBarVariant;
                  onUpdateNode({
                    variant: v,
                    ...(v === "donut" || v === "bars_list" || v === "vertical_cols" || v === "radar"
                      ? { height: Math.max(selectedNode.height, 130) }
                      : {}),
                    ...(v === "pills" ? { height: Math.max(selectedNode.height, 108) } : {}),
                  } as Partial<SceneNode>);
                }}
                className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
              >
                {LANG_BAR_VARIANTS.map((v) => (
                  <option key={v.id} value={v.id}>{v.label} — {v.hint}</option>
                ))}
              </select>
            )}
            {selectedNode.type === "stat_card" && (
              <select
                aria-label="Stat card style"
                value={selectedNode.variant ?? "classic"}
                onChange={(e) => {
                  const v = e.target.value as StatCardVariant;
                  onUpdateNode({
                    variant: v,
                    ...(v === "pill_badge" ? { height: 64, width: Math.max(selectedNode.width, 224) } : {}),
                    ...(v === "gauge" ? { width: Math.max(selectedNode.width, 212), height: Math.max(selectedNode.height, 92) } : {}),
                  } as Partial<SceneNode>);
                }}
                className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
              >
                {STAT_CARD_VARIANTS.map((v) => (
                  <option key={v.id} value={v.id}>{v.label} — {v.hint}</option>
                ))}
              </select>
            )}

            {selectedNode.type === "link" && (
              <div className="space-y-2">
                <select
                  aria-label="Link platform"
                  value={selectedNode.platform}
                  onChange={(e) => {
                    const nextPlat = e.target.value as LinkPlatform;
                    const meta = getLinkPlatform(nextPlat);
                    onUpdateNode({
                      platform: nextPlat,
                      iconColor: meta.brandColor,
                      borderColor: meta.brandColor,
                    } as Partial<SceneNode>);
                  }}
                  className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
                >
                  {LINK_PLATFORMS.map((pl) => (
                    <option key={pl.id} value={pl.id}>{pl.label}</option>
                  ))}
                </select>
                <input
                  aria-label="Link label"
                  value={selectedNode.label}
                  onChange={(e) => onUpdateNode({ label: e.target.value, name: `${e.target.value || "Link"} Link` } as Partial<SceneNode>)}
                  placeholder="Label (e.g. Portfolio)"
                  className="w-full rounded-lg border border-border bg-card p-1.5 text-xs text-foreground"
                />
                <div className="flex gap-1">
                  <input
                    aria-label="Link URL"
                    value={selectedNode.url}
                    onChange={(e) => {
                      const val = e.target.value;
                      const patch: Partial<LinkNode> = { url: val };
                      if (selectedNode.platform === "custom" && (val.includes(".") || val.includes("@"))) {
                        const detected = detectPlatformFromUrl(val);
                        if (detected !== "custom") {
                          const meta = getLinkPlatform(detected);
                          patch.platform = detected;
                          patch.iconColor = meta.brandColor;
                        }
                      }
                      onUpdateNode(patch);
                    }}
                    placeholder="https://yourname.dev"
                    className="min-w-0 flex-1 rounded-lg border border-border bg-card p-1.5 font-mono text-[10.5px] text-foreground"
                  />
                  {sanitizeLinkUrl(selectedNode.url) && (
                    <a
                      href={sanitizeLinkUrl(selectedNode.url)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Open link"
                      className="flex shrink-0 items-center justify-center rounded-lg border border-border bg-card px-2 text-primary hover:border-primary/50"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap gap-1">
                  {LINK_STYLES.map((st) => (
                    <button
                      key={st.id}
                      onClick={() => {
                        const sz = defaultSizeForLinkStyle(st.id, selectedNode.label, Boolean(selectedNode.subtitle));
                        onUpdateNode({
                          linkStyle: st.id as LinkStyle,
                          width: sz.width,
                          height: sz.height,
                          borderRadius: st.id === "card" || st.id === "icon_only" ? 12 : 99,
                          showArrow: st.id !== "icon_only",
                        } as Partial<SceneNode>);
                      }}
                      className={`rounded-md border px-2 py-1 text-[10px] font-semibold cursor-pointer ${
                        selectedNode.linkStyle === st.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-card text-foreground"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {selectedNode.type === "tech_badge" && (
              <div className="space-y-2">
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
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label="Logo style"
                    value={selectedNode.logoStyle ?? "brand"}
                    onChange={(e) => onUpdateNode({ logoStyle: e.target.value as LogoStyle } as Partial<SceneNode>)}
                    className="rounded-lg border border-border bg-card p-1.5 text-[11px] text-foreground"
                  >
                    {LOGO_STYLES.map((st) => (
                      <option key={st.id} value={st.id}>{st.label}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Logo animation"
                    value={selectedNode.logoMotion ?? "static"}
                    onChange={(e) => onUpdateNode({ logoMotion: e.target.value as LogoMotion } as Partial<SceneNode>)}
                    className="rounded-lg border border-border bg-card p-1.5 text-[11px] text-foreground"
                  >
                    {LOGO_MOTIONS.map((m) => (
                      <option key={m.id} value={m.id}>{m.label}</option>
                    ))}
                  </select>
                </div>
                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-primary/50 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary/15">
                  <ImagePlus className="h-3.5 w-3.5" />
                  Import Custom Logo / GIF
                  <input
                    type="file"
                    accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.svg,.ico,.avif,.bmp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        void importCustomLogo(f)
                          .then((res) => onUpdateNode({ customIconDataUri: res.dataUri } as Partial<SceneNode>))
                          .catch((err: unknown) => setUploadError(err instanceof Error ? err.message : "Could not import logo."));
                      }
                      e.currentTarget.value = "";
                    }}
                  />
                </label>
                {uploadError && <p className="text-[10px] text-destructive">{uploadError}</p>}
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
                        : selectedNode.type === "computer"
                          ? ({ primaryColor: hex, borderColor: hex } as Partial<SceneNode>)
                          : ({ borderColor: hex, glowColor: hex } as Partial<SceneNode>),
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

        {/* Quick Custom Image Import */}
        {onImportImage && (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary/[0.06] py-2.5 text-xs font-semibold text-primary hover:bg-primary/15 transition">
            <ImagePlus className="h-4 w-4" />
            Import Custom Image / GIF
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportImage(file);
                e.currentTarget.value = "";
              }}
            />
          </label>
        )}

        {/* Contribution Games Switcher */}
        {onSelectGame && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-foreground">
              <span className="flex items-center gap-1.5">
                <Gamepad2 className="h-3.5 w-3.5 text-primary" />
                Contribution Games
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {CONTRIBUTION_GAMES.length} modes
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {CONTRIBUTION_GAMES.map((g) => {
                const isActive = !!activeGameNode && activeGame === g.id;
                return (
                  <button
                    key={g.id}
                    onClick={() => onSelectGame(g.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition cursor-pointer ${
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary/50"
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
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

        {/* Font Style (all 25 fonts with live previews + Selected vs Whole template scope) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-foreground">
            <span className="flex items-center gap-1.5">
              <Type className="h-3.5 w-3.5 text-primary" />
              Font Style
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">
              {FONT_OPTIONS.length} fonts
            </span>
          </div>
          <FontPicker
            {...(effectiveFontScope === "selected" && selectedFont
              ? { currentFont: selectedFont }
              : templateCommonFont
                ? { currentFont: templateCommonFont }
                : {})}
            scope={effectiveFontScope}
            selectedLabel={selectedHasFont ? selectedNode.name : null}
            onScopeChange={setFontScope}
            onSelectFont={(fontFamily) => {
              if (effectiveFontScope === "selected" && selectedHasFont) {
                onUpdateNode({ fontFamily } as Partial<SceneNode>);
              } else {
                onApplyFont(fontFamily);
              }
            }}
          />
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
                ["Koi Pond", ["pond"]],
                ["Custom Links", ["link"]],
                ["Contribution Game", ["snake"]],
                ["Code Computer", ["computer"]],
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
                    <span className="flex items-center gap-1.5">
                      {types[0] === "computer" && <MonitorPlay className="h-3.5 w-3.5 text-primary" />}
                      {types[0] === "link" && <Link2 className="h-3.5 w-3.5 text-primary" />}
                      {label}
                    </span>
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
