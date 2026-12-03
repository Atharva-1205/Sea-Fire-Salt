import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import brandLogoImg from '../assets/photos/Sea.Fire.Salt Logo with Yellow Tagline.png';
import './MotionOverlayMenu.css';

export interface OverlayNavLink {
  label: string;
  to: string;
}

export interface OverlaySecondaryLink {
  label: string;
  href: string;
  newTab?: boolean;
}

interface MotionOverlayMenuProps {
  links?: OverlayNavLink[];
  secondary?: OverlaySecondaryLink[];
  note?: string;
  menuLabel?: string;
  closeLabel?: string;
  showNumbers?: boolean;
  isLightSurface?: boolean;
}

function padIndex(n: number): string {
  return String(n).padStart(2, '0');
}

export function MotionOverlayMenu({
  links = [],
  secondary = [],
  note = '',
  menuLabel = 'Menu',
  closeLabel = 'Close',
  showNumbers = true,
  isLightSurface = true,
}: MotionOverlayMenuProps) {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [origin, setOrigin] = useState({ x: '50%', y: '36px' });
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const { pathname } = useLocation();

  // Close overlay automatically on route change
  useEffect(() => {
    setOpen(false);
    setHoveredIdx(null);
  }, [pathname]);

  const updateOriginFromButton = useCallback(() => {
    const btn = buttonRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    setOrigin({
      x: `${Math.round(rect.left + rect.width / 2)}px`,
      y: `${Math.round(rect.top + rect.height / 2)}px`,
    });
  }, []);

  const toggleMenu = () => {
    if (!open) {
      updateOriginFromButton();
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const triggerClass = `smo-trigger ${open ? 'is-open' : ''} ${
    isLightSurface && !open ? 'is-dark-ink' : 'is-light-ink'
  }`;

  const overlayContent = (
    <div
      id="motion-overlay-menu"
      className={`smo-overlay ${open ? 'is-open' : ''}`}
      style={{
        '--smo-origin-x': origin.x,
        '--smo-origin-y': origin.y,
      } as CSSProperties}
      aria-hidden={!open}
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
    >
      <div className="smo-overlay__inner container">
        <div className="smo-overlay__top">
          <Link
            to="/"
            className="smo-overlay__brand"
            onClick={() => setOpen(false)}
            aria-label="SEA.FIRE.SALT. Home"
          >
            <img
              src={brandLogoImg}
              alt="SEA.FIRE.SALT. – Live Kitchen & Bar"
              width={2172}
              height={724}
              className="smo-overlay__logo"
            />
          </Link>

          <button
            type="button"
            className="smo-trigger is-open is-light-ink"
            onClick={() => {
              setOpen(false);
              buttonRef.current?.focus();
            }}
            aria-label={closeLabel}
          >
            <span className="smo-icon" aria-hidden="true">
              <span className="smo-line smo-line--top" />
              <span className="smo-line smo-line--bottom" />
            </span>
            <span className="smo-label">{closeLabel}</span>
          </button>
        </div>

        <nav className="smo-nav" aria-label="Overlay Navigation">
          <ul
            className={`smo-list ${hoveredIdx !== null ? 'has-hover' : ''}`}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {links.map((item, idx) => {
              const isActive =
                item.to === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.to);
              const isDimmed = hoveredIdx !== null && hoveredIdx !== idx;

              return (
                <li
                  key={item.to}
                  className={`smo-item ${isDimmed ? 'is-dimmed' : ''}`}
                  style={{ '--smo-delay': `${140 + idx * 70}ms` } as CSSProperties}
                  onMouseEnter={() => setHoveredIdx(idx)}
                >
                  <Link
                    to={item.to}
                    className={`smo-link ${isActive ? 'is-active' : ''}`}
                    onClick={() => setOpen(false)}
                  >
                    {showNumbers && (
                      <span className="smo-num">{padIndex(idx + 1)}</span>
                    )}
                    <span className="smo-text">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="smo-footer">
          {note && <p className="smo-note">{note}</p>}

          {secondary.length > 0 && (
            <ul className="smo-secondary">
              {secondary.map((sec) => (
                <li key={sec.label}>
                  <a
                    href={sec.href}
                    target={sec.newTab ? '_blank' : undefined}
                    rel={sec.newTab ? 'noopener noreferrer' : undefined}
                    className="smo-sec"
                  >
                    <span>{sec.label}</span>
                    <span className="smo-ul" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={triggerClass}
        onClick={toggleMenu}
        aria-expanded={open}
        aria-controls="motion-overlay-menu"
        aria-label={open ? closeLabel : menuLabel}
      >
        <span className="smo-icon" aria-hidden="true">
          <span className="smo-line smo-line--top" />
          <span className="smo-line smo-line--bottom" />
        </span>
        <span className="smo-label">{open ? closeLabel : menuLabel}</span>
      </button>

      {typeof document !== 'undefined' &&
        createPortal(overlayContent, document.body)}
    </>
  );
}
