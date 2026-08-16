import { drawBead } from './canvas';
import type { BeadGrid, PaletteColor, ExportOpts } from '../types';
import { timestamp, triggerDownload } from './file';

/** 渲染纯色 PNG 画布 */
export function renderPNGCanvas(
  grid: BeadGrid,
  palette: PaletteColor[],
  { width, height, cell = 32, background = null }: ExportOpts,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, width * cell);
  canvas.height = Math.max(1, height * cell);
  const ctx = canvas.getContext('2d');

  if (ctx && background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  grid.forEach((ci, key) => {
    const sep = key.indexOf(',');
    const x = +key.slice(0, sep);
    const y = +key.slice(sep + 1);
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const hex = palette[ci] && palette[ci].hex;
    if (!hex) return;
    if (ctx) drawBead(ctx, x * cell, y * cell, cell, hex, 1);
  });

  return canvas;
}

/** 渲染并下载 PNG */
export function downloadPNG(grid: BeadGrid, palette: PaletteColor[], opts: ExportOpts): void {
  const canvas = renderPNGCanvas(grid, palette, opts);
  canvas.toBlob((blob) => {
    if (blob) triggerDownload(blob, `clay-beads-${timestamp()}.png`);
  }, 'image/png');
}
