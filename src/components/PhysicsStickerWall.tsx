import { useEffect, useRef, useState } from 'react';
import './PhysicsStickerWall.css';

const STICKER_DEFS = [
  {
    id: 'veg-tag',
    variant: 'green',
    label: 'Vegetarian',
    initX: 14,
    initY: -70,
    initAngle: -0.18,
    vx: 0.55,
    vy: 1.5,
    va: 0.015,
  },
  {
    id: 'nonveg-tag',
    variant: 'red',
    label: 'Non-Vegetarian',
    initX: 82,
    initY: -180,
    initAngle: 0.14,
    vx: -0.4,
    vy: 1.2,
    va: -0.014,
  },
];

/**
 * Lightweight 2D rigid-body physics sticker wall.
 * Drops one square green (Veg) and one square red (Non-Veg) FSSAI icon
 * cleanly below the Explore Our Menu button in the bottom-left of the hero.
 */
export function PhysicsStickerWall() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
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
    if (!stage) return undefined;

    const bodies = STICKER_DEFS.map((def, i) => {
      const el = itemRefs.current[i];
      const w = el ? el.offsetWidth : 44;
      const h = el ? el.offsetHeight : 44;
      return {
        ...def,
        w,
        h,
        x: def.initX,
        y: def.initY,
        angle: def.initAngle,
        isDragging: false,
      };
    });

    const drag = {
      index: -1,
      offsetX: 0,
      offsetY: 0,
      lastX: 0,
      lastY: 0,
      vx: 0,
      vy: 0,
    };

    const gravity = 0.42;
    const restitution = 0.44;
    const airFriction = 0.99;
    const floorFriction = 0.88;
    const angularFriction = 0.93;

    let rafId: number | null = null;
    let sleepingFrames = 0;

    const applyTransforms = () => {
      bodies.forEach((b, i) => {
        const el = itemRefs.current[i];
        if (!el) return;
        el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(3)}rad)`;
      });
    };

    const step = () => {
      const stageW = stage.clientWidth || 220;
      const stageH = stage.clientHeight || 76;

      let totalEnergy = 0;

      bodies.forEach((b) => {
        if (b.isDragging) {
          totalEnergy += 10;
          return;
        }

        b.vy += gravity;
        b.vx *= airFriction;
        b.vy *= airFriction;
        b.va *= angularFriction;

        b.x += b.vx;
        b.y += b.vy;
        b.angle += b.va;

        if (b.angle > 0.35) {
          b.angle = 0.35;
          b.va *= -0.4;
        } else if (b.angle < -0.35) {
          b.angle = -0.35;
          b.va *= -0.4;
        }

        if (b.x < 0) {
          b.x = 0;
          b.vx = Math.abs(b.vx) * restitution;
          b.va += b.vy * 0.004;
        } else if (b.x + b.w > stageW) {
          b.x = Math.max(0, stageW - b.w);
          b.vx = -Math.abs(b.vx) * restitution;
          b.va -= b.vy * 0.004;
        }

        const floorY = stageH - b.h - 2;
        if (b.y > floorY) {
          b.y = floorY;
          if (Math.abs(b.vy) > 1.1) {
            b.vy = -b.vy * restitution;
            b.va += b.vx * 0.003;
          } else {
            b.vy = 0;
          }
          b.vx *= floorFriction;
          b.va -= b.angle * 0.02;
        }

        totalEnergy += Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.va);
      });

      const a = bodies[0];
      const b = bodies[1];
      if (a && b && !a.isDragging && !b.isDragging) {
        const ax = a.x + a.w / 2;
        const ay = a.y + a.h / 2;
        const bx = b.x + b.w / 2;
        const by = b.y + b.h / 2;
        const dx = bx - ax;
        const dy = by - ay;
        const overlapX = (a.w + b.w) / 2 - Math.abs(dx);
        const overlapY = (a.h + b.h) / 2 - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          if (overlapY < overlapX) {
            const sign = dy >= 0 ? 1 : -1;
            a.y -= (overlapY / 2) * sign;
            b.y += (overlapY / 2) * sign;
            const relVy = b.vy - a.vy;
            a.vy += relVy * 0.5;
            b.vy -= relVy * 0.5;
          } else {
            const sign = dx >= 0 ? 1 : -1;
            a.x -= (overlapX / 2) * sign;
            b.x += (overlapX / 2) * sign;
            const relVx = b.vx - a.vx;
            a.vx += relVx * 0.5;
            b.vx -= relVx * 0.5;
          }
          totalEnergy += 2;
        }
      }

      applyTransforms();

      if (totalEnergy < 0.08 && drag.index === -1) {
        sleepingFrames += 1;
      } else {
        sleepingFrames = 0;
      }

      if (sleepingFrames < 24) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    };

    const wake = () => {
      sleepingFrames = 0;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    const onPointerDown = (idx: number, e: PointerEvent) => {
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const body = bodies[idx];
      if (!body) return;
      body.isDragging = true;
      drag.index = idx;
      drag.offsetX = px - body.x;
      drag.offsetY = py - body.y;
      drag.lastX = px;
      drag.lastY = py;
      drag.vx = 0;
      drag.vy = 0;
      (e.currentTarget as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
      wake();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (drag.index === -1) return;
      const rect = stage.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const body = bodies[drag.index];
      if (!body) return;

      drag.vx = Math.max(-16, Math.min(16, px - drag.lastX));
      drag.vy = Math.max(-16, Math.min(16, py - drag.lastY));
      drag.lastX = px;
      drag.lastY = py;

      body.x = Math.max(0, Math.min(rect.width - body.w, px - drag.offsetX));
      body.y = Math.max(-20, Math.min(rect.height - body.h - 2, py - drag.offsetY));
      body.angle = Math.max(-0.3, Math.min(0.3, drag.vx * 0.02));
      wake();
    };

    const onPointerUp = () => {
      if (drag.index === -1) return;
      const body = bodies[drag.index];
      if (body) {
        body.isDragging = false;
        body.vx = drag.vx * 0.85;
        body.vy = drag.vy * 0.85;
        body.va = drag.vx * 0.008;
      }
      drag.index = -1;
      wake();
    };

    const cleanups = bodies.map((_, idx) => {
      const el = itemRefs.current[idx];
      if (!el) return () => {};
      const downHandler = (e: PointerEvent) => onPointerDown(idx, e);
      el.addEventListener('pointerdown', downHandler);
      return () => el.removeEventListener('pointerdown', downHandler);
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    rafId = window.requestAnimationFrame(step);

    return () => {
      cleanups.forEach((fn) => fn());
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={stageRef}
      className={`psw-stage ${reducedMotion ? 'is-static' : ''}`}
      aria-label="Interactive dietary icons"
    >
      {STICKER_DEFS.map((tag, idx) => (
        <div
          key={tag.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          className={`psw-sticker psw-sticker--${tag.variant}`}
          role="button"
          tabIndex={0}
          aria-label={tag.label}
          title={tag.label}
        >
          {tag.variant === 'green' ? (
            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
              <rect
                x="2"
                y="2"
                width="38"
                height="38"
                rx="3"
                fill="#FAF8F4"
                stroke="#0F8A3B"
                strokeWidth="3.2"
              />
              <circle cx="21" cy="21" r="10.5" fill="#0F8A3B" />
            </svg>
          ) : (
            <svg width="42" height="42" viewBox="0 0 42 42" fill="none" aria-hidden="true">
              <rect
                x="2"
                y="2"
                width="38"
                height="38"
                rx="3"
                fill="#FAF8F4"
                stroke="#B81D24"
                strokeWidth="3.2"
              />
              <path d="M21 10.5L32.5 30.5H9.5L21 10.5Z" fill="#B81D24" />
            </svg>
          )}
        </div>
      ))}
    </div>
  );
}
