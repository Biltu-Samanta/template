import { validCanvasDimension } from "./template-customization";
import { useState } from "react";
import {
  FONT_OPTIONS,
  type FontCategory,
  type SceneDocument,
  type SceneCanvasConfig,
} from "@/types/scene";
import type { ThemeShuffle } from "./SimpleStudioPanel";

const FONT_CATEGORIES: FontCategory[] = ["Mono", "Sans", "Display", "Serif", "Pixel", "Script"];

export function TemplateControls({
  scene,
  onUpdateCanvas,
  onApplyFont,
  onApplyTheme,
}: {
  scene: SceneDocument;
  onUpdateCanvas: (patch: Partial<SceneCanvasConfig>) => void;
  onApplyFont: (font: string) => void;
  onApplyTheme: (theme: ThemeShuffle) => void;
}) {
  const [palette, setPalette] = useState({
    background: "#10172b",
    card: "#17213b",
    accent: "#a78bfa",
    secondary: "#38bdf8",
    text: "#f1f5f9",
    muted: "#94a3b8",
  });
  return (
    <section className="space-y-4 rounded-xl border border-border bg-muted/40 p-3">
      <h2 className="text-xs font-semibold text-foreground">Template customization</h2>
      <div className="grid grid-cols-2 gap-2">
        {(["width", "height"] as const).map((dimension) => (
          <label key={dimension} className="text-[11px] text-muted-foreground">
            Canvas {dimension}
            <input
              aria-label={`Canvas ${dimension}`}
              type="number"
              min={100}
              max={4000}
              value={scene.canvas[dimension]}
              onChange={(event) => {
                const value = Number(event.target.value);
                if (validCanvasDimension(value)) onUpdateCanvas({ [dimension]: Math.round(value) });
              }}
              className="mt-1 w-full rounded-md border border-border bg-card px-2 py-2 text-xs text-foreground"
            />
          </label>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">
        100–4000 px. Resizing keeps element positions unchanged.
      </p>
      <label className="block text-[11px] text-muted-foreground">
        Template font ({FONT_OPTIONS.length})
        <select
          aria-label="Template font"
          value={(() => {
            const fonts = scene.nodes
              .filter((n): n is typeof n & { fontFamily: string } => "fontFamily" in n)
              .map((n) => n.fontFamily);
            return fonts.length > 0 && fonts.every((f) => f === fonts[0]) ? fonts[0]! : "";
          })()}
          onChange={(event) => {
            if (event.target.value) onApplyFont(event.target.value);
          }}
          className="mt-1 w-full rounded-md border border-border bg-card p-2 text-xs text-foreground"
        >
          <option value="" disabled>
            Mixed fonts — choose for all text
          </option>
          {FONT_CATEGORIES.map((cat) => (
            <optgroup key={cat} label={cat}>
              {FONT_OPTIONS.filter((f) => f.category === cat).map((font) => (
                <option key={font.label} value={font.value} style={{ fontFamily: font.value }}>
                  {font.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(palette) as (keyof typeof palette)[]).map((key) => (
          <label
            key={key}
            className="flex items-center justify-between gap-1 text-[10px] capitalize text-muted-foreground"
          >
            {key}
            <input
              aria-label={`Custom ${key} color`}
              type="color"
              value={palette[key]}
              onChange={(event) =>
                setPalette((previous) => ({ ...previous, [key]: event.target.value }))
              }
              className="h-7 w-8 cursor-pointer rounded border border-border bg-card"
            />
          </label>
        ))}
      </div>
      <button
        onClick={() =>
          onApplyTheme({
            id: "custom",
            name: "Custom palette",
            bg1: palette.background,
            bg2: palette.background,
            card: palette.card,
            accent: palette.accent,
            accent2: palette.secondary,
            ink: palette.text,
            muted: palette.muted,
          })
        }
        className="w-full rounded-lg bg-primary py-2 text-xs font-semibold text-primary-foreground"
      >
        Apply custom palette
      </button>
    </section>
  );
}
