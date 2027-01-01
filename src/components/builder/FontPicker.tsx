import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import { FONT_OPTIONS, type FontCategory } from "@/types/scene";

const FONT_CATEGORIES: ("All" | FontCategory)[] = [
  "All",
  "Mono",
  "Sans",
  "Display",
  "Serif",
  "Pixel",
  "Script",
];

interface FontPickerProps {
  currentFont?: string;
  onSelectFont: (fontFamily: string) => void;
  scope?: "selected" | "template";
  selectedLabel?: string | null;
  onScopeChange?: (scope: "selected" | "template") => void;
  compact?: boolean;
}

export function FontPicker({
  currentFont,
  onSelectFont,
  scope = "template",
  selectedLabel,
  onScopeChange,
  compact = false,
}: FontPickerProps) {
  const [category, setCategory] = useState<"All" | FontCategory>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FONT_OPTIONS.filter((font) => {
      if (category !== "All" && font.category !== category) return false;
      if (!q) return true;
      return `${font.label} ${font.category}`.toLowerCase().includes(q);
    });
  }, [category, query]);

  return (
    <div className="space-y-2">
      {onScopeChange && (
        <div
          role="group"
          aria-label="Font apply target"
          className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-muted p-0.5"
        >
          <button
            type="button"
            disabled={!selectedLabel}
            onClick={() => onScopeChange("selected")}
            title={selectedLabel ? `Apply only to ${selectedLabel}` : "Select a text element first"}
            className={`truncate rounded-md px-2 py-1 text-[10.5px] font-semibold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              scope === "selected" && selectedLabel
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {selectedLabel ? `Selected: ${selectedLabel}` : "Selected text"}
          </button>
          <button
            type="button"
            onClick={() => onScopeChange("template")}
            className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition cursor-pointer ${
              scope === "template" || !selectedLabel
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Whole template
          </button>
        </div>
      )}

      {!selectedLabel && onScopeChange && (
        <p className="text-[10px] text-muted-foreground">
          Changes all text on the template. Click any text element first to style it alone.
        </p>
      )}

      <div className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5">
        <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <input
          type="search"
          aria-label="Search fonts"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search all ${FONT_OPTIONS.length} fonts…`}
          className="w-full bg-transparent text-[11px] text-foreground outline-hidden placeholder:text-muted-foreground"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        {FONT_CATEGORIES.map((cat) => {
          const count =
            cat === "All"
              ? FONT_OPTIONS.length
              : FONT_OPTIONS.filter((f) => f.category === cat).length;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold cursor-pointer transition ${
                active
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      <div
        className={`grid gap-1.5 overflow-y-auto pr-1 ${
          compact ? "max-h-56 grid-cols-1" : "max-h-72 grid-cols-2"
        }`}
      >
        {filtered.map((font) => {
          const active = currentFont === font.value;
          return (
            <button
              key={font.label}
              type="button"
              onClick={() => onSelectFont(font.value)}
              title={`${font.label} (${font.category})`}
              className={`group flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition cursor-pointer ${
                active
                  ? "border-primary bg-primary/12 text-foreground ring-1 ring-primary/40"
                  : "border-border bg-card text-foreground hover:border-primary/55"
              }`}
            >
              <span
                style={{ fontFamily: font.value }}
                className="flex h-7 w-8 shrink-0 items-center justify-center rounded-md bg-muted text-sm font-bold text-foreground"
              >
                Aa
              </span>
              <div className="min-w-0 flex-1">
                <div
                  style={{ fontFamily: font.value }}
                  className="truncate text-[11.5px] font-semibold leading-tight"
                >
                  {font.label}
                </div>
                <div className="text-[9px] text-muted-foreground">{font.category}</div>
              </div>
              {active && <Check className="h-3.5 w-3.5 shrink-0 text-primary" />}
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full py-4 text-center text-[11px] text-muted-foreground">
            No matching fonts found.
          </div>
        )}
      </div>
    </div>
  );
}
