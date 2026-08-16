import { useState } from 'react';
import { PALETTE } from '../constants/config';
import { HEX_RE, normalizeHex } from '../utils/hex';
import type { PaletteColor } from '../types';

interface PalettePanelProps {
  selectedIdx: number;
  onSelect: (idx: number) => void;
  customColors: string[];
  onAddCustom: (hex: string) => void;
  t: (k: any, v?: any) => string;
}

/** 调色板：24 色命名色板 + 自定义 HEX 输入 */
export default function PalettePanel({
  selectedIdx,
  onSelect,
  customColors,
  onAddCustom,
  t,
}: PalettePanelProps) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState(false);

  const commit = (): void => {
    const hex = normalizeHex(draft);
    if (!HEX_RE.test(hex)) {
      setError(true);
      return;
    }
    setError(false);
    onAddCustom(hex);
    setDraft('');
  };

  const allColors: PaletteColor[] = [
    ...PALETTE,
    ...customColors.map((hex) => ({ name: hex, hex })),
  ];

  return (
    <div className="palette">
      <div className="palette__title-row">
        <h2 className="palette__title">{t('paletteTitle')}</h2>
      </div>

      <div className="palette__grid">
        {allColors.map((c, i) => (
          <button
            key={`${c.hex}-${i}`}
            className={`swatch ${i === selectedIdx ? 'swatch--active' : ''}`}
            style={{ background: c.hex }}
            onClick={() => onSelect(i)}
            title={c.name}
            aria-label={c.name}
          >
            <span
              className="swatch__check"
              style={{ color: normalizeHex(c.hex) === c.hex && isLight(c.hex) ? '#302b25' : '#fff' }}
            >
              ✓
            </span>
          </button>
        ))}
      </div>

      <div className="palette__add">
        <input
          className={`palette__input ${error ? 'palette__input--error' : ''}`}
          value={draft}
          placeholder="#a8b87a"
          aria-label={t('paletteCustomAria')}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(false);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
          }}
        />
        <button className="palette__add-btn" onClick={commit} aria-label={t('paletteAdd')}>
          {t('paletteAdd')}
        </button>
      </div>
      {error && <p className="palette__error">{t('paletteInvalid')}</p>}
    </div>
  );
}

/** 判断颜色是否偏浅（用于选择对勾颜色） */
function isLight(hex: string): boolean {
  const s = hex.replace('#', '');
  const r = parseInt(s.slice(0, 2), 16);
  const g = parseInt(s.slice(2, 4), 16);
  const b = parseInt(s.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 >= 150;
}
