import { BEAD_RADIUS_RATIO } from '../constants/config';
import type { BeadGrid, PaletteColor, ExportOpts } from '../types';
import { timestamp, triggerDownload } from './file';

/** 导出纯矢量 SVG 字符串 */
export function exportToSVG(
  grid: BeadGrid,
  palette: PaletteColor[],
  { width, height, cell = 32, radiusRatio = BEAD_RADIUS_RATIO, background = null }: ExportOpts,
): string {
  const rx = Math.round(cell * radiusRatio * 100) / 100;
  const groups = new Map<string, { x: number; y: number }[]>();

  grid.forEach((ci, key) => {
    const sep = key.indexOf(',');
    const x = +key.slice(0, sep);
    const y = +key.slice(sep + 1);
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    const hex = palette[ci] && palette[ci].hex;
    if (!hex) return;
    if (!groups.has(hex)) groups.set(hex, []);
    groups.get(hex)!.push({ x, y });
  });

  const body = [...groups.entries()]
    .map(([hex, rects]) => {
      const sorted = rects
        .sort((a, b) => a.y * 100000 + a.x - (b.y * 100000 + b.x))
        .map(
          (r) =>
            `    <rect x="${r.x * cell}" y="${r.y * cell}" width="${cell}" height="${cell}" rx="${rx}" ry="${rx}"/>`,
        )
        .join('\n');
      return `  <g fill="${hex}">\n${sorted}\n  </g>`;
    })
    .join('\n');

  const bgRect = background
    ? `  <rect width="${width * cell}" height="${height * cell}" fill="${background}"/>\n`
    : '';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * cell}" height="${height * cell}" viewBox="0 0 ${width * cell} ${height * cell}">\n` +
    `${bgRect}${body}\n` +
    `</svg>`
  );
}

/** 生成 clay-beads-[timestamp].svg 并触发下载 */
export function downloadSVG(grid: BeadGrid, palette: PaletteColor[], opts: ExportOpts): void {
  const svg = exportToSVG(grid, palette, opts);
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  triggerDownload(blob, `clay-beads-${timestamp()}.svg`);
}
