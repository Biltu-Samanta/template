export type LayerMove = "up" | "down" | "front" | "back";

// Nodes paint from back to front; only their order changes, never their content.
export function reorderLayers<T extends { id: string }>(nodes: T[], id: string, direction: LayerMove): T[] {
  const index = nodes.findIndex(node => node.id === id);
  if (index < 0) return nodes;
  const target = direction === "front" ? nodes.length - 1 : direction === "back" ? 0
    : direction === "up" ? Math.min(nodes.length - 1, index + 1) : Math.max(0, index - 1);
  if (target === index) return nodes;
  const next = [...nodes];
  const [node] = next.splice(index, 1);
  if (!node) return nodes;
  next.splice(target, 0, node);
  return next;
}