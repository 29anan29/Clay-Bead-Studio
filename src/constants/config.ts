import type { PaletteColor } from '../types';

/** 单个豆子像素尺寸 */
export const CELL = 32;

/** 豆子圆角比例（圆角半径 = size × 该比例） */
export const BEAD_RADIUS_RATIO = 0.31;

/** 落子按压动画时长 (ms)：缩放 0.95 → 1.0 */
export const BEAD_PRESS_MS = 180;

/** 初始网格尺寸 */
export const INITIAL_W = 16;
export const INITIAL_H = 16;

/** 网格可调整范围 */
export const MIN_GRID = 4;
export const MAX_GRID = 64;

/** 缩放限制 */
export const MIN_ZOOM = 0.3;
export const MAX_ZOOM = 6;

/** 本地存储键 */
export const STORAGE_KEY = 'clay-bead-studio-v1';
export const LANG_STORAGE_KEY = 'clay-bead-studio.lang';

/** 空状态示例爱心图案（1 = 豆子） */
export const GHOST_HEART = [
  '00100100',
  '01111110',
  '11111111',
  '11111111',
  '11111111',
  '01111110',
  '00111100',
  '00011000',
];

/** 24 色 Clay 命名调色板（原始原型配色） */
export const PALETTE: PaletteColor[] = [
  { name: 'Cream', hex: '#F2EFE9' },
  { name: 'Parchment', hex: '#E9E0CE' },
  { name: 'Oat', hex: '#D9CCB0' },
  { name: 'Clay', hex: '#C2A878' },
  { name: 'Sand', hex: '#B08D57' },
  { name: 'Walnut', hex: '#6B4226' },
  { name: 'Charcoal', hex: '#2B2B2B' },
  { name: 'Slate', hex: '#4A4A4A' },
  { name: 'Sky', hex: '#BFE3F0' },
  { name: 'Cerulean', hex: '#3A86FF' },
  { name: 'Periwinkle', hex: '#5B6EE1' },
  { name: 'Indigo', hex: '#3B2F77' },
  { name: 'Mint', hex: '#A8E6CF' },
  { name: 'Teal', hex: '#1B9AAA' },
  { name: 'Forest', hex: '#2F6B4F' },
  { name: 'Sage', hex: '#9CAF88' },
  { name: 'Olive', hex: '#7A7A1F' },
  { name: 'Butter', hex: '#FFE08A' },
  { name: 'Marigold', hex: '#FFB100' },
  { name: 'Amber', hex: '#E08E0B' },
  { name: 'Coral', hex: '#FF8C69' },
  { name: 'Tomato', hex: '#FF6B35' },
  { name: 'Pomegranate', hex: '#E63946' },
  { name: 'Blush', hex: '#EC729C' },
];

/** UI 文案（中英双语，与原始一致） */
export const I18N = {
  en: {
    eyebrow: 'Handcrafted Pixel Editor',
    title: 'Clay Bead Studio',
    export: 'Export SVG',
    paletteTitle: 'Palette',
    paletteAdd: 'Add',
    paletteCustomAria: 'Custom HEX color',
    palettePickAria: 'Pick a color',
    paletteInvalid: 'Enter a valid hex color, e.g. #a8b87a',
    toolBrush: 'Brush (B)',
    toolEraser: 'Eraser (E)',
    toolPan: 'Pan (H)',
    undoTitle: 'Undo (Ctrl+Z)',
    redoTitle: 'Redo (Ctrl+Shift+Z)',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    fit: 'Fit view (F)',
    emptyTitle: 'Start creating your bead art',
    emptySub: 'Pick a color, then click to place your first bead',
    beads: '{n} beads',
    beadsOne: '1 bead',
    settingsTitle: 'Canvas',
    settingsWidth: 'Width',
    settingsHeight: 'Height',
    settingsSizeHint: '{min} – {max} · resizing keeps your pattern centered',
    settingsClear: 'Clear all',
    settingsReset: 'Reset workspace',
    hintZoom: 'Scroll to zoom · Space + drag or Pan tool to move',
    hintErase: 'Right-click / Shift + click to erase',
    hintTools: 'B / E / H switch tools · F fit view',
    hintUndo: 'Ctrl + Z undo · Ctrl + Shift + Z redo',
    autosave: 'Auto-saved locally on every change.',
    language: 'Language',
    langEn: 'EN',
    langZh: '中文',
    exportTitle: 'Export',
    exportPng: 'Export PNG',
    bgNone: 'Transparent',
    bgWhite: 'White',
    bgCustom: 'Custom',
    bgCustomAria: 'Background color',
    exportHint: 'Transparent keeps the beads only, ready for layering on other images.',
    importImage: 'Import from Photos',
    importHint: 'Import a photo and auto-pixelate it onto the canvas.',
    collapseLeft: 'Collapse palette',
    expandLeft: 'Expand palette',
    collapseRight: 'Collapse panel',
    expandRight: 'Expand panel',
  },
  zh: {
    eyebrow: '手作像素编辑器',
    title: '拼豆画室',
    export: '导出 SVG',
    paletteTitle: '色板',
    paletteAdd: '添加',
    paletteCustomAria: '自定义 HEX 颜色',
    palettePickAria: '取色',
    paletteInvalid: '请输入有效颜色值，例如 #a8b87a',
    toolBrush: '画笔 (B)',
    toolEraser: '橡皮 (E)',
    toolPan: '平移 (H)',
    undoTitle: '撤销 (Ctrl+Z)',
    redoTitle: '重做 (Ctrl+Shift+Z)',
    zoomOut: '缩小',
    zoomIn: '放大',
    fit: '适配视图 (F)',
    emptyTitle: '开始创作你的拼豆画吧',
    emptySub: '先选一个颜色，然后点击画布放置第一颗豆子',
    beads: '{n} 颗豆子',
    beadsOne: '1 颗豆子',
    settingsTitle: '画布',
    settingsWidth: '宽度',
    settingsHeight: '高度',
    settingsSizeHint: '{min} – {max} · 调整尺寸时图案保持居中',
    settingsClear: '全部清空',
    settingsReset: '重置工作区',
    hintZoom: '滚轮缩放 · 空格拖拽或平移工具移动画布',
    hintErase: '右键 / Shift+点击 擦除',
    hintTools: 'B / E / H 切换工具 · F 适配视图',
    hintUndo: 'Ctrl+Z 撤销 · Ctrl+Shift+Z 重做',
    autosave: '每次修改自动保存在本地。',
    language: '语言',
    langEn: 'EN',
    langZh: '中文',
    exportTitle: '导出',
    exportPng: '导出 PNG',
    bgNone: '免扣',
    bgWhite: '白底',
    bgCustom: '自定义',
    bgCustomAria: '背景颜色',
    exportHint: '免扣图只含豆子，方便叠加在其他图片上。',
    importImage: '从相册导入',
    importHint: '导入一张照片并自动像素化到画布。',
    collapseLeft: '收起色板',
    expandLeft: '展开色板',
    collapseRight: '收起面板',
    expandRight: '展开面板',
  },
} as const;

export type LangKey = keyof typeof I18N;
