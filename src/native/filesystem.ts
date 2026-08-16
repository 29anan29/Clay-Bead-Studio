import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';

/**
 * 将内容写入文件。
 * - 原生平台：写入 Documents 目录并返回完整路径（可在文件 App 中访问）。
 * - Web：通过 Blob + a 标签下载。
 */
export async function writeFile(
  fileName: string,
  data: string | Blob,
  encoding?: Encoding,
): Promise<{ path?: string; uri?: string }> {
  if (Capacitor.isNativePlatform()) {
    const str = typeof data === 'string' ? data : await data.text();
    const result = await Filesystem.writeFile({
      path: fileName,
      data: str,
      directory: Directory.Documents,
      encoding: encoding ?? Encoding.UTF8,
      recursive: true,
    });
    return { path: result.uri };
  }

  // Web 下载
  const blob = typeof data === 'string' ? new Blob([data], { type: 'image/svg+xml' }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return { uri: url };
}

/**
 * 将 Canvas 导出为 PNG 并保存。
 * 原生平台使用 Filesystem + Media 目录；Web 使用下载。
 */
export async function saveCanvasPng(
  canvas: HTMLCanvasElement,
  fileName: string,
): Promise<{ path?: string }> {
  const dataUrl = canvas.toDataURL('image/png');
  if (Capacitor.isNativePlatform()) {
    // dataURL -> base64
    const base64 = dataUrl.split(',')[1] ?? '';
    const result = await Filesystem.writeFile({
      path: fileName,
      data: base64,
      directory: Directory.Documents,
      recursive: true,
    });
    return { path: result.uri };
  }
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return {};
}
