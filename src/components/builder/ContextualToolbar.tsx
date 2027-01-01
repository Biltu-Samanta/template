"use client";

import {
  AlignCenter,
  AlignHorizontalJustifyCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  ExternalLink,
  ImagePlus,
  Minus,
  Plus,
  Shuffle,
  Sparkles,
  Star,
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
  type ComputerLanguage,
  type ComputerVariant,
  type ContributionGame,
  type DividerVariant,
  type FontCategory,
  type LangBarVariant,
  type LinkPlatform,
  type LinkStyle,
  type LogoMotion,
  type LogoStyle,
  type RepoCardVariant,
  type SceneNode,
  type StatCardVariant,
} from "@/types/scene";
import { fitImportedSize, importCustomImage, importCustomLogo } from "@/lib/image-import";
import {
  LINK_PLATFORMS,
  defaultSizeForLinkStyle,
  getLinkPlatform,
  sanitizeLinkUrl,
} from "@/lib/social-links";
import { TEXT_GRADIENT_PRESETS, gradientToCss } from "./studio-tokens";

const FONT_CATEGORIES: FontCategory[] = ["Mono", "Sans", "Display", "Serif", "Pixel", "Script"];

interface Props {
  node: SceneNode | null;
  canvasWidth: number;
  onUpdateNode: (patch: Partial<SceneNode>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onOpenAnimate: () => void;
  onCenterH: () => void;
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
}

export function ContextualToolbar({
  node,
  onUpdateNode,
  onDuplicate,
  onDelete,
  onOpenAnimate,
  onCenterH,
  isFavorited = false,
  onToggleFavorite,
}: Props) {
  async function uploadPhoto(file: File | undefined) {
    if (!file || !node || node.type !== "image") return;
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
      alert(err instanceof Error ? err.message : "Could not import image.");
    }
  }

  if (!node) {
    return (
      <div className="flex h-11 shrink-0 items-center justify-center gap-2 border-b border-border bg-card px-4 text-xs text-muted-foreground">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span>
          Click any element to edit · <b className="text-foreground">Double-click text</b> to type directly · Drag elements from the left panel onto the canvas
        </span>
      </div>
    );
  }

