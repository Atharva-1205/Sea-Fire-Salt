import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import './StepsFlow.css';

export interface StepFlowItem {
  indexLabel?: string;
  tag?: string;
  title: string;
  text: string;
  to?: string;
  linkLabel?: string;
  image?: string;
  imageAlt?: string;
}

function PondStartIcon() {
  return (
    <svg
      className="sf-pond-svg"
      width="62"
      height="46"
      viewBox="0 0 64 48"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="pondWaterGrad" cx="46%" cy="44%" r="54%">
          <stop offset="0%" stopColor="#9ED2D8" />
          <stop offset="55%" stopColor="#4A8E9B" />
          <stop offset="100%" stopColor="#235461" />
        </radialGradient>
      </defs>
      <path
        d="M11 26 C 6 16, 17 7, 33 8 C 49 9, 59 17, 56 27 C 53 38, 41 42, 26 40 C 16 39, 13 33, 11 26 Z"
        fill="#DDD5C7"
        stroke="#B5AA98"
        strokeWidth="1.4"
      />
      <path
        d="M14 25 C 10 17, 20 10, 33 11 C 46 12, 55 18, 52 26 C 49 35, 39 38, 27 37 C 19 36, 16 31, 14 25 Z"
        fill="url(#pondWaterGrad)"
      />
      <ellipse
        className="sf-pond-ripple sf-pond-ripple--1"
        cx="33"
        cy="24"
        rx="11"
        ry="6.5"
        stroke="#E9F7F8"
        strokeWidth="1"
        opacity="0.7"
      />
      <ellipse
        className="sf-pond-ripple sf-pond-ripple--2"
        cx="33"
        cy="24"
        rx="5.5"
        ry="3.2"
        stroke="#FFFFFF"
        strokeWidth="1"
        opacity="0.85"
      />
      <path
        d="M19 20 C 17 16, 23 15, 25 18 C 26 21, 21 23, 19 20 Z"
        fill="#4D7C56"
        opacity="0.9"
      />
      <circle cx="48" cy="14" r="2.2" fill="#9A8F7E" />
      <circle cx="52" cy="17" r="1.5" fill="#B6AA99" />
    </svg>
  );
}

