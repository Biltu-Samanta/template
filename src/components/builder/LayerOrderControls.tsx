import { ArrowDown, ArrowUp, Layers } from "lucide-react";
import type { LayerMove } from "./layer-order";

export function LayerOrderControls({ index, count, onMove }: {
  index: number;
  count: number;
  onMove: (direction: LayerMove) => void;
}) {
  return (
    <section aria-label="Element layer order" className="shrink-0 border-b border-border bg-card p-3">
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-foreground">
        <span className="flex items-center gap-1.5"><Layers size={14} /> Layer order</span>
        <span className="font-mono text-[10px] font-normal text-muted-foreground">{index + 1} / {count} · back to front</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {([
          ["up", "Forward", ArrowUp], ["down", "Backward", ArrowDown],
          ["front", "Bring to Front", Layers], ["back", "Send to Back", Layers],
        ] as const).map(([direction, label, Icon]) => (
          <button key={direction} onClick={() => onMove(direction)}
            disabled={index < 0 || (direction === "up" || direction === "front" ? index === count - 1 : index === 0)}
            className="flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-2 text-[11px] text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40">
            <Icon size={13} /> {label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-muted-foreground">Move one layer at a time, or all the way to the front or back.</p>
    </section>
  );
}