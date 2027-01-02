import { useState } from "react";
import { AlertTriangle, Check, CheckCircle2, Code2, Copy, Download, Loader2, X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  skinName: string;
  readmeCode: string;
  staticReadmeCode?: string;
  svgFileName?: string;
  isLocalOrigin?: boolean;
  syncStatus?: "idle" | "syncing" | "synced" | "error";
  svgCode: string;
  jsonCode?: string;
}

export function ReadmeExportModal({
  open,
  onClose,
  skinName,
  readmeCode,
  staticReadmeCode,
  svgFileName,
  isLocalOrigin = false,
  syncStatus = "idle",
  svgCode,
  jsonCode,
}: Props) {
  const [tab, setTab] = useState<"readme" | "svg" | "json">("readme");
  const [readmeMode, setReadmeMode] = useState<"live" | "static">(
    isLocalOrigin && staticReadmeCode ? "static" : "live",
  );
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const effectiveReadmeMode = staticReadmeCode ? readmeMode : "live";
  const resolvedSvgName =
    svgFileName ||
    `${skinName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "gitskin"}.svg`;
  const activeText =
    tab === "readme"
      ? effectiveReadmeMode === "static" && staticReadmeCode
        ? staticReadmeCode
        : readmeCode
      : tab === "svg"
        ? svgCode
        : jsonCode || "";

  async function copy() {
    await navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  function triggerDownload(content: string, filename: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function download() {
    const ext = tab === "readme" ? "md" : tab === "svg" ? "svg" : "json";
    const mime =
      tab === "svg"
        ? "image/svg+xml"
        : tab === "json"
          ? "application/json"
          : "text/markdown";
    const filename =
      tab === "readme"
        ? "README.md"
        : tab === "svg"
          ? resolvedSvgName
          : resolvedSvgName.replace(/\.svg$/i, `.${ext}`);
    triggerDownload(activeText, filename, mime);
  }

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={`Export ${skinName}`}>
      <div className="sheet flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden text-foreground">
        <div className="flex items-start justify-between gap-4 px-6 pt-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="label-plain">Export</p>
              {syncStatus === "syncing" && (
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-border bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" /> Syncing edits…
                </span>
              )}
              {syncStatus === "synced" && (
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-accent bg-accent px-2 py-0.5 text-[10.5px] font-medium text-accent-foreground">
                  <CheckCircle2 className="h-3 w-3" /> Latest edits saved
                </span>
              )}
              {syncStatus === "error" && (
                <span className="inline-flex items-center gap-1 rounded-[3px] border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-[10.5px] font-medium text-destructive">
                  <AlertTriangle className="h-3 w-3" /> Sync failed, use Repo SVG
                </span>
              )}
            </div>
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
            {tab === "readme" && effectiveReadmeMode === "static" && (
              <button
                onClick={() => triggerDownload(svgCode, resolvedSvgName, "image/svg+xml")}
                className="btn btn-line btn-sm"
              >
                <Download className="h-4 w-4" />
                Download {resolvedSvgName}
              </button>
            )}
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

        {tab === "readme" && staticReadmeCode && (
          <div className="space-y-2 border-b border-border bg-muted/30 px-6 py-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex rounded-lg border border-border bg-card p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setReadmeMode("static")}
                  aria-pressed={effectiveReadmeMode === "static"}
                  className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                    effectiveReadmeMode === "static"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Repo SVG File (Best for GitHub)
                </button>
                <button
                  type="button"
                  onClick={() => setReadmeMode("live")}
                  aria-pressed={effectiveReadmeMode === "live"}
                  className={`rounded-md px-2.5 py-1 font-semibold cursor-pointer ${
                    effectiveReadmeMode === "live"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Live Server URL
                </button>
              </div>
              <span className="text-[11px] text-muted-foreground">
                {effectiveReadmeMode === "static"
                  ? `Commit ${resolvedSvgName} + README.md together`
                  : "Fetches live edits from this server"}
              </span>
            </div>

            {effectiveReadmeMode === "live" && isLocalOrigin && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    GitHub cannot load <code className="font-mono">localhost</code> URLs. Use{" "}
                    <b>Repo SVG File</b> or deploy the app first.
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setReadmeMode("static")}
                  className="shrink-0 rounded-md bg-amber-400 px-2 py-0.5 text-[10.5px] font-bold text-black cursor-pointer"
                >
                  Switch to Repo SVG
                </button>
              </div>
            )}

            {effectiveReadmeMode === "static" && (
              <p className="text-[11px] text-muted-foreground">
                1. Click <b>Download {resolvedSvgName}</b> and upload it to your{" "}
                <code className="font-mono text-foreground">username/username</code> repo.{" "}
                2. Paste the code below into <code className="font-mono text-foreground">README.md</code> — all Studio edits, GIFs, ponds, cities, and links show immediately.
              </p>
            )}
          </div>
        )}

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
