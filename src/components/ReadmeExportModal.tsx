"use client";

import { useState } from "react";
import { Check, Code2, Copy, Download, FileCode2, X } from "lucide-react";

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
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#0c1218] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="h-5 w-5 text-emerald-400" />
            <div>
              <h3 className="font-bold text-white">Export {skinName}</h3>
              <p className="text-xs text-slate-400">
                GitHub-safe Dark/Light &lt;picture&gt; Markdown, SVG &amp; Schema JSON
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center justify-between border-b border-white/10 bg-[#090e13] px-5 py-2.5">
          <div className="flex gap-1.5">
            {(["readme", "svg", ...(jsonCode ? ["json"] : [])] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t as "readme" | "svg" | "json")}
                className={`rounded-lg px-3 py-1.5 text-xs font-mono font-semibold uppercase cursor-pointer transition ${
                  tab === t
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                    : "text-slate-400 hover:text-white border border-transparent"
                }`}
              >
                {t === "readme" ? "README.md" : t === "svg" ? "Full SVG" : "JSON Schema"}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={copy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy"}
            </button>
            <button
              onClick={download}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-xs font-bold text-[#031510] hover:bg-emerald-300 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
          </div>
        </div>

        <div className="max-h-[420px] overflow-auto bg-[#060a0e] p-5">
          <pre className="whitespace-pre-wrap break-all font-mono text-xs leading-relaxed text-emerald-100/90">
            {activeText}
          </pre>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-5 py-3 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="h-3.5 w-3.5 text-cyan-400" />
            Paste directly into <code className="text-emerald-300">username/username/README.md</code>
          </span>
          <span>100% GitHub sanitizer safe</span>
        </div>
      </div>
    </div>
  );
}
