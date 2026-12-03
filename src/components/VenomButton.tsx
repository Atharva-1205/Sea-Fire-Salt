import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './VenomButton.css';

const TENDRIL_ANGLES = [-0.55, -0.18, 0.18, 0.55, 2.75, -2.75];

/**
 * Efficient liquid-goo Venom button with cursor-reaching tendrils.
 * Runs its rAF loop only while the pointer is nearby and sleeps at rest.
 */
interface VenomButtonProps {
  to?: string;
  href?: string;
  label?: string;
  className?: string;
  newTab?: boolean;
}

export function VenomButton({
  to,
  href,
  label = 'Explore Our Menu',
  className = '',
  newTab = false,
}: VenomButtonProps) {
  const filterId = useId().replace(/:/g, '');
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const blobRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;

    const stage = stageRef.current;
    const pill = pillRef.current;
    if (!stage || !pill) return undefined;

    const pointerFine = window.matchMedia('(pointer: fine)').matches;
    if (!pointerFine) return undefined;

    let rafId: number | null = null;
    let pointerActive = false;
    let pointerX = 0;
    let pointerY = 0;

    // Spring state for pill pull + tendril blobs
    const pillState = { x: 0, y: 0, vx: 0, vy: 0 };
    const blobs = TENDRIL_ANGLES.map((angle, i) => ({
      angle,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      scale: 0,
      phase: i * 1.15,
    }));

    const step = (now: number) => {
      const rect = pill.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = pointerX - cx;
      const dy = pointerY - cy;
      const dist = Math.hypot(dx, dy);
      const awareness = 175;
      const influence = pointerActive && dist < awareness ? 1 - dist / awareness : 0;

      // Magnetic pill pull (subtle, clamped to 8px)
      const targetPx = influence > 0 ? Math.max(-8, Math.min(8, dx * 0.08 * influence)) : 0;
      const targetPy = influence > 0 ? Math.max(-6, Math.min(6, dy * 0.08 * influence)) : 0;

      pillState.vx = (pillState.vx + (targetPx - pillState.x) * 0.16) * 0.72;
      pillState.vy = (pillState.vy + (targetPy - pillState.y) * 0.16) * 0.72;
      pillState.x += pillState.vx;
      pillState.y += pillState.vy;
      pill.style.transform = `translate3d(${pillState.x.toFixed(2)}px, ${pillState.y.toFixed(2)}px, 0)`;

      const t = now * 0.004;
      let maxEnergy = Math.abs(pillState.x) + Math.abs(pillState.y) + Math.abs(pillState.vx) + Math.abs(pillState.vy);

      const dirAngle = Math.atan2(dy, dx);

      blobs.forEach((b, idx) => {
        const el = blobRefs.current[idx];
        if (!el) return;

        // Tendrils facing the cursor reach further out
        const angleDiff = Math.cos(dirAngle - b.angle);
        const reachFactor = influence * Math.max(0, angleDiff * 0.85 + 0.25);

        const baseRadiusX = rect.width * 0.42;
        const baseRadiusY = rect.height * 0.36;

        const slither = Math.sin(t + b.phase) * 5 * influence;
        const reachDist = reachFactor * Math.min(58, Math.max(20, dist * 0.48));

        const targetX = Math.cos(b.angle) * baseRadiusX + Math.cos(dirAngle) * reachDist + slither;
        const targetY = Math.sin(b.angle) * baseRadiusY + Math.sin(dirAngle) * reachDist + Math.cos(t + b.phase) * 3 * influence;
        const targetScale = influence > 0.02 ? 0.45 + reachFactor * 0.85 : 0;

        b.vx = (b.vx + (targetX - b.x) * 0.18) * 0.7;
        b.vy = (b.vy + (targetY - b.y) * 0.18) * 0.7;
        b.x += b.vx;
        b.y += b.vy;
        b.scale += (targetScale - b.scale) * 0.18;

        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) scale(${b.scale.toFixed(3)})`;
        maxEnergy += Math.abs(b.vx) + Math.abs(b.vy) + b.scale;
      });

      if (pointerActive || maxEnergy > 0.08) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
        pill.style.transform = '';
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      pointerActive = true;
      startLoop();
    };

    const onPointerLeave = () => {
      pointerActive = false;
      startLoop();
    };

    stage.addEventListener('pointermove', onPointerMove, { passive: true });
    stage.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  const innerContent = (
    <>
      <span className="venom-btn__label">{label}</span>
      <ArrowRight size={15} strokeWidth={1.8} className="venom-btn__arrow" aria-hidden="true" />
    </>
  );

  return (
    <div ref={stageRef} className={`venom-stage ${className}`}>
      {!reducedMotion && (
        <svg className="venom-svg-defs" width="0" height="0" aria-hidden="true">
          <defs>
            <filter id={`venom-goo-${filterId}`}>
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>
          </defs>
        </svg>
      )}

      {/* Liquid Goo Layer */}
      <div
        className="venom-goo-layer"
        style={!reducedMotion ? { filter: `url(#venom-goo-${filterId})` } : undefined}
        aria-hidden="true"
      >
        <div ref={pillRef} className="venom-goo-core" />
        {!reducedMotion &&
          TENDRIL_ANGLES.map((_, idx) => (
            <span
              key={idx}
              ref={(el) => {
                blobRefs.current[idx] = el;
              }}
              className="venom-tendril"
            />
          ))}
      </div>

      {/* Interactive Accessible Hit Target */}
      {to ? (
        <Link to={to} className="venom-hit">
          {innerContent}
        </Link>
      ) : (
        <a
          href={href}
          className="venom-hit"
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noopener noreferrer' : undefined}
        >
          {innerContent}
        </a>
      )}
    </div>
  );
}
