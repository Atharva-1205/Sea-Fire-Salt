import { type CSSProperties, useEffect, useId, useMemo, useRef, useState } from 'react';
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

type BezierSeg = readonly [
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
];

interface StepGeometry {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface WaterPointSpec {
  id: string;
  stepIdx: number;
  axis: 'vert' | 'horiz';
  localSubU: number;
  globalS: number;
  side: -1 | 1;
  svgX: number;
  svgY: number;
  tiltDeg: number;
  isOrigin?: boolean;
}

interface RippleSpotState {
  id: string;
  x: number;
  y: number;
  progress: number;
  kind: 'emerge' | 'enter';
  tiltDeg: number;
}

interface FishPose {
  x: number;
  y: number;
  transform: string;
  clipPath: string;
  opacity: number;
  isAirborne: boolean;
  isDeepSubmerged: boolean;
  tailDeg: number;
  bodySkewDeg: number;
}

/* Smooth meandering S-curve segments whose crests sit at alternating Left/Right points,
   with vertical/horizontal end tangents so corners join smoothly without sharp barbs */
const VERT_FIRST_BEZ: readonly BezierSeg[] = [
  [22, 100, 22, 108, 6, 115, 10, 125],
  [10, 125, 13, 135, 34, 160, 34, 175],
  [34, 175, 34, 187, 22, 192, 22, 200],
];

const VERT_FULL_BEZ: readonly BezierSeg[] = [
  [22, 0, 22, 12, 6, 20, 10, 33.3],
  [10, 33.3, 14, 48, 34, 82, 34, 100],
  [34, 100, 34, 118, 10, 152, 10, 166.7],
  [10, 166.7, 10, 180, 22, 188, 22, 200],
];

const VERT_LAST_BEZ: readonly BezierSeg[] = [
  [22, 0, 22, 10, 36, 18, 34, 29],
  [34, 29, 32, 42, 11, 64, 11, 78],
  [11, 78, 11, 89, 22, 94, 22, 100],
];

const HORIZ_LTR_BEZ: readonly BezierSeg[] = [
  [0, 18, 14, 18, 28, 6, 50, 6],
  [50, 6, 76, 6, 124, 30, 150, 30],
  [150, 30, 172, 30, 186, 18, 200, 18],
];

const HORIZ_RTL_BEZ: readonly BezierSeg[] = [
  [200, 18, 186, 18, 172, 6, 150, 6],
  [150, 6, 124, 6, 76, 30, 50, 30],
  [50, 30, 28, 30, 14, 18, 0, 18],
];

function buildPathD(segs: readonly BezierSeg[]): string {
  const [x0, y0] = segs[0];
  return (
    `M ${x0} ${y0} ` +
    segs.map((s) => `C ${s[2]} ${s[3]}, ${s[4]} ${s[5]}, ${s[6]} ${s[7]}`).join(' ')
  );
}

const VERT_WAVE_FIRST = buildPathD(VERT_FIRST_BEZ);
const VERT_WAVE_FULL = buildPathD(VERT_FULL_BEZ);
const VERT_WAVE_LAST = buildPathD(VERT_LAST_BEZ);
const HORIZ_WAVE_LTR = buildPathD(HORIZ_LTR_BEZ);
const HORIZ_WAVE_RTL = buildPathD(HORIZ_RTL_BEZ);

function evalBezierChain(
  segs: readonly BezierSeg[],
  uRaw: number
): { x: number; y: number; dx: number; dy: number } {
  const u = Math.max(0, Math.min(1, uRaw));
  const scaled = u * segs.length;
  const idx = Math.min(segs.length - 1, Math.floor(scaled));
  const t = scaled - idx;
  const [x0, y0, x1, y1, x2, y2, x3, y3] = segs[idx];

  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;

  const x = mt2 * mt * x0 + 3 * mt2 * t * x1 + 3 * mt * t2 * x2 + t2 * t * x3;
  const y = mt2 * mt * y0 + 3 * mt2 * t * y1 + 3 * mt * t2 * y2 + t2 * t * y3;

  const dx =
    3 * mt2 * (x1 - x0) + 6 * mt * t * (x2 - x1) + 3 * t2 * (x3 - x2);
  const dy =
    3 * mt2 * (y1 - y0) + 6 * mt * t * (y2 - y1) + 3 * t2 * (y3 - y2);

  return { x, y, dx, dy };
}

function OriginWaterSurface({ rippleP }: { rippleP: number }) {
  const gradId = useId().replace(/:/g, '');
  const activeRing1 = rippleP > 0 && rippleP < 1 ? rippleP : 0;
  const activeRing2 = rippleP > 0.14 && rippleP < 1 ? (rippleP - 0.14) / 0.86 : 0;

  return (
    <svg
      className="sf-origin-ripple-svg"
      width="74"
      height="48"
      viewBox="0 0 74 48"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`sfOriginTint-${gradId}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#468A8B" stopOpacity="0.16" />
          <stop offset="68%" stopColor="#5C9B96" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#5C9B96" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="37" cy="24" rx="28" ry="16" fill={`url(#sfOriginTint-${gradId})`} />

      {/* Organic resting thin sea-green & teal surface rings */}
      <path
        d="M15 24 C15 17.5, 25 13, 38 13.5 C50 14, 59 18.2, 58.5 24.4 C58 30.8, 48.5 34.5, 36.2 34 C24.5 33.5, 15 29.8, 15 24 Z"
        stroke="#357279"
        strokeOpacity="0.46"
        strokeWidth="1.1"
      />
      <path
        d="M22.5 23.6 C23 19.4, 29.5 16.8, 37.5 17.2 C45.5 17.6, 51.5 20.4, 51 24.4 C50.5 28.4, 44 30.8, 36.4 30.4 C28.8 30, 22 27.6, 22.5 23.6 Z"
        stroke="#57958E"
        strokeOpacity="0.42"
        strokeWidth="1.0"
      />
      <path
        d="M27 20.6 C32 18.8, 40.5 18.8, 46 20.5"
        stroke="#FFFFFF"
        strokeOpacity="0.72"
        strokeWidth="1.0"
        strokeLinecap="round"
      />

      {activeRing1 > 0 && (
        <path
          d="M19 24 C19.5 18.5, 28 15, 37.5 15.2 C47.5 15.5, 55 19, 54.5 24.2 C54 29.4, 46.5 32.8, 36.8 32.6 C27.2 32.3, 18.5 29.2, 19 24 Z"
          stroke="#2A6771"
          strokeWidth="1.35"
          strokeOpacity={Number(((1 - activeRing1) * 0.78).toFixed(3))}
          style={{
            transformOrigin: '37px 24px',
            transform: `scale(${(0.55 + activeRing1 * 0.95).toFixed(3)})`,
          }}
        />
      )}

      {activeRing2 > 0 && (
        <path
          d="M21 24 C21.2 19.2, 28.5 16.2, 37.2 16.5 C46 16.8, 53 20, 52.6 24.2 C52.2 28.6, 45.2 31.6, 36.6 31.4 C28 31.1, 20.8 28.4, 21 24 Z"
          stroke="#5F9E98"
          strokeWidth="1.15"
          strokeOpacity={Number(((1 - activeRing2) * 0.65).toFixed(3))}
          style={{
            transformOrigin: '37px 24px',
            transform: `scale(${(0.45 + activeRing2 * 1.1).toFixed(3)})`,
          }}
        />
      )}
    </svg>
  );
}

function WaterSurfaceRipple({
  tiltDeg,
  emergeP,
  isLit,
}: {
  tiltDeg: number;
  emergeP: number;
  isLit: boolean;
}) {
  const gradId = useId().replace(/:/g, '');
  const ring1 = emergeP > 0 && emergeP < 1 ? emergeP : 0;
  const ring2 = emergeP > 0.18 && emergeP < 1 ? (emergeP - 0.18) / 0.82 : 0;
  const ring3 = emergeP > 0.34 && emergeP < 1 ? (emergeP - 0.34) / 0.66 : 0;

  // Subtle organic displacement distortion when water breaks
  const wobbleX = emergeP > 0 && emergeP < 1 ? 1 + Math.sin(emergeP * Math.PI * 3) * 0.055 : 1;
  const wobbleY = emergeP > 0 && emergeP < 1 ? 1 - Math.sin(emergeP * Math.PI * 3) * 0.04 : 1;

  return (
    <svg
      className={`sf-water-surface-svg ${isLit ? 'is-lit' : ''}`}
      width="56"
      height="34"
      viewBox="0 0 56 34"
      fill="none"
      style={{
        transform: `rotate(${tiltDeg.toFixed(1)}deg) scale(${wobbleX.toFixed(3)}, ${wobbleY.toFixed(3)})`,
      }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`sfSurfGlow-${gradId}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#4D8D8B" stopOpacity={isLit ? '0.11' : '0.06'} />
          <stop offset="70%" stopColor="#65A39D" stopOpacity="0.03" />
          <stop offset="100%" stopColor="#65A39D" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="28" cy="17" rx="22" ry="11.5" fill={`url(#sfSurfGlow-${gradId})`} />

      {/* Organic thin resting ripple rings - no solid fills or hard edges */}
      <path
        d="M11 17.2 C11.4 12.2, 19.2 9.2, 28.6 9.6 C38 10, 45.2 13.1, 44.8 17.4 C44.4 21.8, 37 24.6, 27.6 24.3 C18.4 24, 10.6 21.6, 11 17.2 Z"
        stroke="#357279"
        strokeOpacity={isLit ? 0.5 : 0.34}
        strokeWidth="1.05"
      />
      <path
        d="M16.8 17 C17.1 13.7, 22.3 11.7, 28.4 12 C34.6 12.3, 39.4 14.3, 39.1 17.1 C38.8 19.9, 33.9 21.9, 27.8 21.6 C21.8 21.3, 16.5 19.8, 16.8 17 Z"
        stroke="#57958E"
        strokeOpacity={isLit ? 0.46 : 0.28}
        strokeWidth="0.95"
      />
      <path
        d="M20.5 14.5 C24.4 13.2, 31.2 13.2, 35.4 14.6"
        stroke="#FFFFFF"
        strokeOpacity={isLit ? 0.7 : 0.42}
        strokeWidth="0.95"
        strokeLinecap="round"
      />

      {ring1 > 0 && (
        <path
          d="M14 17.2 C14.5 12.8, 21 10.2, 28.5 10.5 C36.2 10.8, 42.4 13.4, 42 17.2 C41.6 21, 35.4 23.6, 27.8 23.4 C20.2 23.1, 13.5 20.8, 14 17.2 Z"
          stroke="#2A6771"
          strokeWidth="1.35"
          strokeOpacity={Number(((1 - ring1) * 0.85).toFixed(3))}
          style={{
            transformOrigin: '28px 17px',
            transform: `scale(${(0.45 + ring1 * 1.15).toFixed(3)})`,
          }}
        />
      )}

      {ring2 > 0 && (
        <path
          d="M15.5 17 C15.8 13.4, 21.6 11.1, 28.3 11.4 C35.1 11.7, 40.6 14, 40.3 17.1 C40 20.3, 34.4 22.6, 27.7 22.4 C21.1 22.1, 15.2 20, 15.5 17 Z"
          stroke="#599892"
          strokeWidth="1.15"
          strokeOpacity={Number(((1 - ring2) * 0.7).toFixed(3))}
          style={{
            transformOrigin: '28px 17px',
            transform: `scale(${(0.38 + ring2 * 1.28).toFixed(3)})`,
          }}
        />
      )}

      {ring3 > 0 && (
        <path
          d="M17.5 17 C17.8 14.1, 22.6 12.2, 28.1 12.5 C33.8 12.7, 38.4 14.6, 38.1 17.1 C37.8 19.6, 33.2 21.5, 27.7 21.3 C22.2 21.1, 17.2 19.5, 17.5 17 Z"
          stroke="#FFFFFF"
          strokeWidth="1.05"
          strokeOpacity={Number(((1 - ring3) * 0.72).toFixed(3))}
          style={{
            transformOrigin: '28px 17px',
            transform: `scale(${(0.32 + ring3 * 1.38).toFixed(3)})`,
          }}
        />
      )}
    </svg>
  );
}

function ActiveSplashRipple({ spot }: { spot: RippleSpotState }) {
  const t = spot.progress;
  if (t <= 0 || t >= 1) return null;

  const r1 = t;
  const r2 = Math.max(0, (t - 0.16) / 0.84);
  const r3 = Math.max(0, (t - 0.32) / 0.68);
  const distortX = 1 + Math.sin(t * Math.PI * 3.5) * 0.07;
  const distortY = 1 - Math.sin(t * Math.PI * 3.5) * 0.05;

  // Delicate droplet spray peaks around t = 0.32 and fades softly
  const dropLift = spot.kind === 'emerge' ? Math.sin(Math.min(1, t / 0.65) * Math.PI) : Math.sin(Math.min(1, t / 0.52) * Math.PI) * 0.65;
  const dropAlpha = Math.max(0, (1 - Math.min(1, t / 0.72)) * (spot.kind === 'emerge' ? 0.78 : 0.56));

  return (
    <span
      className={`sf-dynamic-ripple sf-dynamic-ripple--${spot.kind}`}
      style={{
        transform: `translate3d(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px, 0) translate(-50%, -50%)`,
      }}
    >
      <svg
        width="64"
        height="40"
        viewBox="0 0 64 40"
        fill="none"
        style={{
          transform: `rotate(${spot.tiltDeg.toFixed(1)}deg) scale(${distortX.toFixed(3)}, ${distortY.toFixed(3)})`,
        }}
        aria-hidden="true"
      >
        {/* Expanding irregular concentric ripple rings */}
        <path
          d="M14 21 C14.6 15.6, 22.8 12.2, 32.4 12.6 C42.2 13, 50 16.5, 49.4 21.2 C48.8 25.9, 41 29.2, 31.6 28.8 C22.2 28.4, 13.4 25.6, 14 21 Z"
          stroke={spot.kind === 'emerge' ? '#397C86' : '#4A8E89'}
          strokeWidth="1.05"
          strokeOpacity={Number(((1 - r1) * 0.72).toFixed(3))}
          style={{
            transformOrigin: '32px 21px',
            transform: `scale(${(0.38 + r1 * 1.18).toFixed(3)})`,
          }}
        />
        {r2 > 0 && (
          <path
            d="M17 21 C17.4 16.8, 24 14.1, 32.2 14.4 C40.4 14.7, 46.8 17.5, 46.4 21.1 C46 24.8, 39.6 27.4, 31.7 27.1 C23.8 26.8, 16.6 24.5, 17 21 Z"
            stroke="#6AA7A3"
            strokeWidth="0.9"
            strokeOpacity={Number(((1 - r2) * 0.56).toFixed(3))}
            style={{
              transformOrigin: '32px 21px',
              transform: `scale(${(0.34 + r2 * 1.28).toFixed(3)})`,
            }}
          />
        )}
        {r3 > 0 && (
          <path
            d="M20 21 C20.3 17.8, 25.4 15.8, 32 16 C38.6 16.2, 43.8 18.4, 43.5 21.1 C43.2 23.8, 38.2 25.8, 31.8 25.6 C25.4 25.4, 19.7 23.6, 20 21 Z"
            stroke="#EAF6F5"
            strokeWidth="0.8"
            strokeOpacity={Number(((1 - r3) * 0.62).toFixed(3))}
            style={{
              transformOrigin: '32px 21px',
              transform: `scale(${(0.28 + r3 * 1.35).toFixed(3)})`,
            }}
          />
        )}

        {/* Delicate surface disturbance & tiny water beads (not oversized splashes) */}
        {dropAlpha > 0.02 && (
          <g
            style={{
              opacity: Number(dropAlpha.toFixed(3)),
              transform: `translateY(${(-dropLift * 6.5).toFixed(2)}px)`,
            }}
          >
            <circle cx="24" cy="14" r="1.05" fill="#7AB3B5" />
            <circle cx="32" cy="11.5" r="1.25" fill="#EEF8F7" />
            <circle cx="40.5" cy="14.2" r="1.0" fill="#5D9EA3" />
            {spot.kind === 'emerge' && (
              <>
                <path
                  d="M26 17.5 C28.5 14.8, 35.5 14.8, 38 17.5"
                  stroke="#ECF7F6"
                  strokeWidth="0.85"
                  strokeLinecap="round"
                />
                <circle cx="28.5" cy="12.6" r="0.8" fill="#B2D6D5" />
              </>
            )}
          </g>
        )}
      </svg>
    </span>
  );
}

function ServingPlateEndIcon({ isLit }: { isLit: boolean }) {
  return (
    <svg
      className={`sf-endpoint-svg sf-endpoint-svg--plate ${isLit ? 'is-lit' : ''}`}
      width="44"
      height="44"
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
        strokeWidth="2.1"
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
        r="3.1"
        fill={isLit ? '#A65D32' : '#D5CFC5'}
        opacity={isLit ? 0.9 : 0.45}
      />
    </svg>
  );
}

function Fish3DIcon({
  clipPath,
  underwaterOpacity,
  tailDeg,
  bodySkewDeg,
}: {
  clipPath: string;
  underwaterOpacity: number;
  tailDeg: number;
  bodySkewDeg: number;
}) {
  return (
    <svg
      className="sf-fish-svg"
      width="42"
      height="26"
      viewBox="0 0 64 40"
      fill="none"
      style={{
        clipPath,
        WebkitClipPath: clipPath,
        opacity: Number(underwaterOpacity.toFixed(3)),
        transform: `skewY(${bodySkewDeg.toFixed(2)}deg)`,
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
        style={{
          transformOrigin: '15px 20px',
          transform: `rotate(${tailDeg.toFixed(2)}deg)`,
        }}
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

interface SubSegment {
  stepIdx: number;
  axis: 'vert' | 'horiz';
  segs: readonly BezierSeg[];
  weight: number;
  sStart: number;
  sEnd: number;
}

function buildRouteTable(stepsCount: number, isMobile: boolean) {
  const segments: SubSegment[] = [];
  for (let i = 0; i < stepsCount; i += 1) {
    const isFirst = i === 0;
    const isLast = i === stepsCount - 1;
    segments.push({
      stepIdx: i,
      axis: 'vert',
      segs: isFirst ? VERT_FIRST_BEZ : isLast ? VERT_LAST_BEZ : VERT_FULL_BEZ,
      weight: isFirst || isLast ? 0.55 : 1.0,
      sStart: 0,
      sEnd: 0,
    });
    if (!isLast && !isMobile) {
      const reversed = i % 2 === 1;
      segments.push({
        stepIdx: i,
        axis: 'horiz',
        segs: reversed ? HORIZ_RTL_BEZ : HORIZ_LTR_BEZ,
        weight: 0.72,
        sStart: 0,
        sEnd: 0,
      });
    }
  }

  const totalW = segments.reduce((acc, s) => acc + s.weight, 0) || 1;
  let cursor = 0;
  for (const seg of segments) {
    seg.sStart = cursor / totalW;
    cursor += seg.weight;
    seg.sEnd = cursor / totalW;
  }

  // Place water points strictly along the 2 crests of each S-wave sub-segment (1 crest per wave peak, no duplicates)
  const waterPoints: WaterPointSpec[] = [];
  let altIdx = 0;
  for (const seg of segments) {
    // Wait: each vertical/horizontal curve visits 2 alternating crests (e.g. Left crest, Right crest),
    // except VERT_FULL_BEZ which visits 3 alternating crests (Left, Right, Left).
    const crestUs =
      seg.stepIdx === 1 && seg.axis === 'vert'
        ? [0.167, 0.5, 0.833]
        : [0.25, 0.75];

    for (let j = 0; j < crestUs.length; j += 1) {
      const isOriginPt = seg.stepIdx === 0 && seg.axis === 'vert' && j === 0;
      const localSubU = crestUs[j];
      const globalS = seg.sStart + localSubU * (seg.sEnd - seg.sStart);
      const pt = evalBezierChain(seg.segs, localSubU);
      const side: -1 | 1 = altIdx % 2 === 0 ? -1 : 1;
      waterPoints.push({
        id: `wp-${seg.stepIdx}-${seg.axis}-${j}`,
        stepIdx: seg.stepIdx,
        axis: seg.axis,
        localSubU,
        globalS,
        side,
        svgX: pt.x,
        svgY: pt.y,
        tiltDeg: seg.axis === 'horiz' ? (j % 2 === 0 ? -5 : 5) : side * 8,
        isOrigin: isOriginPt,
      });
      altIdx += 1;
    }
  }

  return { segments, waterPoints };
}

function svgPointToContainerPx(
  rect: StepGeometry,
  axis: 'vert' | 'horiz',
  reversed: boolean,
  svgX: number,
  svgY: number,
  dx: number,
  dy: number,
  isMobile: boolean
): { x: number; y: number; tx: number; ty: number } {
  if (axis === 'vert') {
    const spineOriginX = isMobile ? rect.left - 9 : reversed ? rect.left + rect.width * 0.5 - 22 : rect.left - 21;
    const x = spineOriginX + svgX;
    const y = rect.top + (svgY / 200) * rect.height;
    const worldDx = dx;
    const worldDy = (dy / 200) * rect.height;
    const len = Math.hypot(worldDx, worldDy) || 1;
    return { x, y, tx: worldDx / len, ty: worldDy / len };
  }

  const x = rect.left + (svgX / 200) * (rect.width * 0.5);
  const y = rect.top + rect.height - 19 + svgY;
  const worldDx = (dx / 200) * (rect.width * 0.5);
  const worldDy = dy;
  const len = Math.hypot(worldDx, worldDy) || 1;
  return { x, y, tx: worldDx / len, ty: worldDy / len };
}

function evalRoutePosition(
  sRaw: number,
  segments: SubSegment[],
  rects: StepGeometry[],
  isMobile: boolean
): { x: number; y: number; tx: number; ty: number; axis: 'vert' | 'horiz'; isRtl: boolean } {
  const s = Math.max(0, Math.min(1, sRaw));
  let seg = segments[segments.length - 1];
  for (let i = 0; i < segments.length; i += 1) {
    if (s <= segments[i].sEnd || i === segments.length - 1) {
      seg = segments[i];
      break;
    }
  }
  const span = Math.max(0.0001, seg.sEnd - seg.sStart);
  const subU = Math.max(0, Math.min(1, (s - seg.sStart) / span));
  const pt = evalBezierChain(seg.segs, subU);
  const rect = rects[seg.stepIdx] || rects[0];
  const reversed = seg.stepIdx % 2 === 1;
  const mapped = svgPointToContainerPx(rect, seg.axis, reversed, pt.x, pt.y, pt.dx, pt.dy, isMobile);
  const isRtl = seg.axis === 'horiz' && reversed;
  return { ...mapped, axis: seg.axis, isRtl };
}

export function StepsFlow({ steps = [] }: { steps?: StepFlowItem[] }) {
  const flowId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stepRefs = useRef<(HTMLElement | null)[]>([]);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 860px)').matches : false
  );
  const [scrollState, setScrollState] = useState<{
    stepProgresses: number[];
    globalS: number;
    rects: StepGeometry[];
  }>(() => ({
    stepProgresses: steps.map(() => 0),
    globalS: 0,
    rects: [],
  }));

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 860px)');
    const onChange = () => setIsMobile(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const { segments, waterPoints } = useMemo(
    () => buildRouteTable(steps.length, isMobile),
    [steps.length, isMobile]
  );

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId: number | null = null;

    const measureRects = (): StepGeometry[] => {
      const container = containerRef.current;
      const cRect = container?.getBoundingClientRect();
      return stepRefs.current.map((el) => {
        if (!el || !cRect) return { left: 0, top: 0, width: 600, height: 420 };
        const r = el.getBoundingClientRect();
        return {
          left: r.left - cRect.left,
          top: r.top - cRect.top,
          width: Math.max(r.width, 1),
          height: Math.max(r.height, 1),
        };
      });
    };

    const updateProgress = () => {
      rafId = null;
      const rects = measureRects();

      if (motionQuery.matches) {
        setScrollState({
          stepProgresses: steps.map(() => 1),
          globalS: 1,
          rects,
        });
        return;
      }

      const vh = window.innerHeight || 800;
      const triggerY = vh * 0.58;

      const rawStepProgress = stepRefs.current.map((el, idx) => {
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        const isFirst = idx === 0;
        const isLast = idx === steps.length - 1;
        // Start vertical progress cleanly at 46% height (origin ripples) on step 0, and end at 52% on last step
        const startY = isFirst ? r.top + r.height * 0.46 : r.top;
        const endY = isLast ? r.top + r.height * 0.52 : r.bottom;
        const span = Math.max(endY - startY, 1);
        return Math.max(0, Math.min(1, (triggerY - startY) / span));
      });

      // Map contiguous step progress cleanly onto unified globalS in [0, 1]
      const segsPerStep: SubSegment[][] = steps.map((_, idx) =>
        segments.filter((seg) => seg.stepIdx === idx)
      );
      let nextGlobalS = 0;
      for (let i = 0; i < steps.length; i += 1) {
        const p = rawStepProgress[i] ?? 0;
        const stepSegs = segsPerStep[i];
        if (!stepSegs || stepSegs.length === 0) continue;
        const s0 = stepSegs[0].sStart;
        const s1 = stepSegs[stepSegs.length - 1].sEnd;
        if (p < 1 || i === steps.length - 1) {
          nextGlobalS = s0 + p * (s1 - s0);
          break;
        }
      }

      setScrollState((prev) => {
        const sameS = Math.abs(prev.globalS - nextGlobalS) < 0.0008;
        const sameRects =
          prev.rects.length === rects.length &&
          prev.rects.every(
            (pr, i) =>
              Math.abs(pr.height - rects[i].height) < 1 &&
              Math.abs(pr.width - rects[i].width) < 1 &&
              Math.abs(pr.top - rects[i].top) < 1
          );
        const sameSteps =
          prev.stepProgresses.length === rawStepProgress.length &&
          prev.stepProgresses.every((val, i) => Math.abs(val - rawStepProgress[i]) < 0.002);

        if (sameS && sameRects && sameSteps) return prev;
        return {
          stepProgresses: rawStepProgress,
          globalS: nextGlobalS,
          rects,
        };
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
    motionQuery.addEventListener('change', onScrollOrResize);

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      motionQuery.removeEventListener('change', onScrollOrResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [steps.length, segments]);

  const { globalS, rects, stepProgresses } = scrollState;

  // Compute exact fish pose and active entry/emergence splash ripples from scroll progress
  const { fishPose, activeRipples, pointEmergeProgress } = useMemo(() => {
    const pointEmerge: Record<string, number> = {};
    const ripples: RippleSpotState[] = [];

    if (rects.length !== steps.length || waterPoints.length === 0) {
      return {
        fishPose: null as FishPose | null,
        activeRipples: ripples,
        pointEmergeProgress: pointEmerge,
      };
    }

    // Helper: compute curved fish world coordinate including swim weave + alternating jump arc
    const sampleFishWorld = (sInput: number) => {
      const s = Math.max(0, Math.min(1, sInput));
      const base = evalRoutePosition(s, segments, rects, isMobile);

      // Find which water point cycle [s_k -> s_{k+1}] we are in
      let k = 0;
      for (let i = 0; i < waterPoints.length - 1; i += 1) {
        if (s >= waterPoints[i].globalS) k = i;
      }

      const wpCurr = waterPoints[k];
      const nextS = k + 1 < waterPoints.length ? waterPoints[k + 1].globalS : 0.99;
      const span = Math.max(0.015, nextS - wpCurr.globalS);
      const u = Math.max(0, Math.min(1, (s - wpCurr.globalS) / span));

      // Handle initial pre-Point-1 surface rise [0 .. waterPoints[0].globalS]
      const firstS = waterPoints[0].globalS;
      let shiftX = 0;
      let shiftY = 0;
      let scale = 0.85;
      let opacity = 1;
      let clipPath = 'inset(0% 0% 0% 0%)';
      let isAirborne = false;
      let isDeepSubmerged = false;
      let divePitch = 0;

      // Outward normal aligned cleanly with the actual crest direction (Left/Right on vert, Up/Down on horiz)
      const crestNx = base.axis === 'vert' ? Math.abs(base.ty) : 0;
      const crestNy = base.axis === 'horiz' ? 1 : 0;
      const wpArcDirX =
        wpCurr.axis === 'vert' ? (wpCurr.svgX < 22 ? -1 : 1) : 0;
      const wpArcDirY =
        wpCurr.axis === 'horiz' ? (wpCurr.svgY < 18 ? -1 : 1) : 0;

      if (s < firstS) {
        const preU = Math.max(0, s / Math.max(firstS, 0.001));
        isDeepSubmerged = true;
        isAirborne = false;
        if (preU < 0.72) {
          // Resting & subtly gliding submerged beneath Origin water surface
          clipPath = 'inset(0% 0% 0% 42%)';
          opacity = 0.36;
          scale = 0.78;
          divePitch = 0;
        } else {
          // Smooth rise toward Point 1 surface breach matching u === 0 exactly at s === firstS
          const riseP = (preU - 0.72) / 0.28;
          clipPath = `inset(0% 0% 0% ${Math.round(58 + (1 - riseP) * 18)}%)`;
          opacity = 0.36 + riseP * 0.22;
          scale = 0.78 + riseP * 0.08;
          divePitch = -22 * riseP;
        }
      } else if (u < 0.44) {
        // Phase 1: Emerge & brief graceful alternating jump arc on wpCurr's Left/Right crest side
        const arcU = u / 0.44; // 0 -> 1
        const jumpArch = Math.sin(arcU * Math.PI);
        isAirborne = arcU >= 0.1 && arcU <= 0.88;
        isDeepSubmerged = !isAirborne;

        // Lateral curve outward along the alternating crest side + subtle screen elevation
        shiftX = wpArcDirX * jumpArch * 13;
        shiftY = wpArcDirY * jumpArch * 12 - jumpArch * 8;
        scale = 0.86 + jumpArch * 0.22;

        if (arcU < 0.16) {
          // Breaking upward nose-first out of water surface
          const p = arcU / 0.16;
          clipPath = `inset(0% 0% 0% ${Math.round((1 - p) * 58)}%)`;
          opacity = 0.58 + p * 0.42;
          divePitch = -22 * (1 - p * 0.4);
        } else if (arcU > 0.8) {
          // Pitching nose-down plunging beneath water surface
          const p = (arcU - 0.8) / 0.2;
          clipPath = `inset(0% ${Math.round(p * 68)}% 0% 0%)`;
          opacity = 1 - p * 0.56;
          divePitch = 28 * p;
        } else {
          clipPath = 'inset(0% 0% 0% 0%)';
          opacity = 1;
          divePitch = (arcU - 0.46) * 44;
        }
      } else {
        // Phase 2: Submerged underwater swimming along curved path toward next alternating point
        const swimU = (u - 0.44) / 0.56; // 0 -> 1
        isDeepSubmerged = true;
        isAirborne = false;

        // Subtle serene underwater swimming S-weave toward opposite side
        const weave = Math.sin(swimU * Math.PI * 1.4) * (-wpCurr.side) * 4.5;
        shiftX = crestNx * weave;
        shiftY = crestNy * weave;
        scale = 0.78 + (swimU > 0.82 ? ((swimU - 0.82) / 0.18) * 0.08 : 0);

        if (swimU < 0.15) {
          // Continuing deeper right after dive entry
          const p = swimU / 0.15;
          clipPath = `inset(0% ${Math.round(68 + p * 22)}% 0% 0%)`;
          opacity = 0.44 * (1 - p * 0.45);
          divePitch = 20 * (1 - p);
        } else if (swimU < 0.82) {
          // Visible translucent deep-water swimming silhouette gliding beneath surface
          clipPath = 'inset(0% 0% 0% 0%)';
          opacity = 0.25 + 0.06 * Math.sin(swimU * Math.PI);
          divePitch = 0;
        } else {
          // Rising up just under surface approaching next point
          const p = (swimU - 0.82) / 0.18;
          clipPath = `inset(0% 0% 0% ${Math.round((1 - p * 0.35) * 58)}%)`;
          opacity = 0.27 + p * 0.31;
          divePitch = -18 * p;
        }
      }

      // Compute final 2D world point in .steps-flow pixels
      const x = base.x + shiftX;
      const y = base.y + shiftY;

      return {
        x,
        y,
        baseX: base.x,
        baseY: base.y,
        tx: base.tx,
        ty: base.ty,
        isRtl: base.isRtl,
        scale,
        opacity,
        clipPath,
        isAirborne,
        isDeepSubmerged,
        divePitch,
      };
    };

    const curr = sampleFishWorld(globalS);
    const eps = 0.0025;
    const prevSample = sampleFishWorld(globalS - eps);
    const nextSample = sampleFishWorld(globalS + eps);

    // Smooth tangent angle from actual curved swim/arc trajectory
    const velX = nextSample.x - prevSample.x;
    const velY = nextSample.y - prevSample.y;
    const rawAngleRad = Math.atan2(velY, velX);
    let angleDeg = (rawAngleRad * 180) / Math.PI;

    let transformStr: string;
    if (globalS < 0.005) {
      transformStr = `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(58deg) scale(0.76)`;
    } else if (globalS >= 0.985) {
      transformStr = `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(1)}px, 0) translate(-50%, -50%) scaleX(${curr.isRtl ? -1 : 1}) rotate(${curr.isRtl ? '10deg' : '-10deg'}) scale(0.84)`;
    } else if (curr.isRtl) {
      const flippedDeg = (Math.atan2(velY, -velX) * 180) / Math.PI + curr.divePitch * 0.55;
      transformStr = `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(1)}px, 0) translate(-50%, -50%) scaleX(-1) rotate(${flippedDeg.toFixed(1)}deg) scale(${curr.scale.toFixed(3)})`;
    } else {
      angleDeg += curr.divePitch * 0.55;
      transformStr = `translate3d(${curr.x.toFixed(1)}px, ${curr.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${angleDeg.toFixed(1)}deg) scale(${curr.scale.toFixed(3)})`;
    }

    // Scroll-synchronized ripple activation at each Water Point & dive entry point
    for (let i = 0; i < waterPoints.length; i += 1) {
      const wp = waterPoints[i];
      const nextS = i + 1 < waterPoints.length ? waterPoints[i + 1].globalS : 0.97;
      const span = Math.max(0.015, nextS - wp.globalS);

      // Emergence ripple activates gently from s = wp.globalS - 0.02 across 0.085 scroll distance
      const emergeDist = globalS - wp.globalS;
      if (emergeDist > -0.015 && emergeDist < 0.085) {
        const eT = Math.max(0.01, Math.min(0.99, (emergeDist + 0.015) / 0.1));
        pointEmerge[wp.id] = eT;
        const r = rects[wp.stepIdx] || rects[0];
        const pt = svgPointToContainerPx(
          r,
          wp.axis,
          wp.stepIdx % 2 === 1,
          wp.svgX,
          wp.svgY,
          0,
          0,
          isMobile
        );
        ripples.push({
          id: `emerge-${wp.id}`,
          x: pt.x,
          y: pt.y,
          progress: eT,
          kind: 'emerge',
          tiltDeg: wp.tiltDeg,
        });
      }

      // Entry dive ripple triggers right where the fish plunges back into water (~0.44 of segment)
      const sDive = wp.globalS + span * 0.42;
      const enterDist = globalS - sDive;
      if (enterDist > -0.012 && enterDist < 0.075) {
        const dT = Math.max(0.01, Math.min(0.99, (enterDist + 0.012) / 0.087));
        const diveRoute = evalRoutePosition(sDive, segments, rects, isMobile);
        ripples.push({
          id: `enter-${wp.id}`,
          x: diveRoute.x,
          y: diveRoute.y,
          progress: dT,
          kind: 'enter',
          tiltDeg: wp.tiltDeg,
        });
      }
    }

    const tailDeg = Math.sin(globalS * Math.PI * 24) * (curr.isDeepSubmerged ? 14 : 7.5);
    const bodySkewDeg = Math.sin(globalS * Math.PI * 24) * (curr.isDeepSubmerged ? 2.8 : 1.4);

    return {
      fishPose: {
        x: curr.x,
        y: curr.y,
        transform: transformStr,
        clipPath: curr.clipPath,
        opacity: curr.opacity,
        isAirborne: curr.isAirborne,
        isDeepSubmerged: curr.isDeepSubmerged,
        tailDeg,
        bodySkewDeg,
      },
      activeRipples: ripples,
      pointEmergeProgress: pointEmerge,
    };
  }, [globalS, rects, steps.length, waterPoints, segments, isMobile]);

  // Precompute static active-state sub-segment progress for SVG stroke drawing
  const getStepStrokeScales = (idx: number) => {
    const stepSegs = segments.filter((seg) => seg.stepIdx === idx);
    const vertSeg = stepSegs.find((s) => s.axis === 'vert');
    const horizSeg = stepSegs.find((s) => s.axis === 'horiz');
    const vScale = vertSeg
      ? Math.max(0, Math.min(1, (globalS - vertSeg.sStart) / Math.max(vertSeg.sEnd - vertSeg.sStart, 0.001)))
      : 0;
    const hScale = horizSeg
      ? Math.max(0, Math.min(1, (globalS - horizSeg.sStart) / Math.max(horizSeg.sEnd - horizSeg.sStart, 0.001)))
      : 0;
    return { vertScale: vScale, horizScale: hScale };
  };

  return (
    <div ref={containerRef} className="steps-flow">
      {steps.map((step, idx) => {
        const isFirst = idx === 0;
        const isLast = idx === steps.length - 1;
        const reversed = idx % 2 === 1;
        const progress = stepProgresses[idx] ?? 0;
        const isActive = progress > 0.04;
        const { vertScale, horizScale } = getStepStrokeScales(idx);
        const stepPoints = waterPoints.filter((wp) => wp.stepIdx === idx);
        const vertClipId = `sfVClip-${flowId}-${idx}`;
        const horizClipId = `sfHClip-${flowId}-${idx}`;
        const vertStartY = isFirst ? 100 : 0;
        const vertSpanY = isFirst || isLast ? 100 : 200;
        const vertRevealH = Math.max(0, vertScale * vertSpanY);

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
            {/* Wavy Winding Route & Organic Translucent Water Ripples */}
            <div className="sf-rail" aria-hidden="true">
              <svg
                className="sf-wave-vert"
                viewBox="0 0 44 200"
                preserveAspectRatio="none"
              >
                <defs>
                  <clipPath id={vertClipId}>
                    <rect x="-10" y={vertStartY} width="64" height={vertRevealH} />
                  </clipPath>
                </defs>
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
                  clipPath={`url(#${vertClipId})`}
                  d={
                    isFirst
                      ? VERT_WAVE_FIRST
                      : isLast
                        ? VERT_WAVE_LAST
                        : VERT_WAVE_FULL
                  }
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {!isLast && (
                <svg
                  className="sf-wave-horiz"
                  viewBox="0 0 200 36"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <clipPath id={horizClipId}>
                      <rect
                        x={reversed ? 200 - horizScale * 200 : 0}
                        y="-10"
                        width={Math.max(0, horizScale * 200)}
                        height="56"
                      />
                    </clipPath>
                  </defs>
                  <path
                    className="sf-wave-track"
                    d={reversed ? HORIZ_WAVE_RTL : HORIZ_WAVE_LTR}
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    className="sf-wave-accent"
                    clipPath={`url(#${horizClipId})`}
                    d={reversed ? HORIZ_WAVE_RTL : HORIZ_WAVE_LTR}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}

              {/* Subtle Origin Surface Ripples (No blue oval pond) */}
              {isFirst && (
                <span className="sf-endpoint sf-endpoint--origin" title="Coastal Stream">
                  <OriginWaterSurface
                    rippleP={globalS > 0 && globalS < 0.06 ? globalS / 0.06 : 0}
                  />
                </span>
              )}

              {/* Translucent Alternating Water Surface Ripples along Route */}
              {stepPoints.map((wp) => {
                const isLit = globalS >= wp.globalS;
                const emergeP = pointEmergeProgress[wp.id] || 0;
                if (wp.axis === 'vert') {
                  const offsetPx = wp.svgX - 22;
                  return (
                    <span
                      key={wp.id}
                      className="sf-ripple-node sf-ripple-node--vert"
                      style={
                        {
                          left: reversed
                            ? `calc(50% + ${offsetPx}px)`
                            : `${1 + offsetPx}px`,
                          top: `${(wp.svgY / 200) * 100}%`,
                          '--rx': `${offsetPx.toFixed(1)}px`,
                        } as CSSProperties
                      }
                    >
                      <WaterSurfaceRipple
                        tiltDeg={wp.tiltDeg}
                        emergeP={emergeP}
                        isLit={isLit}
                      />
                    </span>
                  );
                }

                return (
                  <span
                    key={wp.id}
                    className="sf-ripple-node sf-ripple-node--horiz"
                    style={{
                      left: `${(wp.svgX / 200) * 50}%`,
                      top: `calc(100% + ${(wp.svgY - 19).toFixed(1)}px)`,
                    }}
                  >
                    <WaterSurfaceRipple
                      tiltDeg={wp.tiltDeg}
                      emergeP={emergeP}
                      isLit={isLit}
                    />
                  </span>
                );
              })}

              {isLast && (
                <span
                  className={`sf-endpoint sf-endpoint--end ${
                    globalS >= 0.94 ? 'is-lit' : ''
                  }`}
                  title="Served on the Plate"
                >
                  <ServingPlateEndIcon isLit={globalS >= 0.94} />
                </span>
              )}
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

      {/* Scroll-Driven Dynamic Entry & Emergence Ripple Disturbances */}
      <div className="sf-ripple-overlay" aria-hidden="true">
        {activeRipples.map((spot) => (
          <ActiveSplashRipple key={spot.id} spot={spot} />
        ))}
      </div>

      {/* Single Persistent Scroll-Synchronized Swimming Fish */}
      {fishPose && (
        <span
          className={`sf-fish-marker ${
            fishPose.isAirborne
              ? 'is-airborne'
              : fishPose.isDeepSubmerged
                ? 'is-submerged'
                : 'is-in-water'
          }`}
          style={{
            transform: fishPose.transform,
          }}
          aria-hidden="true"
        >
          <Fish3DIcon
            clipPath={fishPose.clipPath}
            underwaterOpacity={fishPose.opacity}
            tailDeg={fishPose.tailDeg}
            bodySkewDeg={fishPose.bodySkewDeg}
          />
        </span>
      )}
    </div>
  );
}
