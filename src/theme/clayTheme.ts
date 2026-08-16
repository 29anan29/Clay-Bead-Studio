/**
 * Clay 设计系统主题（原始原型）
 * 注入 CSS 变量到 :root，并在有 Roobert 字体时启用。
 */
export const clayTheme = {
  bg: '#fffdf9',
  surface: '#faf9f7',
  surfaceSunken: '#f3f0e9',
  border: '#e0d8c8',
  text: '#302b25',
  textMuted: '#978d7d',
  accent: '#e05b3f',
  accentHover: '#c24545',
  radius: '14px',
  radiusSm: '10px',
  radiusLg: '20px',
  // 黏土质感硬阴影：左下偏移、暖色 env
  clayShadow:
    '3px 3px 0 0 rgba(180, 150, 110, 0.26), 1px 1px 0 0 rgba(180, 150, 110, 0.22)',
  clayShadowSoft: '0 1px 3px rgba(150, 120, 80, 0.14)',
  clayShadowInset: 'inset 2px 2px 5px rgba(160, 130, 90, 0.16)',
};

export const clayThemeCssVars = `
:root {
  --clay-bg: ${clayTheme.bg};
  --clay-surface: ${clayTheme.surface};
  --clay-surface-sunken: ${clayTheme.surfaceSunken};
  --clay-border: ${clayTheme.border};
  --clay-text: ${clayTheme.text};
  --clay-text-muted: ${clayTheme.textMuted};
  --clay-accent: ${clayTheme.accent};
  --clay-accent-hover: ${clayTheme.accentHover};
  --clay-radius: ${clayTheme.radius};
  --clay-radius-sm: ${clayTheme.radiusSm};
  --clay-radius-lg: ${clayTheme.radiusLg};
  --clay-shadow: ${clayTheme.clayShadow};
  --clay-shadow-soft: ${clayTheme.clayShadowSoft};
  --clay-shadow-inset: ${clayTheme.clayShadowInset};
  --clay-font: 'Roobert', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', 'Helvetica Neue', Arial, sans-serif;
  --clay-font-display: 'Roobert', 'DM Sans', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif;
  --clay-font-mono: 'Space Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;
}
`;