  return (
    <div className="flex min-h-11 shrink-0 flex-wrap items-center justify-between gap-1.5 border-b border-border bg-card px-2.5 py-1.5">
      <div className="flex flex-wrap items-center gap-1">
        <span className="max-w-[82px] truncate rounded-md bg-muted px-1.5 py-1 text-[10px] font-semibold text-primary" title={node.name}>
          {node.name}
        </span>

        {/* TEXT quick bar */}
        {node.type === "text" && (
          <>
            <select
              value={node.fontFamily}
              onChange={(e) => onUpdateNode({ fontFamily: e.target.value } as Partial<SceneNode>)}
              className="h-7 max-w-[136px] truncate rounded-lg border border-border bg-card px-1.5 text-[11px] text-foreground outline-hidden hover:border-border"
            >
              {FONT_CATEGORIES.map((cat) => (
                <optgroup key={cat} label={cat}>
                  {FONT_OPTIONS.filter((f) => f.category === cat).map((f) => (
                    <option key={f.label} value={f.value} style={{ fontFamily: f.value }}>
                      {f.label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>

            <div className="flex h-7 items-center rounded-lg border border-border bg-card">
              <button
                onClick={() => onUpdateNode({ fontSize: Math.max(8, node.fontSize - 2) } as Partial<SceneNode>)}
                className="px-1.5 text-foreground hover:text-foreground cursor-pointer"
                title="Decrease size"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-8 text-center font-mono text-[11px] font-semibold text-foreground">
                {node.fontSize}
              </span>
              <button
                onClick={() => onUpdateNode({ fontSize: Math.min(72, node.fontSize + 2) } as Partial<SceneNode>)}
                className="px-1.5 text-foreground hover:text-foreground cursor-pointer"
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
                  ? "border-primary/50 bg-primary/20 text-primary"
                  : "border-border bg-card text-foreground"
              }`}
              title="Toggle Bold"
            >
              <Bold className="h-3.5 w-3.5" />
            </button>

            <label
              title="Text Color"
              className="flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-1.5"
            >
              <span className="text-[11px] font-bold text-foreground">A</span>
              <input
                type="color"
                value={node.textColor.slice(0, 7)}
                onChange={(e) => onUpdateNode({ textColor: e.target.value, textGradient: null } as Partial<SceneNode>)}
                className="h-4 w-4 cursor-pointer rounded border border-border bg-transparent"
              />
            </label>

            <div className="flex items-center gap-0.5 pl-0.5">
              {TEXT_GRADIENT_PRESETS.slice(0, 3).map((gp) => (
                <button
                  key={gp.id}
                  onClick={() => onUpdateNode({ textGradient: gp.spec } as Partial<SceneNode>)}
                  title={`Text gradient: ${gp.name}`}
                  style={{ background: gradientToCss(gp.spec) }}
                  className="h-4.5 w-4.5 rounded-full border border-border cursor-pointer hover:scale-110 transition"
                />
              ))}
            </div>

            <div className="flex h-7 items-center overflow-hidden rounded-lg border border-border bg-card">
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
                    node.align === al ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
                  }`}
                  title={`Align ${al}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </>
        )}

        {/* LINK quick bar */}
        {node.type === "link" && (
          <>
            <select
              aria-label="Link platform"
              value={node.platform}
              onChange={(e) => {
                const nextPlat = e.target.value as LinkPlatform;
                const meta = getLinkPlatform(nextPlat);
                onUpdateNode({
                  platform: nextPlat,
                  iconColor: meta.brandColor,
                  borderColor: meta.brandColor,
                } as Partial<SceneNode>);
              }}
              className="h-7 rounded-lg border border-border bg-card px-1.5 text-[11px] font-medium text-foreground"
            >
              {LINK_PLATFORMS.map((pl) => (
                <option key={pl.id} value={pl.id}>{pl.label}</option>
              ))}
            </select>
            <input
              aria-label="Link label"
              value={node.label}
              onChange={(e) => onUpdateNode({ label: e.target.value, name: `${e.target.value || "Link"} Link` } as Partial<SceneNode>)}
              placeholder="Label"
              className="h-7 w-24 rounded-lg border border-border bg-card px-2 text-[11px] text-foreground outline-hidden focus:border-primary"
            />
            <input
              aria-label="Link URL"
              value={node.url}
              onChange={(e) => onUpdateNode({ url: e.target.value } as Partial<SceneNode>)}
              placeholder="https://..."
              className="h-7 w-40 rounded-lg border border-border bg-card px-2 font-mono text-[10.5px] text-foreground outline-hidden focus:border-primary"
            />
            <select
              aria-label="Link style"
              value={node.linkStyle}
              onChange={(e) => {
                const st = e.target.value as LinkStyle;
                const sz = defaultSizeForLinkStyle(st, node.label, Boolean(node.subtitle));
                onUpdateNode({
                  linkStyle: st,
                  width: sz.width,
                  height: sz.height,
                  borderRadius: st === "card" || st === "icon_only" ? 12 : 99,
                  showArrow: st !== "icon_only",
                } as Partial<SceneNode>);
              }}
              className="h-7 rounded-lg border border-border bg-card px-1.5 text-[11px] font-medium text-foreground"
            >
              {LINK_STYLES.map((st) => (
                <option key={st.id} value={st.id}>{st.label}</option>
              ))}
            </select>
            {sanitizeLinkUrl(node.url) && (
              <a
                href={sanitizeLinkUrl(node.url)!}
                target="_blank"
                rel="noopener noreferrer"
                title="Open link"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-primary hover:border-primary/50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </>
        )}

        {/* TECH BADGE quick bar */}
        {node.type === "tech_badge" && (
          <>
            <div className="flex h-7 overflow-hidden rounded-lg border border-border bg-card">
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
                      ? "bg-primary text-primary-foreground font-bold"
                      : "text-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <select
              aria-label="Logo style"
              value={node.logoStyle ?? "brand"}
              onChange={(e) =>
                onUpdateNode({ logoStyle: e.target.value as LogoStyle } as Partial<SceneNode>)
              }
              className="h-7 rounded-lg border border-border bg-card px-1.5 text-[11px] font-medium text-foreground"
            >
              {LOGO_STYLES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Logo animation"
              value={node.logoMotion ?? "static"}
              onChange={(e) =>
                onUpdateNode({ logoMotion: e.target.value as LogoMotion } as Partial<SceneNode>)
              }
              className="h-7 rounded-lg border border-border bg-card px-1.5 text-[11px] font-medium text-foreground"
            >
              {LOGO_MOTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-primary/40 bg-primary/15 px-2 text-[10.5px] font-semibold text-primary hover:bg-primary/25">
              <ImagePlus className="h-3 w-3" />
              Logo
              <input
                type="file"
                accept="image/*,.png,.jpg,.jpeg,.webp,.gif,.svg,.ico,.avif,.bmp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    void importCustomLogo(f)
                      .then((res) => onUpdateNode({ customIconDataUri: res.dataUri } as Partial<SceneNode>))
                      .catch((err: unknown) => alert(err instanceof Error ? err.message : "Could not import logo."));
                  }
                  e.currentTarget.value = "";
                }}
              />
            </label>
            <label className="flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2 text-[11px] text-foreground">
              Icon
              <input
                type="color"
                value={node.iconColor.slice(0, 7)}
                onChange={(e) => onUpdateNode({ iconColor: e.target.value } as Partial<SceneNode>)}
                className="h-4 w-4 cursor-pointer rounded border border-border bg-transparent"
              />
            </label>
          </>
        )}

        {/* IMAGE quick bar */}
        {node.type === "image" && (
          <>
            <label className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-primary/20 border border-primary/40 px-2.5 text-[11px] font-semibold text-primary hover:bg-primary/30">
              <ImagePlus className="h-3.5 w-3.5" />
              Import Image
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" className="hidden" onChange={(e) => uploadPhoto(e.target.files?.[0])} />
            </label>
            <button
              onClick={() =>
                onUpdateNode({ borderRadius: node.borderRadius > 40 ? 12 : Math.round(node.width / 2) } as Partial<SceneNode>)
              }
              className="h-7 rounded-lg border border-border bg-card px-2.5 text-[11px] text-foreground hover:border-border cursor-pointer"
            >
              {node.borderRadius > 40 ? "Rounded Square" : "Make Circle"}
            </button>
            <button
              onClick={() => onUpdateNode({ sourceMode: "github_avatar", customDataUri: null } as Partial<SceneNode>)}
              className="h-7 rounded-lg border border-border bg-card px-2.5 text-[11px] text-foreground hover:border-border cursor-pointer"
            >
              Use GH Avatar
            </button>
          </>
        )}

        {/* CONTRIBUTION GAME quick bar */}
        {node.type === "snake" && (
          <select
            aria-label="Contribution game"
            value={node.game ?? "snake"}
            onChange={(e) => {
              const nextGame = e.target.value as ContributionGame;
              const meta = CONTRIBUTION_GAMES.find((g) => g.id === nextGame);
              onUpdateNode({
                game: nextGame,
                ...(meta ? { title: meta.defaultTitle, name: meta.label } : {}),
              } as Partial<SceneNode>);
            }}
            className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
          >
            {CONTRIBUTION_GAMES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        )}

        {/* POND quick bar */}
        {node.type === "pond" && (
          <>
            <label className="flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2 text-[11px] text-foreground">
              Water
              <input
                type="color"
                value={node.waterColor.slice(0, 7)}
                onChange={(e) => onUpdateNode({ waterColor: e.target.value } as Partial<SceneNode>)}
                className="h-4 w-4 cursor-pointer rounded border border-border bg-transparent"
              />
            </label>
            <label className="flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2 text-[11px] text-foreground">
              Koi
              <input
                type="color"
                value={node.fishTertiary.slice(0, 7)}
                onChange={(e) => onUpdateNode({ fishTertiary: e.target.value } as Partial<SceneNode>)}
                className="h-4 w-4 cursor-pointer rounded border border-border bg-transparent"
              />
            </label>
          </>
        )}

        {/* COMPUTER SVG quick bar */}
        {node.type === "computer" && (
          <>
            <select
              aria-label="Computer style"
              value={node.variant}
              onChange={(e) =>
                onUpdateNode({ variant: e.target.value as ComputerVariant } as Partial<SceneNode>)
              }
              className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
            >
              {COMPUTER_VARIANTS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
            <select
              aria-label="Code language"
              value={node.language}
              onChange={(e) =>
                onUpdateNode({ language: e.target.value as ComputerLanguage } as Partial<SceneNode>)
              }
              className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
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
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-primary/40 bg-primary/15 px-2 text-[11px] font-semibold text-primary hover:bg-primary/25 cursor-pointer"
              title="Randomize code snippet"
            >
              <Shuffle className="h-3 w-3" />
              Shuffle
            </button>
          </>
        )}

        {/* VARIANT pickers for PCB lines, repo cards, lang charts, stat cards */}
        {node.type === "divider" && (
          <select
            aria-label="PCB line style"
            value={node.variant}
            onChange={(e) => onUpdateNode({ variant: e.target.value as DividerVariant } as Partial<SceneNode>)}
            className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
          >
            {DIVIDER_VARIANTS.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        )}
        {node.type === "repo_card" && (
          <select
            aria-label="Repo card style"
            value={node.variant ?? "classic"}
            onChange={(e) => onUpdateNode({ variant: e.target.value as RepoCardVariant } as Partial<SceneNode>)}
            className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
          >
            {REPO_CARD_VARIANTS.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        )}
        {node.type === "lang_bar" && (
          <select
            aria-label="Language chart style"
            value={node.variant ?? "bar"}
            onChange={(e) => {
              const v = e.target.value as LangBarVariant;
              onUpdateNode({
                variant: v,
                ...(v === "donut" || v === "bars_list" || v === "vertical_cols" || v === "radar"
                  ? { height: Math.max(node.height, 130) }
                  : {}),
                ...(v === "pills" ? { height: Math.max(node.height, 108) } : {}),
              } as Partial<SceneNode>);
            }}
            className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
          >
            {LANG_BAR_VARIANTS.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        )}
        {node.type === "stat_card" && (
          <select
            aria-label="Stat card style"
            value={node.variant ?? "classic"}
            onChange={(e) => {
              const v = e.target.value as StatCardVariant;
              onUpdateNode({
                variant: v,
                ...(v === "pill_badge" ? { height: 64, width: Math.max(node.width, 224) } : {}),
                ...(v === "gauge" ? { width: Math.max(node.width, 212), height: Math.max(node.height, 92) } : {}),
              } as Partial<SceneNode>);
            }}
            className="h-7 rounded-lg border border-border bg-card px-2 text-[11px] font-medium text-foreground"
          >
            {STAT_CARD_VARIANTS.map((v) => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        )}

        {/* SHAPE / CARD quick fill */}
        {(node.type === "shape" || node.type === "stat_card" || node.type === "repo_card") && (
          <label className="flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2 text-[11px] text-foreground">
            Fill
            <input
              type="color"
              value={node.fill.color.startsWith("#") ? node.fill.color.slice(0, 7) : "#0b1516"}
              onChange={(e) =>
                onUpdateNode({ fill: { ...node.fill, kind: "solid", color: e.target.value } })
              }
              className="h-4 w-4 cursor-pointer rounded border border-border bg-transparent"
            />
          </label>
        )}

        {/* Common Actions */}
        <div className="mx-1 h-4 w-px bg-muted" />
        <button
          onClick={onOpenAnimate}
          className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[10.5px] font-semibold cursor-pointer ${
            node.animation.preset !== "none"
              ? "border-primary/50 bg-primary/15 text-primary"
              : "border-border bg-card text-foreground hover:text-foreground"
          }`}
        >
          <Zap className="h-3 w-3" />
          {node.animation.preset !== "none" ? `${node.animation.duration}s` : "Anim"}
        </button>
        <button
          onClick={onCenterH}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:text-foreground cursor-pointer"
          title="Center Horizontally"
        >
          <AlignHorizontalJustifyCenter className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {onToggleFavorite && (
          <button
            onClick={onToggleFavorite}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border cursor-pointer transition ${
              isFavorited
                ? "border-amber-400/50 bg-amber-400/15 text-amber-400"
                : "border-border bg-card text-muted-foreground hover:text-amber-400"
            }`}
            title={isFavorited ? "Remove from Favorites" : "Save to Favorites"}
            aria-label={isFavorited ? "Remove from Favorites" : "Save to Favorites"}
          >
            <Star className={`h-3.5 w-3.5 ${isFavorited ? "fill-amber-400" : ""}`} />
          </button>
        )}
        <button
          onClick={onDuplicate}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-muted cursor-pointer"
          title="Duplicate (Ctrl+D)"
          aria-label="Duplicate"
        >
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-destructive/30 bg-destructive/15 text-destructive hover:bg-destructive/30 cursor-pointer"
          title="Delete (Del)"
          aria-label="Delete"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
