/** Fit the canvas width even when a phone requires less than 42% zoom. */
export function canvasFitZoom(availableWidth: number, availableHeight: number, width: number, height: number) {
  const fitWidth = Math.max(1, availableWidth) / width;
  const fitHeight = height <= 960 ? Math.max(1, availableHeight) / height : fitWidth;
  const cap = height > 960 ? 0.78 : 1;
  return Math.floor(Math.min(cap, fitWidth, fitHeight) * 100) / 100;
}
