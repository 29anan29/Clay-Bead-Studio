/** HEX 颜色工具 */
export const HEX_RE = /^#[0-9a-f]{6}$/;

/** 输入归一化：保留 # 与十六进制字符、小写、限长 7 位（允许省略 #） */
export function normalizeHex(v: string): string {
  let s = String(v).replace(/[^0-9a-fA-F#]/g, '').toLowerCase();
  if (s.startsWith('#')) s = '#' + s.slice(1, 7);
  else s = s.slice(0, 6);
  return s;
}
