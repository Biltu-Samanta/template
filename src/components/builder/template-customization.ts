import type { SceneNode } from '@/types/scene';
export function withTemplateFont(nodes: SceneNode[], fontFamily: string): SceneNode[] {
  return nodes.map((node) => 'fontFamily' in node ? { ...node, fontFamily } : node);
}
export function validCanvasDimension(value: number) {
  return Number.isFinite(value) && value >= 100 && value <= 4000;
}

/** Keep new text readable on the empty white template without recoloring existing art. */
export function withBlankCanvasText(node: SceneNode): SceneNode {
  if (node.type === 'text') return { ...node, textColor: '#24211e', textGradient: null };
  if (node.type === 'typing_text') return { ...node, textColor: '#24211e', cursorColor: '#d64019' };
  if (node.type === 'link') {
    return {
      ...node,
      fill: { ...node.fill, kind: 'solid', color: '#f4f4f5' },
      textColor: '#18181b',
      subTextColor: '#52525b',
      borderColor: '#d4d4d8',
    };
  }
  return node;
}
