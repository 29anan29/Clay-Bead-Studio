import { useCallback, useEffect, useRef, useState } from 'react';
import CanvasStage from './components/CanvasStage';
import PalettePanel from './components/PalettePanel';
import SettingsPanel from './components/SettingsPanel';
import ToolButton from './components/ToolButton';
import {
  BrushIcon,
  EraserIcon,
  HandIcon,
  UndoIcon,
  RedoIcon,
  ExportIcon,
  PlusIcon,
  MinusIcon,
  FitIcon,
  CameraIcon,
} from './components/icons';
import { useI18n } from './i18n';
import { downloadSVG } from './utils/svg';
import { downloadPNG } from './utils/png';
import { PALETTE, INITIAL_W, INITIAL_H, MIN_GRID, MAX_GRID, STORAGE_KEY } from './constants/config';
import { pickImageFromGallery } from './native/camera';
import type { BeadGrid, PaletteColor, Tool, View } from './types';
import { clayThemeCssVars } from './theme/clayTheme';

const clamp = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));

export default function App() {
  const { lang, setLang, t } = useI18n();

  const [grid, setGrid] = useState<BeadGrid>(() => new Map());
  const [gridW, setGridW] = useState(INITIAL_W);
  const [gridH, setGridH] = useState(INITIAL_H);
  const [palette, setPalette] = useState<PaletteColor[]>(PALETTE);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [tool, setTool] = useState<Tool>('brush');
  const [view, setView] = useState<View>({ zoom: 1, pan: { x: 60, y: 60 }, hover: null });
  const [placed, setPlaced] = useState<Map<string, number>>(() => new Map());
  const [toast, setToast] = useState<string>('');
  // 移动端底部抽屉：null=收起, 'palette'=调色板, 'settings'=设置
  const [mobilePanel, setMobilePanel] = useState<'palette' | 'settings' | null>(null);
  // 桌面端侧栏收起状态
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);

  const undoStack = useRef<BeadGrid[]>([]);
  const redoStack = useRef<BeadGrid[]>([]);
  const activityRef = useRef<number>(0);

  const showToast = (msg: string): void => {
    setToast(msg);
    setTimeout(() => setToast(''), 1600);
  };

  // 自动保存
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            grid: [...grid.entries()],
            gridW,
            gridH,
            custom: palette.slice(PALETTE.length),
          }),
        );
      } catch {
        /* ignore */
      }
    }, 350);
    return () => clearTimeout(id);
  }, [grid, gridW, gridH, palette]);

  // 载入存档
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      setGrid(new Map(data.grid));
      if (data.gridW) setGridW(data.gridW);
      if (data.gridH) setGridH(data.gridH);
      if (Array.isArray(data.custom) && data.custom.length)
        setPalette([...PALETTE, ...data.custom.map((hex: string) => ({ name: hex, hex }))]);
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = useCallback((next: BeadGrid, markPlaced?: string): void => {
    undoStack.current.push(grid);
    if (undoStack.current.length > 60) undoStack.current.shift();
    redoStack.current = [];
    setGrid(next);
    if (markPlaced) {
      setPlaced((prev) => {
        const m = new Map(prev);
        m.set(markPlaced, performance.now());
        return m;
      });
    }
  }, [grid]);

  const paint = useCallback(
    (x: number, y: number, erase: boolean): void => {
      const key = `${x},${y}`;
      const next = new Map(grid);
      if (erase) {
        if (!next.has(key)) return;
        next.delete(key);
      } else {
        if (next.get(key) === selectedIdx) return;
        next.set(key, selectedIdx);
      }
      commit(next, erase ? undefined : key);
    },
    [grid, selectedIdx, commit],
  );

  const undo = (): void => {
    const prev = undoStack.current.pop();
    if (prev === undefined) return;
    redoStack.current.push(grid);
    setGrid(prev);
  };
  const redo = (): void => {
    const next = redoStack.current.pop();
    if (next === undefined) return;
    undoStack.current.push(grid);
    setGrid(next);
  };

  const resizeGrid = (w: number, h: number): void => {
    const nw = clamp(w, MIN_GRID, MAX_GRID);
    const nh = clamp(h, MIN_GRID, MAX_GRID);
    const next = new Map<string, number>();
    const ox = Math.floor((nw - gridW) / 2);
    const oy = Math.floor((nh - gridH) / 2);
    grid.forEach((ci, key) => {
      const sep = key.indexOf(',');
      const x = +key.slice(0, sep) + ox;
      const y = +key.slice(sep + 1) + oy;
      if (x >= 0 && y >= 0 && x < nw && y < nh) next.set(`${x},${y}`, ci);
    });
    setGridW(nw);
    setGridH(nh);
    commit(next);
  };

  const clearAll = (): void => {
    if (!window.confirm('Clear all beads?')) return;
    commit(new Map());
  };
  const resetWorkspace = (): void => {
    undoStack.current = [];
    redoStack.current = [];
    setGrid(new Map());
    setGridW(INITIAL_W);
    setGridH(INITIAL_H);
    setView({ zoom: 1, pan: { x: 60, y: 60 }, hover: null });
  };

  const fitView = (): void => {
    const wrap = document.querySelector('.canvas-wrap') as HTMLElement | null;
    if (!wrap) return;
    const pad = 40;
    const zoom = clamp(
      Math.min((wrap.clientWidth - pad) / (gridW * 32), (wrap.clientHeight - pad) / (gridH * 32)),
      MIN_GRID ? 0.3 : 0.3,
      6,
    );
    setView({ zoom, pan: { x: pad / 2, y: pad / 2 }, hover: null });
  };

  const handleExport = (bg: string | null): void => {
    downloadSVG(grid, palette, { width: gridW, height: gridH, cell: 32, background: bg });
  };
  const handleExportPng = (bg: string | null): void => {
    downloadPNG(grid, palette, { width: gridW, height: gridH, cell: 32, background: bg });
  };

  const addCustom = (hex: string): void => {
    setPalette((p) => {
      if (p.some((c) => c.hex === hex)) return p;
      const idx = p.length;
      setSelectedIdx(idx);
      return [...p, { name: hex, hex }];
    });
  };

  const importImage = async (): Promise<void> => {
    const img = await pickImageFromGallery(gridW, gridH);
    if (!img) return;
    const next = new Map<string, number>();
    for (let r = 0; r < gridH; r++) {
      for (let c = 0; c < gridW; c++) {
        const hex = img.pixels[r]?.[c];
        if (!hex) continue;
        // 匹配最近调色板色，否则作为自定义色加入
        let idx = palette.findIndex((p) => p.hex.toLowerCase() === hex.toLowerCase());
        if (idx < 0) {
          setPalette((p) => (p.some((x) => x.hex === hex) ? p : [...p, { name: hex, hex }]));
          idx = palette.length;
        }
        next.set(`${c},${r}`, idx);
      }
    }
    commit(next);
    showToast(t('importHint'));
  };

  const beadCount = grid.size;
  const beadLabel =
    beadCount === 1 ? t('beadsOne') : t('beads', { n: beadCount });

  // 键盘快捷键
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (e.key.toLowerCase() === 'b') setTool('brush');
      if (e.key.toLowerCase() === 'e') setTool('eraser');
      if (e.key.toLowerCase() === 'h') setTool('pan');
      if (e.key.toLowerCase() === 'f') fitView();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo]);

  const onActivity = useCallback((): void => {
    activityRef.current = performance.now();
  }, []);

  const customBg = useRef<string>('#fffdf9');

  return (
    <div className="app" style={{ ['--roobert' as any]: '1' }}>
      <style dangerouslySetInnerHTML={{ __html: clayThemeCssVars }} />

      {/* 顶栏 */}
      <header className="topbar">
        <div className="brand">
          {lang === 'zh' ? <span className="brand__zh">豆</span> : <span className="brand__en">B</span>}
          <div className="brand__text">
            <span className="brand__eyebrow">{t('eyebrow')}</span>
            <h1 className="brand__title">{t('title')}</h1>
          </div>
        </div>
        <div className="topbar__right">
          {/* 移动端：调色板/设置切换入口 */}
          <div className="mobile-tabs">
            <button
              className={`mobile-tab ${mobilePanel === 'palette' ? 'mobile-tab--active' : ''}`}
              onClick={() => setMobilePanel((p) => (p === 'palette' ? null : 'palette'))}
            >
              {t('paletteTitle')}
            </button>
            <button
              className={`mobile-tab ${mobilePanel === 'settings' ? 'mobile-tab--active' : ''}`}
              onClick={() => setMobilePanel((p) => (p === 'settings' ? null : 'settings'))}
            >
              {t('settingsTitle')}
            </button>
          </div>
          <div className="lang-switch">
            <button
              className={`lang-btn ${lang === 'en' ? 'lang-btn--active' : ''}`}
              onClick={() => setLang('en')}
            >
              {t('langEn')}
            </button>
            <button
              className={`lang-btn ${lang === 'zh' ? 'lang-btn--active' : ''}`}
              onClick={() => setLang('zh')}
            >
              {t('langZh')}
            </button>
          </div>
        </div>
      </header>

      {/* 三栏主体（桌面） */}
      <div className="layout">
        {/* 左：调色板 */}
        <aside className={`sidebar sidebar--left ${leftOpen ? '' : 'sidebar--collapsed'}`}>
          <button
            className="sidebar__toggle"
            onClick={() => setLeftOpen((v) => !v)}
            aria-label={leftOpen ? t('collapseLeft') : t('expandLeft')}
            title={leftOpen ? t('collapseLeft') : t('expandLeft')}
          >
            {leftOpen ? '‹' : '›'}
          </button>
          {leftOpen && (
            <PalettePanel
              selectedIdx={selectedIdx}
              onSelect={setSelectedIdx}
              customColors={palette.slice(PALETTE.length).map((c) => c.hex)}
              onAddCustom={addCustom}
              t={t}
            />
          )}
        </aside>

        {/* 中：画布 */}
        <main className="stage">
          <CanvasStage
            grid={grid}
            gridW={gridW}
            gridH={gridH}
            palette={palette}
            selectedIdx={selectedIdx}
            tool={tool}
            view={view}
            placed={placed}
            onViewChange={setView}
            onPaint={paint}
            onHover={(p) => setView((v) => ({ ...v, hover: p }))}
            onActivity={onActivity}
          />

          {/* 画布内浮动工具条 */}
          <div className="canvas-toolbar">
            <ToolButton
              icon={<BrushIcon />}
              label={t('toolBrush')}
              className={tool === 'brush' ? 'tool-btn--active' : ''}
              onClick={() => setTool('brush')}
            />
            <ToolButton
              icon={<EraserIcon />}
              label={t('toolEraser')}
              className={tool === 'eraser' ? 'tool-btn--active' : ''}
              onClick={() => setTool('eraser')}
            />
            <ToolButton
              icon={<HandIcon />}
              label={t('toolPan')}
              className={tool === 'pan' ? 'tool-btn--active' : ''}
              onClick={() => setTool('pan')}
            />
            <span className="canvas-toolbar__divider" />
            <ToolButton icon={<UndoIcon />} label={t('undoTitle')} onClick={undo} />
            <ToolButton icon={<RedoIcon />} label={t('redoTitle')} onClick={redo} />
            <ToolButton
              icon={<MinusIcon />}
              label={t('zoomOut')}
              onClick={() =>
                setView((v) => ({ ...v, zoom: clamp(v.zoom * 0.9, 0.3, 6) }))
              }
            />
            <ToolButton
              icon={<PlusIcon />}
              label={t('zoomIn')}
              onClick={() =>
                setView((v) => ({ ...v, zoom: clamp(v.zoom * 1.1, 0.3, 6) }))
              }
            />
            <ToolButton icon={<FitIcon />} label={t('fit')} onClick={fitView} />
          </div>

          {/* 空状态提示 */}
          {grid.size === 0 && (
            <div className="empty-hint">
              <p className="empty-hint__title">{t('emptyTitle')}</p>
              <p className="empty-hint__sub">{t('emptySub')}</p>
            </div>
          )}

          {/* 底部提示 */}
          <div className="stage__footer">
            <span className="bead-count">{beadLabel}</span>
            <span className="hints">
              {tool === 'eraser' ? t('hintErase') : t('hintZoom')}
            </span>
          </div>
        </main>

        {/* 右：设置 + 导出 */}
        <aside className={`sidebar sidebar--right ${rightOpen ? '' : 'sidebar--collapsed'}`}>
          <button
            className="sidebar__toggle sidebar__toggle--right"
            onClick={() => setRightOpen((v) => !v)}
            aria-label={rightOpen ? t('collapseRight') : t('expandRight')}
            title={rightOpen ? t('collapseRight') : t('expandRight')}
          >
            {rightOpen ? '›' : '‹'}
          </button>
          {rightOpen && (
            <>
              <SettingsPanel
                gridW={gridW}
                gridH={gridH}
                onResize={resizeGrid}
                onClear={clearAll}
                onReset={resetWorkspace}
                t={t}
              />

              <div className="export-card">
                <h3 className="export-card__title">{t('exportTitle')}</h3>
                <div className="export-card__btns">
                  <button className="btn btn--accent" onClick={() => handleExport(null)}>
                    <ExportIcon width={16} height={16} /> {t('export')}
                  </button>
                  <button className="btn btn--accent" onClick={() => handleExportPng(null)}>
                    <ExportIcon width={16} height={16} /> {t('exportPng')}
                  </button>
                </div>
                <div className="bg-options">
                  <span className="bg-options__label">{t('bgNone')}</span>
                  <button className="bg-chip" onClick={() => handleExport(null)}>
                    {t('bgNone')}
                  </button>
                  <button className="bg-chip" onClick={() => handleExport('#ffffff')}>
                    {t('bgWhite')}
                  </button>
                  <input
                    type="color"
                    className="bg-chip bg-chip--custom"
                    aria-label={t('bgCustomAria')}
                    defaultValue="#fffdf9"
                    onChange={(e) => {
                      customBg.current = e.target.value;
                      handleExport(e.target.value);
                    }}
                  />
                </div>
                <p className="export-card__hint">{t('exportHint')}</p>
                <button className="btn btn--ghost btn--full" onClick={importImage}>
                  <CameraIcon width={16} height={16} /> {t('importImage')}
                </button>
              </div>

              <p className="autosave">{t('autosave')}</p>
            </>
          )}
        </aside>
      </div>

      {/* 移动端：底部抽屉（调色板 / 设置） */}
      <div className={`mobile-drawer ${mobilePanel ? 'mobile-drawer--open' : ''}`}>
        <div className="mobile-drawer__handle" onClick={() => setMobilePanel(null)} />
        <div className="mobile-drawer__body">
          {mobilePanel === 'palette' && (
            <PalettePanel
              selectedIdx={selectedIdx}
              onSelect={(i) => {
                setSelectedIdx(i);
                setTool('brush');
              }}
              customColors={palette.slice(PALETTE.length).map((c) => c.hex)}
              onAddCustom={addCustom}
              t={t}
            />
          )}
          {mobilePanel === 'settings' && (
            <>
              <SettingsPanel
                gridW={gridW}
                gridH={gridH}
                onResize={resizeGrid}
                onClear={clearAll}
                onReset={resetWorkspace}
                t={t}
              />
              <div className="export-card">
                <h3 className="export-card__title">{t('exportTitle')}</h3>
                <div className="export-card__btns">
                  <button className="btn btn--accent" onClick={() => handleExport(null)}>
                    <ExportIcon width={16} height={16} /> {t('export')}
                  </button>
                  <button className="btn btn--accent" onClick={() => handleExportPng(null)}>
                    <ExportIcon width={16} height={16} /> {t('exportPng')}
                  </button>
                </div>
                <div className="bg-options">
                  <span className="bg-options__label">{t('bgNone')}</span>
                  <button className="bg-chip" onClick={() => handleExport(null)}>
                    {t('bgNone')}
                  </button>
                  <button className="bg-chip" onClick={() => handleExport('#ffffff')}>
                    {t('bgWhite')}
                  </button>
                  <input
                    type="color"
                    className="bg-chip bg-chip--custom"
                    aria-label={t('bgCustomAria')}
                    defaultValue="#fffdf9"
                    onChange={(e) => {
                      customBg.current = e.target.value;
                      handleExport(e.target.value);
                    }}
                  />
                </div>
                <p className="export-card__hint">{t('exportHint')}</p>
                <button className="btn btn--ghost btn--full" onClick={importImage}>
                  <CameraIcon width={16} height={16} /> {t('importImage')}
                </button>
              </div>
              <p className="autosave">{t('autosave')}</p>
            </>
          )}
        </div>
      </div>
      {/* 移动端抽屉遮罩（点按收起） */}
      {mobilePanel && <div className="mobile-scrim" onClick={() => setMobilePanel(null)} />}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
