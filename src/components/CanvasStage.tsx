import { useEffect, useRef } from 'react';
import { drawCanvas, lineCells } from '../utils/canvas';
import { MIN_ZOOM, MAX_ZOOM, CELL } from '../constants/config';
import type { BeadGrid, PaletteColor, Tool, View } from '../types';

interface CanvasStageProps {
  grid: BeadGrid;
  gridW: number;
  gridH: number;
  palette: PaletteColor[];
  selectedIdx: number;
  tool: Tool;
  view: View;
  placed: Map<string, number>;
  onViewChange: (v: View) => void;
  onPaint: (x: number, y: number, erase: boolean) => void;
  onHover: (p: { x: number; y: number } | null) => void;
  onActivity: () => void;
}

/**
 * 无限画布舞台。
 * 桌面：左键绘制 / 右键(Sift)擦除 / 滚轮缩放 / 空格+拖拽或 Pan 工具平移。
 * 移动端：单指绘制或擦除 / 双指捏合缩放 / 双指拖拽平移。
 */
export default function CanvasStage({
  grid,
  gridW,
  gridH,
  palette,
  selectedIdx,
  tool,
  view,
  placed,
  onViewChange,
  onPaint,
  onHover,
  onActivity,
}: CanvasStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // 交互状态
  const painting = useRef(false);
  const lastCell = useRef<{ x: number; y: number } | null>(null);
  const spaceDown = useRef(false);
  const panning = useRef(false);
  const panStart = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinch = useRef<{ dist: number; zoom: number } | null>(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  const toolRef = useRef(tool);
  toolRef.current = tool;

  // ---- 渲染 ----
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const render = (): void => {
      drawCanvas(canvas, { grid, gridW, gridH, palette, selectedIdx, tool }, viewRef.current, placed);
    };

    const resize = (): void => {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      canvas.width = Math.floor(wrap.clientWidth * dpr);
      canvas.height = Math.floor(wrap.clientHeight * dpr);
      canvas.style.width = `${wrap.clientWidth}px`;
      canvas.style.height = `${wrap.clientHeight}px`;
      render();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const raf = requestAnimationFrame(function loop() {
      render();
      requestAnimationFrame(loop);
    });

    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [grid, gridW, gridH, palette, selectedIdx, tool, view, placed]);

  // ---- 坐标换算 ----
  const toCell = (clientX: number, clientY: number): { x: number; y: number } => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const { zoom, pan } = viewRef.current;
    const x = (clientX - rect.left - pan.x) / zoom / CELL;
    const y = (clientY - rect.top - pan.y) / zoom / CELL;
    return { x: Math.floor(x), y: Math.floor(y) };
  };

  const paintAt = (cx: number, cy: number): void => {
    if (cx < 0 || cy < 0 || cx >= gridW || cy >= gridH) return;
    const erase = toolRef.current === 'eraser';
    onPaint(cx, cy, erase);
  };

  // ---- 指针事件 ----
  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    canvasRef.current?.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2) {
      const pts = [...pointers.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinch.current = { dist, zoom: viewRef.current.zoom };
      painting.current = false;
      panning.current = false;
      return;
    }

    if (pointers.current.size === 1) {
      const pan = toolRef.current === 'pan' || spaceDown.current;
      if (pan) {
        panning.current = true;
        panStart.current = {
          x: e.clientX,
          y: e.clientY,
          panX: viewRef.current.pan.x,
          panY: viewRef.current.pan.y,
        };
      } else {
        painting.current = true;
        const c = toCell(e.clientX, e.clientY);
        lastCell.current = c;
        paintAt(c.x, c.y);
        onActivity();
      }
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    if (pointers.current.has(e.pointerId))
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointers.current.size === 2 && pinch.current) {
      const pts = [...pointers.current.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const factor = dist / pinch.current.dist;
      const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, pinch.current.zoom * factor));
      // 双指中点作为缩放/平移锚点
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      const canvas = canvasRef.current!;
      const rect = canvas.getBoundingClientRect();
      const px = cx - rect.left;
      const py = cy - rect.top;
      const k = zoom / viewRef.current.zoom;
      const panX = px - k * (px - viewRef.current.pan.x);
      const panY = py - k * (py - viewRef.current.pan.y);
      onViewChange({ zoom, pan: { x: panX, y: panY }, hover: null });
      return;
    }

    if (panning.current && panStart.current) {
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      onViewChange({
        zoom: viewRef.current.zoom,
        pan: { x: panStart.current.panX + dx, y: panStart.current.panY + dy },
        hover: null,
      });
      return;
    }

    if (painting.current) {
      const c = toCell(e.clientX, e.clientY);
      if (lastCell.current) {
        lineCells(lastCell.current.x, lastCell.current.y, c.x, c.y, (x, y) => paintAt(x, y));
      } else {
        paintAt(c.x, c.y);
      }
      lastCell.current = c;
      onActivity();
    } else if (toolRef.current !== 'pan' && !spaceDown.current) {
      const c = toCell(e.clientX, e.clientY);
      onHover(c);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>): void => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) {
      painting.current = false;
      panning.current = false;
      lastCell.current = null;
      onHover(null);
    }
  };

  // ---- 滚轮缩放 ----
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const onWheel = (e: WheelEvent): void => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const factor = e.deltaY > 0 ? 0.9 : 1.1;
      const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, viewRef.current.zoom * factor));
      const k = zoom / viewRef.current.zoom;
      const panX = px - k * (px - viewRef.current.pan.x);
      const panY = py - k * (py - viewRef.current.pan.y);
      onViewChange({ zoom, pan: { x: panX, y: panY }, hover: null });
    };
    canvas.addEventListener('wheel', onWheel, { passive: false });
    return () => canvas.removeEventListener('wheel', onWheel);
  }, [onViewChange]);

  // ---- 空格键平移 ----
  useEffect(() => {
    const down = (e: KeyboardEvent): void => {
      if (e.code === 'Space') spaceDown.current = true;
    };
    const up = (e: KeyboardEvent): void => {
      if (e.code === 'Space') spaceDown.current = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  return (
    <div className="canvas-wrap" ref={wrapRef}>
      <canvas
        ref={canvasRef}
        className="bead-canvas"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={(e) => {
          e.preventDefault();
          const c = toCell(e.clientX, e.clientY);
          onPaint(c.x, c.y, true);
          onActivity();
        }}
        style={{ touchAction: 'none', cursor: tool === 'pan' ? 'grab' : 'crosshair' }}
      />
    </div>
  );
}
