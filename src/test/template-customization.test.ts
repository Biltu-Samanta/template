import { describe, expect, it } from 'vitest';
import { buildAtomicPreset } from '@/lib/scene-presets';
import { validCanvasDimension, withBlankCanvasText, withTemplateFont } from '@/components/builder/template-customization';
describe('Template customization', () => {
  it('starts a truly empty design without sample elements or visual effects', () => {
    const blank = buildAtomicPreset('blank');
    expect(blank.nodes).toEqual([]);
    expect(blank.canvas.background.kind).toBe('solid');
    expect(blank.canvas.background.color).toBe('#ffffff');
    expect(blank.canvas.showGrid).toBe(false);
    expect(blank.canvas.showScanlines).toBe(false);
    expect(blank.canvas.width).toBe(860);
    expect(blank.canvas.height).toBe(620);
  });
  it('makes added text readable on the blank white canvas without moving it', () => {
    const original = buildAtomicPreset('aurora-studio').nodes.find(node => node.type === 'text');
    if (!original || original.type !== 'text') throw new Error('Missing fixture text');
    const updated = withBlankCanvasText(original);
    expect(updated).toEqual({ ...original, textColor: '#24211e', textGradient: null });
  });
  it('changes every text-bearing element font without changing geometry', () => {
    const original = buildAtomicPreset('aurora-studio').nodes;
    const updated = withTemplateFont(original, 'Georgia');
    const typography = updated.filter((node) => 'fontFamily' in node);
    expect(typography.length).toBeGreaterThan(0);
    expect(typography.every((node) => 'fontFamily' in node && node.fontFamily === 'Georgia')).toBe(true);
    expect(updated.map(({ x, y, width, height }) => ({ x, y, width, height }))).toEqual(original.map(({ x, y, width, height }) => ({ x, y, width, height })));
  });
  it('accepts custom canvas dimensions within the supported range', () => {
    expect(validCanvasDimension(1200)).toBe(true);
    expect(validCanvasDimension(99)).toBe(false);
    expect(validCanvasDimension(4001)).toBe(false);
    expect(validCanvasDimension(NaN)).toBe(false);
  });
});
