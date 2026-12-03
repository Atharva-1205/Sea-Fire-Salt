import { ArrowUpRight } from 'lucide-react';
import './MetalRimButton.css';

interface MetalRimButtonProps {
  href?: string;
  label?: string;
  variant?: 'light' | 'dark' | string;
  className?: string;
  newTab?: boolean;
}

export function MetalRimButton({
  href,
  label = 'Reserve a Table',
  variant = 'light',
  className = '',
  newTab = true,
}: MetalRimButtonProps) {
  return (
    <a
      href={href}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
      className={`mrb-root mrb-root--${variant} ${className}`}
    >
      <span className="mrb-rim" aria-hidden="true" />
      <span className="mrb-surface">
        <span className="mrb-label">{label}</span>
        <ArrowUpRight size={14} strokeWidth={1.8} className="mrb-icon" aria-hidden="true" />
      </span>
    </a>
  );
}
