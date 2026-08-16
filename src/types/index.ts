/**
 * 全局类型定义（基于原始 Clay Bead Studio 原型）
 */

/** 命名调色板项 */
export interface PaletteColor {
  name: string;
  hex: string;
}

/** 网格：键为 "x,y"，值为调色板索引 */
export type BeadGrid = Map<string, number>;

/** 视图变换：缩放与平移 */
export interface View {
  zoom: number;
  pan: { x: number; y: number };
  hover: { x: number; y: number } | null;
}

/** 当前工具 */
export type Tool = 'brush' | 'eraser' | 'pan';

/** 背景选项：null 免扣 / '#ffffff' 白底 / 任意 hex */
export type BgOption = string | null;

/** 导出选项 */
export interface ExportOpts {
  width: number;
  height: number;
  cell?: number;
  radiusRatio?: number;
  background?: BgOption;
}

/** 画布尺寸约束 */
export interface SizeConstraints {
  min: number;
  max: number;
}

/** 平台标识 */
export type Platform = 'web' | 'android' | 'ios';
