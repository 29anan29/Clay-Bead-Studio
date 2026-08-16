import { Capacitor } from '@capacitor/core';

/** 获取当前运行平台 */
export function getPlatform(): 'web' | 'android' | 'ios' {
  return Capacitor.getPlatform() as 'web' | 'android' | 'ios';
}

/** 是否为原生平台 */
export function isNative(): boolean {
  return Capacitor.isNativePlatform();
}
