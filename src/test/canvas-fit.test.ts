import { describe, expect, it } from 'vitest';
import { canvasFitZoom } from '@/components/builder/canvas-fit';
describe('Canvas fit', () => {
  it('fits a tall canvas within a phone workspace without a minimum zoom clipping it', () => {
    const zoom = canvasFitZoom(262, 400, 860, 1484);
    expect(zoom).toBe(0.3);
    expect(860 * zoom).toBeLessThanOrEqual(262);
  });
  it('fits a short canvas within both available dimensions', () => {
    expect(canvasFitZoom(800, 300, 860, 600)).toBe(0.5);
  });
});
