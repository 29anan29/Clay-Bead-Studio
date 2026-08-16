import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ToolButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
}

/** 原始 Clay 风格方形工具按钮（42px，带 100ms 旋转反馈） */
export default function ToolButton({
  icon,
  label,
  className = '',
  ...rest
}: ToolButtonProps) {
  return (
    <button type="button" className={`tool-btn ${className}`} aria-label={label} {...rest}>
      <span className="tool-btn__icon">{icon}</span>
    </button>
  );
}
