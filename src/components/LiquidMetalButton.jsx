import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './LiquidMetalButton.css';

export function LiquidMetalButton({
  to,
  href,
  label = 'Explore Our Menu',
  className = '',
  newTab = false,
}) {
  const inner = (
    <>
      <span className="lmb-metal" aria-hidden="true" />
      <span className="lmb-surface">
        <span className="lmb-label">{label}</span>
        <ArrowRight size={15} strokeWidth={1.75} className="lmb-arrow" aria-hidden="true" />
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={`lmb-root ${className}`}>
        {inner}
      </Link>
    );
  }

  return (
    <a
      href={href}
      className={`lmb-root ${className}`}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
    >
      {inner}
    </a>
  );
}
