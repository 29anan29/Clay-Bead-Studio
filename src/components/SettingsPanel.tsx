import { MIN_GRID, MAX_GRID } from '../constants/config';
import type { SizeConstraints } from '../types';

interface SettingsPanelProps {
  gridW: number;
  gridH: number;
  onResize: (w: number, h: number) => void;
  onClear: () => void;
  onReset: () => void;
  t: (k: any, v?: any) => string;
}

/** 画布设置：宽/高调整 + 清空 + 重置 */
export default function SettingsPanel({
  gridW,
  gridH,
  onResize,
  onClear,
  onReset,
  t,
}: SettingsPanelProps) {
  const clamp = (v: number): number => Math.max(MIN_GRID, Math.min(MAX_GRID, v));
  const size: SizeConstraints = { min: MIN_GRID, max: MAX_GRID };

  return (
    <div className="settings">
      <h2 className="settings__title">{t('settingsTitle')}</h2>

      <div className="settings__row">
        <label className="settings__label">{t('settingsWidth')}</label>
        <div className="stepper">
          <button
            className="stepper__btn"
            onClick={() => onResize(clamp(gridW - 1), gridH)}
            aria-label="−"
          >
            −
          </button>
          <span className="stepper__val">{gridW}</span>
          <button
            className="stepper__btn"
            onClick={() => onResize(clamp(gridW + 1), gridH)}
            aria-label="+"
          >
            +
          </button>
        </div>
      </div>

      <div className="settings__row">
        <label className="settings__label">{t('settingsHeight')}</label>
        <div className="stepper">
          <button
            className="stepper__btn"
            onClick={() => onResize(gridW, clamp(gridH - 1))}
            aria-label="−"
          >
            −
          </button>
          <span className="stepper__val">{gridH}</span>
          <button
            className="stepper__btn"
            onClick={() => onResize(gridW, clamp(gridH + 1))}
            aria-label="+"
          >
            +
          </button>
        </div>
      </div>

      <p className="settings__hint">
        {t('settingsSizeHint', { min: size.min, max: size.max })}
      </p>

      <div className="settings__actions">
        <button className="btn btn--ghost" onClick={onClear}>
          {t('settingsClear')}
        </button>
        <button className="btn btn--ghost" onClick={onReset}>
          {t('settingsReset')}
        </button>
      </div>
    </div>
  );
}