function PondFrontLip() {
  return (
    <svg
      className="sf-pond-front-svg"
      width="62"
      height="46"
      viewBox="0 0 64 48"
      fill="none"
      aria-hidden="true"
    >
      {/* Translucent front water surface lip so emerging fish appears inside water */}
      <path
        d="M14 26 C 21 29, 43 29, 52 26 C 49 35, 39 38, 27 37 C 19 36, 16 31, 14 26 Z"
        fill="rgba(74, 142, 155, 0.56)"
      />
      <path
        d="M21 27 C 28 29, 38 29, 45 27"
        stroke="#E9F7F8"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

function WaterPuddle({ isLit, isSplashing }: { isLit: boolean; isSplashing: boolean }) {
  return (
    <svg
      className={`sf-puddle-svg ${isLit ? 'is-lit' : ''} ${
        isSplashing ? 'is-splashing' : ''
      }`}
      width="38"
      height="22"
      viewBox="0 0 40 24"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="puddleGrad" cx="45%" cy="42%" r="55%">
          <stop offset="0%" stopColor="#A9DCE2" />
          <stop offset="65%" stopColor="#4F929E" />
          <stop offset="100%" stopColor="#2A5E6A" />
        </radialGradient>
      </defs>
      <path
        d="M5 13 C 3 7.5, 12 4, 21 4.5 C 31 5, 37 8.5, 35 14 C 33 19, 22 20, 14 19 C 8.5 18.2, 6 16, 5 13 Z"
        fill={isLit ? 'url(#puddleGrad)' : '#CFD8DA'}
        stroke={isLit ? '#295D69' : '#B5C0C2'}
        strokeWidth="1.2"
      />
      <path
        d="M12 9.5 C 16 7.5, 22 7.5, 26 9.2"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity={isLit ? 0.78 : 0.45}
      />
      <ellipse
        className="sf-puddle-ripple"
        cx="20"
        cy="12"
        rx="15"
        ry="7.5"
        stroke="#5FA5B2"
        strokeWidth="1.3"
      />
    </svg>
  );
}

function WaterPuddleFront({ isLit, isSplashing }: { isLit: boolean; isSplashing: boolean }) {
  return (
    <svg
      className={`sf-puddle-front-svg ${isLit ? 'is-lit' : ''} ${
        isSplashing ? 'is-splashing' : ''
      }`}
      width="38"
      height="22"
      viewBox="0 0 40 24"
      fill="none"
      aria-hidden="true"
    >
      {/* Front water meniscus over submerged fish */}
      <path
        d="M5 13 C 12 15.5, 28 15.5, 35 14 C 33 19, 22 20, 14 19 C 8.5 18.2, 6 16, 5 13 Z"
        fill={isLit ? 'rgba(65, 134, 146, 0.58)' : 'rgba(180, 195, 198, 0.45)'}
      />
      {/* Splash Droplets bursting upward when fish enters/exits */}
      <g className="sf-splash-drops">
        <circle cx="11" cy="5" r="1.4" fill="#9ED2D8" />
        <circle cx="20" cy="2.5" r="1.7" fill="#E9F7F8" />
        <circle cx="29" cy="5" r="1.4" fill="#7AC0CA" />
      </g>
    </svg>
  );
}

function ServingPlateEndIcon({ isLit }: { isLit: boolean }) {
  return (
    <svg
      className={`sf-endpoint-svg sf-endpoint-svg--plate ${isLit ? 'is-lit' : ''}`}
      width="46"
      height="46"
      viewBox="0 0 42 42"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="21"
        cy="21"
        r="18"
        fill="#FAF6EE"
        stroke={isLit ? '#501744' : '#B8B0A4'}
        strokeWidth="2.2"
      />
      <circle
        cx="21"
        cy="21"
        r="12.5"
        fill={isLit ? '#F3ECE2' : '#F5F4F0'}
        stroke={isLit ? '#A65D32' : '#D5CFC5'}
        strokeWidth="1.2"
      />
      <circle
        cx="21"
        cy="21"
        r="3.2"
        fill={isLit ? '#A65D32' : '#D5CFC5'}
        opacity={isLit ? 0.9 : 0.45}
      />
    </svg>
  );
}

function Fish3DIcon({ clipPath, underwaterOpacity }: { clipPath: string; underwaterOpacity: number }) {
  return (
    <svg
      className="sf-fish-svg"
      width="44"
      height="28"
      viewBox="0 0 64 40"
      fill="none"
      style={{
        clipPath,
        WebkitClipPath: clipPath,
        opacity: underwaterOpacity,
      }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fishBody3D" x1="10%" y1="12%" x2="88%" y2="88%">
          <stop offset="0%" stopColor="#F5C38E" />
          <stop offset="36%" stopColor="#B86B3D" />
          <stop offset="76%" stopColor="#501744" />
          <stop offset="100%" stopColor="#260A20" />
        </linearGradient>
        <radialGradient id="fishHighlight3D" cx="38%" cy="28%" r="48%">
          <stop offset="0%" stopColor="#FFF5E6" stopOpacity="0.88" />
          <stop offset="55%" stopColor="#FFB76B" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFB76B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fishFin3D" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFB76B" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#501744" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      <path
        className="sf-fish-tail"
        d="M15 20 L3 9 C6 15, 6 25, 3 31 Z"
        fill="url(#fishFin3D)"
      />
      <path d="M27 10 C31 3, 39 3, 42 11 Z" fill="url(#fishFin3D)" />
      <path d="M29 30 C32 36, 38 36, 40 29 Z" fill="url(#fishFin3D)" opacity="0.88" />
      <path
        d="M14 20 C19 9, 36 6, 52 13 C57 15.5, 61 18, 62 20 C61 22, 57 24.5, 52 27 C36 34, 19 31, 14 20 Z"
        fill="url(#fishBody3D)"
      />
      <path
        d="M16 19 C22 10, 38 8, 52 14 C55 15.5, 58 17.5, 59 19 C48 15, 29 14, 16 19 Z"
        fill="url(#fishHighlight3D)"
      />
      <path
        d="M35 22 C31 24, 29 27, 33 28 C37 28, 39 24, 35 22 Z"
        fill="#FFD4A3"
        opacity="0.72"
      />
      <circle cx="52.5" cy="18.2" r="2.3" fill="#FFF9EE" />
      <circle cx="53.1" cy="18.2" r="1.2" fill="#181214" />
      <circle cx="53.5" cy="17.7" r="0.45" fill="#FFFFFF" />
    </svg>
  );
}

const VERT_WAVE_FULL =
  'M 22 0 C 37 12.5, 7 25, 22 37.5 C 37 50, 7 62.5, 22 75 C 37 87.5, 7 100, 22 112.5 C 37 125, 7 137.5, 22 150 C 37 162.5, 7 175, 22 187.5 C 32 194, 22 198, 22 200';
const VERT_WAVE_FIRST =
  'M 22 100 C 37 112.5, 7 125, 22 137.5 C 37 150, 7 162.5, 22 175 C 37 187.5, 12 196, 22 200';
const VERT_WAVE_LAST =
  'M 22 0 C 37 12.5, 7 25, 22 37.5 C 37 50, 7 62.5, 22 75 C 37 87.5, 12 96, 22 100';

const HORIZ_WAVE_LTR =
  'M 0 18 C 12.5 5, 25 31, 37.5 18 C 50 5, 62.5 31, 75 18 C 87.5 5, 100 31, 112.5 18 C 125 5, 137.5 31, 150 18 C 162.5 5, 175 31, 187.5 18 C 194 12, 198 18, 200 18';
const HORIZ_WAVE_RTL =
  'M 200 18 C 187.5 5, 175 31, 162.5 18 C 150 5, 137.5 31, 125 18 C 112.5 5, 100 31, 87.5 18 C 75 5, 62.5 31, 50 18 C 37.5 5, 25 31, 12.5 18 C 6 12, 2 18, 0 18';

function getStepPuddles(isFirst: boolean, isLast: boolean, reversed: boolean) {
  if (isFirst) {
    return [
      { id: 'p1', left: 0, top: 75, threshold: 0.34, axis: 'vert' },
      { id: 'p2', left: 0, top: 100, threshold: 0.68, axis: 'vert' },
      { id: 'p3', left: 17, top: 100, threshold: 0.78, axis: 'horiz' },
      { id: 'p4', left: 34, top: 100, threshold: 0.89, axis: 'horiz' },
      { id: 'p5', left: 50, top: 100, threshold: 0.98, axis: 'horiz' },
    ];
  }
  if (isLast) {
    return [{ id: 'p1', left: 0, top: 25, threshold: 0.42, axis: 'vert' }];
  }
  return [
    { id: 'p1', left: reversed ? 50 : 0, top: 25, threshold: 0.16, axis: 'vert' },
    { id: 'p2', left: reversed ? 50 : 0, top: 50, threshold: 0.34, axis: 'vert' },
    { id: 'p3', left: reversed ? 50 : 0, top: 75, threshold: 0.52, axis: 'vert' },
    { id: 'p4', left: reversed ? 50 : 0, top: 100, threshold: 0.68, axis: 'vert' },
    { id: 'p5', left: reversed ? 33 : 17, top: 100, threshold: 0.78, axis: 'horiz' },
    { id: 'p6', left: reversed ? 16 : 34, top: 100, threshold: 0.89, axis: 'horiz' },
    { id: 'p7', left: reversed ? 0 : 50, top: 100, threshold: 0.98, axis: 'horiz' },
  ];
}

function computeSubmersion(segProgress: number) {
  // 0.00..0.17: Fish emerges nose-first from inside water
  if (segProgress < 0.17) {
    const exitPct = segProgress / 0.17;
    const hideTail = Math.round((1 - exitPct) * 62);
    return {
      clipPath: `inset(0% 0% 0% ${hideTail}%)`,
      opacity: 0.52 + exitPct * 0.48,
      depthScale: 0.78 + exitPct * 0.22,
      isSubmerged: true,
    };
  }
  // 0.83..1.00: Fish plunges nose-first into the next puddle
  if (segProgress > 0.83) {
    const divePct = (segProgress - 0.83) / 0.17;
    const hideHead = Math.round(divePct * 68);
    return {
      clipPath: `inset(0% ${hideHead}% 0% 0%)`,
      opacity: 1 - divePct * 0.52,
      depthScale: 1 - divePct * 0.24,
      isSubmerged: true,
    };
  }
  // 0.17..0.83: Full airborne leap outside the water
  return {
    clipPath: 'inset(0% 0% 0% 0%)',
    opacity: 1,
    depthScale: 1,
    isSubmerged: false,
  };
}

function computeFishMotion(
  isFirst: boolean,
  isLast: boolean,
  reversed: boolean,
  vertScale: number,
  horizScale: number,
  progress: number
) {
  // Resting inside the pond before scrolling begins
  if (isFirst && progress <= 0.03) {
    return {
      left: '0%',
      top: '50%',
      transform: 'translate(-50%, -50%) rotate(45deg) scale(0.76)',
      clipPath: 'inset(0% 0% 0% 42%)',
      opacity: 0.65,
      isAirborne: false,
    };
  }

  // Plated gracefully onto the serving plate at the end
  if (isLast && progress >= 0.93) {
    return {
      left: '0%',
      top: '50%',
      transform: 'translate(-50%, -50%) rotate(-12deg) scale(0.84)',
      clipPath: 'inset(0% 0% 0% 0%)',
      opacity: 1,
      isAirborne: false,
    };
  }

  // Horizontal bridge puddle-to-puddle jumps
  if (!isLast && horizScale > 0) {
    const hops = 3;
    const t = horizScale * hops;
    const segProgress = Math.min(1, t - Math.min(hops - 1, Math.floor(t)));
    const submersion = computeSubmersion(segProgress);

    // Airborne arc happens cleanly between exit (0.12) and dive (0.88)
    const airT = Math.max(0, Math.min(1, (segProgress - 0.1) / 0.8));
    const jumpArc = Math.sin(airT * Math.PI);
    const xPct = reversed ? 50 - horizScale * 50 : horizScale * 50;
    const dy = -jumpArc * 38;
    const pitch = (airT - 0.5) * 68;
    const scale = submersion.depthScale + jumpArc * 0.34;

    return {
      left: `${xPct.toFixed(2)}%`,
      top: '100%',
      transform: reversed
        ? `translate(-50%, -50%) translate3d(0px, ${dy.toFixed(1)}px, 0) scaleX(-1) rotate(${pitch.toFixed(1)}deg) scale(${scale.toFixed(3)})`
        : `translate(-50%, -50%) translate3d(0px, ${dy.toFixed(1)}px, 0) rotate(${pitch.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
      clipPath: submersion.clipPath,
      opacity: submersion.opacity,
      isAirborne: !submersion.isSubmerged,
    };
  }

  // Vertical rail puddle-to-puddle jumps
  const startY = isFirst ? 50 : 0;
  const endY = isLast ? 50 : 100;
  const hops = isFirst || isLast ? 2 : 4;
  const t = vertScale * hops;
  const segProgress = Math.min(1, t - Math.min(hops - 1, Math.floor(t)));
  const submersion = computeSubmersion(segProgress);

  const airT = Math.max(0, Math.min(1, (segProgress - 0.1) / 0.8));
  const jumpArc = Math.sin(airT * Math.PI);
  const yPct = startY + vertScale * (endY - startY);
  const arcDir = reversed ? -1 : 1;
  const dx = arcDir * jumpArc * 30;
  const pitch = 90 + arcDir * (airT - 0.5) * 58;
  const scale = submersion.depthScale + jumpArc * 0.34;

  return {
    left: reversed ? '50%' : '0%',
    top: `${yPct.toFixed(2)}%`,
    transform: `translate(-50%, -50%) translate3d(${dx.toFixed(1)}px, 0px, 0) rotate(${pitch.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
    clipPath: submersion.clipPath,
    opacity: submersion.opacity,
    isAirborne: !submersion.isSubmerged,
  };
}

export function StepsFlow({ steps = [] }: { steps?: StepFlowItem[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const [progresses, setProgresses] = useState<number[]>(() => steps.map(() => 0));

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) {
      setProgresses(steps.map(() => 1));
      return undefined;
    }

    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const vh = window.innerHeight || 800;
      const triggerY = vh * 0.62;

      const next = stepRefs.current.map((el) => {
        if (!el) return 0;
        const rect = el.getBoundingClientRect();
        const raw = (triggerY - rect.top) / Math.max(rect.height, 1);
        return Math.max(0, Math.min(1, raw));
      });

      setProgresses((prev) => {
        if (
          prev.length === next.length &&
          prev.every((val, i) => Math.abs(val - next[i]) < 0.004)
        ) {
          return prev;
        }
        return next;
      });
    };

    const onScrollOrResize = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [steps.length]);

  let activeFishStep = 0;
  for (let i = 0; i < progresses.length; i += 1) {
    if (progresses[i] > 0.02) activeFishStep = i;
  }

  return (
    <div ref={containerRef} className="steps-flow">
      {steps.map((step, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === steps.length - 1;
        const reversed = idx % 2 === 1;
        const progress = progresses[idx] ?? 0;
        const isActive = progress > 0.06;
        const vertScale = Math.min(1, progress / 0.72);
        const horizScale = Math.max(0, Math.min(1, (progress - 0.65) / 0.35));
        const hasFish = idx === activeFishStep;

        const puddles = getStepPuddles(isFirst, isLast, reversed);
        const fish = computeFishMotion(
          isFirst,
          isLast,
          reversed,
          vertScale,
          horizScale,
          progress
        );

        return (
          <article
            key={step.indexLabel || step.title}
            ref={(el) => {
              stepRefs.current[idx] = el;
            }}
            className={`sf-step ${reversed ? 'is-reversed' : ''} ${
              isFirst ? 'is-first' : ''
            } ${isLast ? 'is-last' : ''} ${isActive ? 'is-active' : ''}`}
            style={{
              '--sf-vert': vertScale,
              '--sf-horiz': horizScale,
            } as CSSProperties}
          >
            {/* Wavy Zig-Zag Rail, Pond, Water Puddles, Plate & Jumping 3D Fish */}
            <div className="sf-rail" aria-hidden="true">
              <svg
                className="sf-wave-vert"
                viewBox="0 0 44 200"
                preserveAspectRatio="none"
              >
                <path
                  className="sf-wave-track"
                  d={
                    isFirst
                      ? VERT_WAVE_FIRST
                      : isLast
                        ? VERT_WAVE_LAST
                        : VERT_WAVE_FULL
                  }
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  className="sf-wave-accent"
                  d={
                    isFirst
                      ? VERT_WAVE_FIRST
                      : isLast
                        ? VERT_WAVE_LAST
                        : VERT_WAVE_FULL
                  }
                  pathLength="1"
                  strokeDasharray="1"
                  strokeDashoffset={(1 - vertScale).toFixed(3)}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {!isLast && (
                <svg
                  className="sf-wave-horiz"
                  viewBox="0 0 200 36"
                  preserveAspectRatio="none"
                >
                  <path
                    className="sf-wave-track"
                    d={reversed ? HORIZ_WAVE_RTL : HORIZ_WAVE_LTR}
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    className="sf-wave-accent"
                    d={reversed ? HORIZ_WAVE_RTL : HORIZ_WAVE_LTR}
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={(1 - horizScale).toFixed(3)}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}

              {/* Back Water Layer of Puddles */}
              {puddles.map((puddle) => {
                const isLit = progress >= puddle.threshold;
                const isSplashing =
                  hasFish && Math.abs(progress - puddle.threshold) < 0.065;
                return (
                  <span
                    key={puddle.id}
                    className={`sf-puddle sf-puddle--${puddle.axis}`}
                    style={{
                      left: `${puddle.left}%`,
                      top: `${puddle.top}%`,
                    }}
                  >
                    <WaterPuddle isLit={isLit} isSplashing={isSplashing} />
                  </span>
                );
              })}

              {/* Back Layer of Pond & Serving Plate */}
              {isFirst && (
                <span className="sf-endpoint sf-endpoint--pond" title="Coastal Pond">
                  <PondStartIcon />
                </span>
              )}

              {isLast && (
                <span
                  className={`sf-endpoint sf-endpoint--end ${
                    progress >= 0.88 ? 'is-lit' : ''
                  }`}
                  title="Served on the Plate"
                >
                  <ServingPlateEndIcon isLit={progress >= 0.88} />
                </span>
              )}

              {/* 3D Fish jumping IN and OUT of the Water */}
              {hasFish && (
                <span
                  className={`sf-fish-marker ${
                    fish.isAirborne ? 'is-airborne' : 'is-in-water'
                  }`}
                  style={{
                    left: fish.left,
                    top: fish.top,
                    transform: fish.transform,
                  }}
                >
                  <Fish3DIcon
                    clipPath={fish.clipPath}
                    underwaterOpacity={fish.opacity}
                  />
                </span>
              )}

              {/* Front Translucent Water Lips & Splash Droplets layered ABOVE submerged fish */}
              {isFirst && (
                <span className="sf-endpoint sf-endpoint--pond-front">
                  <PondFrontLip />
                </span>
              )}

              {puddles.map((puddle) => {
                const isLit = progress >= puddle.threshold;
                const isSplashing =
                  hasFish && Math.abs(progress - puddle.threshold) < 0.065;
                return (
                  <span
                    key={`${puddle.id}-front`}
                    className={`sf-puddle sf-puddle--front sf-puddle--${puddle.axis}`}
                    style={{
                      left: `${puddle.left}%`,
                      top: `${puddle.top}%`,
                    }}
                  >
                    <WaterPuddleFront isLit={isLit} isSplashing={isSplashing} />
                  </span>
                );
              })}
            </div>

            {/* Text Column */}
            <div className="sf-copy">
              <div className="sf-num">
                {String(idx + 1).padStart(2, '0')}
                {step.tag ? <span className="sf-tag"> / {step.tag}</span> : null}
              </div>
              <h3 className="sf-title">{step.title}</h3>
              <p className="sf-text">{step.text}</p>
              {step.to && (
                <Link to={step.to} className="sf-link">
                  <span>{step.linkLabel}</span>
                  <ArrowRight size={15} strokeWidth={1.7} aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Media Column */}
            <div className="sf-media">
              <figure className="sf-figure">
                <img
                  src={step.image}
                  alt={step.imageAlt}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>
          </article>
        );
      })}
    </div>
  );
}
