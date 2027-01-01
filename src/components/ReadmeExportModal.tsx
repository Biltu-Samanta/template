import { useState } from "react";
import { Check, Code2, Copy, Download, X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  skinName: string;
  readmeCode: string;
  svgCode: string;
  jsonCode?: string;
}

export function ReadmeExportModal({
  open,
  onClose,
  skinName,
  readmeCode,
  svgCode,
  jsonCode,
}: Props) {
  const [tab, setTab] = useState<"readme" | "svg" | "json">("readme");
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const activeText = tab === "readme" ? readmeCode : tab === "svg" ? svgCode : jsonCode || "";

  async function copy() {
    await navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function download() {
    const ext = tab === "readme" ? "md" : tab === "svg" ? "svg" : "json";
    const mime =
      tab === "svg"
        ? "image/svg+xml"
        : tab === "json"
          ? "application/json"
          : "text/markdown";
    const blob = new Blob([activeText], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = tab === "readme" ? "README.md" : `${skinName.toLowerCase().replace(/\s+/g, "-")}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`Export ${skinName}`}>
      <div className="sheet flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden text-foreground">
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div className="min-w-0">
            <p className="eyebrow">Export</p>
            <h3 className="display mt-1 truncate text-3xl">{skinName}</h3>
          </div>
          <button onClick={onClose} aria-label="Close export modal" className="ed-icon cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-border px-6">
          <div className="flex gap-1">
            {(["readme", "svg", ...(jsonCode ? ["json"] : [])] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t as "readme" | "svg" | "json")}
                aria-pressed={tab === t}
                className={`-mb-px cursor-pointer border-b-2 px-3 py-2.5 text-sm transition-colors ${
                  tab === t ? "border-primary font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {t === "readme" ? "README.md" : t === "svg" ? "Full SVG" : "JSON Schema"}
              </button>
            ))}
          </div>
          <div className="flex gap-2 pb-2">
            <button onClick={copy} className="btn btn-line btn-sm">
              {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button onClick={download} className="btn btn-ink btn-sm">
              <Download className="h-4 w-4" />
              Download
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-ink p-5">
          <pre className="whitespace-pre-wrap break-all font-mono text-xs leading-relaxed text-ink-foreground/90">{activeText}</pre>
        </div>

        <p className="flex items-center gap-2 border-t border-border px-6 py-3 text-xs text-muted-foreground">
          <Code2 className="h-3.5 w-3.5 shrink-0 text-primary" />
          <span>Paste into <code className="font-mono text-foreground">username/username/README.md</code> on GitHub.</span>
        </p>
      </div>
    </div>
  );
}
