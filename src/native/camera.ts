import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';

export interface ImportedImage {
  /** 每行每列的颜色 HEX，或 null（透明） */
  pixels: (string | null)[][];
}

/**
 * 从相册选择图片并像素化到目标网格尺寸。
 * Web 端降级为 file input。
 */
export async function pickImageFromGallery(
  targetW: number,
  targetH: number,
): Promise<ImportedImage | null> {
  if (!Capacitor.isNativePlatform() && !navigator.mediaDevices) {
    return pickImageFromWeb(targetW, targetH);
  }
  try {
    const photo = await Camera.getPhoto({
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Photos,
      quality: 80,
    });
    if (!photo.dataUrl) return null;
    return decodeDataUrl(photo.dataUrl, targetW, targetH);
  } catch {
    return null;
  }
}

function pickImageFromWeb(w: number, h: number): Promise<ImportedImage | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      const reader = new FileReader();
      reader.onload = () => decodeDataUrl(reader.result as string, w, h).then(resolve);
      reader.readAsDataURL(file);
    };
    input.click();
  });
}

function decodeDataUrl(
  dataUrl: string,
  w: number,
  h: number,
): Promise<ImportedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return reject(new Error('no ctx'));
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const pixels: (string | null)[][] = [];
      for (let r = 0; r < h; r++) {
        const rowArr: (string | null)[] = [];
        for (let col = 0; col < w; col++) {
          const i = (r * w + col) * 4;
          if (data[i + 3] < 20) {
            rowArr.push(null);
            continue;
          }
          const hex =
            '#' +
            [data[i], data[i + 1], data[i + 2]]
              .map((v) => v.toString(16).padStart(2, '0'))
              .join('');
          rowArr.push(hex);
        }
        pixels.push(rowArr);
      }
      resolve({ pixels });
    };
    img.onerror = () => reject(new Error('decode failed'));
    img.src = dataUrl;
  });
}
