import { CELL, BEAD_RADIUS_RATIO, BEAD_PRESS_MS, GHOST_HEART } from '../constants/config';
import type { BeadGrid, PaletteColor, View } from '../types';

export const clamp = (v: number, a: number, b: number): number =>
  Math.min(b, Math.max(a, v));
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

/** 圆角矩形路径（兼容无 ctx.roundRect 的环境） */
export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** 圆角正方形豆子：rx = size × BEAD_RADIUS_RATIO，带黏土体积渐变 */
export function drawBead(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  hex: string,
  scale: number,
): void {
  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.scale(scale, scale);
  roundRect(ctx, -size / 2, -size / 2, size, size, size * BEAD_RADIUS_RATIO);
  ctx.fillStyle = hex;
  ctx.fill();
  const g = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,0.22)'); // 左上高光
  g.addColorStop(0.55, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.10)'); // 右下微暗
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
}

/** 空状态淡色示例爱心 */
export function drawGhostHeart(
  ctx: CanvasRenderingContext2D,
  gridW: number,
  gridH: number,
  cell: number,
): void {
  const rows = GHOST_HEART.length;
  const cols = GHOST_HEART[0].length;
  const ox = Math.floor((gridW - cols) / 2);
  const oy = Math.floor((gridH - rows) / 2);
  if (ox < 0 || oy < 0) return;
  ctx.globalAlpha = 0.13;
  ctx.fillStyle = '#e05b3f';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (GHOST_HEART[r][c] === '1')
        drawBead(ctx, (ox + c) * cell, (oy + r) * cell, cell, '#e05b3f', 1);
    }
  }
  ctx.globalAlpha = 1;
}

/** 主绘制函数 */
export function drawCanvas(
  canvas: HTMLCanvasElement,
  props: {
    grid: BeadGrid;
    gridW: number;
    gridH: number;
    palette: PaletteColor[];
    selectedIdx: number;
    tool: string;
  },
  view: View,
  placed?: Map<string, number>,
): void {
  const { grid, gridW, gridH, palette, selectedIdx, tool } = props;
  const { zoom, pan, hover } = view;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.width / dpr;
  const H = canvas.height / dpr;
  const cell = CELL;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#faf9f7'; // Clay Token: Warm Cream
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(pan.x, pan.y);
  ctx.scale(zoom, zoom);

  // 视口剔除，仅绘制可见区域
  const x0 = Math.max(0, Math.floor(-pan.x / zoom / cell));
  const y0 = Math.max(0, Math.floor(-pan.y / zoom / cell));
  const x1 = Math.min(gridW, Math.ceil((W - pan.x) / zoom / cell));
  const y1 = Math.min(gridH, Math.ceil((H - pan.y) / zoom / cell));

  // 网格线 #eee9df（Clay Token: Oat Border），随缩放淡入淡出
  const gridAlpha = clamp((zoom - 0.4) / 1.2, 0, 1) * 0.9;
  if (gridAlpha > 0.02 && x1 > x0 && y1 > y0) {
    ctx.strokeStyle = '#eee9df';
    ctx.lineWidth = 1 / zoom;
    ctx.globalAlpha = gridAlpha;
    ctx.beginPath();
    for (let x = x0; x <= x1; x++) {
      ctx.moveTo(x * cell, y0 * cell);
      ctx.lineTo(x * cell, y1 * cell);
    }
    for (let y = y0; y <= y1; y++) {
      ctx.moveTo(x0 * cell, y * cell);
      ctx.lineTo(x1 * cell, y * cell);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 豆子绘制（含落子按压动画 0.95 → 1.0）
  const now = performance.now();
  for (const [key, ci] of grid) {
    const sep = key.indexOf(',');
    const x = +key.slice(0, sep);
    const y = +key.slice(sep + 1);
    if (x < x0 || x > x1 || y < y0 || y > y1) continue;
    const hex = palette[ci] && palette[ci].hex;
    if (!hex) continue;
    const t = placed?.get(key);
    let s = 1;
    if (t !== undefined) {
      const k = (now - t) / BEAD_PRESS_MS;
      if (k < 1) s = 0.95 + 0.05 * easeOutCubic(k);
    }
    drawBead(ctx, x * cell, y * cell, cell, hex, s);
  }

  // 空状态示例图案
  if (grid.size === 0) drawGhostHeart(ctx, gridW, gridH, cell);

  // Hover 高亮（橡皮工具显示红色描边提示；平移工具不显示）
  const selHex = palette[selectedIdx] && palette[selectedIdx].hex;
  const hoverHex = tool === 'eraser' ? '#c24545' : selHex;
  if (tool !== 'pan' && hover && hoverHex) {
    const hx = hover.x * cell;
    const hy = hover.y * cell;
    ctx.globalAlpha = 0.22;
    drawBead(ctx, hx, hy, cell, hoverHex, 1);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = hoverHex;
    ctx.lineWidth = 2 / zoom;
    roundRect(
      ctx,
      hx + 1 / zoom,
      hy + 1 / zoom,
      cell - 2 / zoom,
      cell - 2 / zoom,
      cell * BEAD_RADIUS_RATIO,
    );
    ctx.stroke();
  }

  ctx.restore();
}

/** Bresenham 线段插值：快速拖动时补齐路径 */
export function lineCells(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  cb: (x: number, y: number) => void,
): void {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let cx = x0;
  let cy = y0;
  for (;;) {
    cb(cx, cy);
    if (cx === x1 && cy === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) {
      err -= dy;
      cx += sx;
    }
    if (e2 < dx) {
      err += dx;
      cy += sy;
    }
  }
}
