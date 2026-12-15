'use client';

import Image from 'next/image';
import { Power } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import styles from './InteractiveV.module.css';

// Both theme images use this projection. The front rim obscures the lower ends
// of the left fins. Each row traces the visible ends of one steel edge.
type Edge = [x: number, y: number, endX: number, endY: number];
const leftFins: Edge[] = [
  [197, 125, 309, 401],
  [213, 119, 318, 382],
  [227, 114, 327, 361],
  [241, 109, 337, 341],
  [255, 104, 346, 321],
  [268, 100, 355, 303],
  [282, 96, 364, 285],
  [295, 92, 372, 267],
  [308, 88, 381, 249],
  [321, 84, 389, 232],
  [335, 80, 397, 215],
  [347, 76, 405, 198],
  [360, 73, 413, 181],
];
const rightFins: Edge[] = [
  [570, 165, 363, 600],
  [584, 160, 378, 590],
  [596, 155, 395, 579],
  [609, 150, 409, 569],
  [622, 146, 425, 557],
  [634, 141, 440, 545],
  [646, 136, 456, 531],
  [659, 131, 472, 518],
  [672, 126, 488, 504],
  [685, 121, 504, 489],
  [699, 116, 520, 475],
  [712, 111, 536, 461],
  [725, 106, 553, 446],
  [738, 101, 571, 429],
  [750, 96, 589, 413],
  [762, 91, 607, 396],
  [774, 86, 625, 378],
  [786, 81, 643, 359],
  [798, 76, 661, 342],
  [810, 71, 680, 322],
  [822, 66, 700, 301],
  [834, 61, 720, 280],
  [846, 56, 741, 258],
  [858, 51, 762, 236],
];

function Fins({ edges }: { edges: Edge[] }) {
  return edges.map(([x, y, endX, endY], index) => (
    <path
      key={x}
      className={styles.fin}
      style={{ animationDelay: `${100 + index * 28}ms` }}
      d={`M${x} ${y} L${endX} ${endY}`}
    />
  ));
}

export default function InteractiveV() {
  const id = useId();
  const reflection = useRef<SVGGElement>(null);
  const [powered, setPowered] = useState<boolean | null>(null);

  function clearReflection() {
    reflection.current?.removeAttribute('data-lit');
  }

  // Leave the original, non-interactive artwork in place until hydration.
  useEffect(() => setPowered(false), []);

  return (
    <div className={`cover-art relative ${styles.sculpture}`} data-powered={powered}>
      <div aria-hidden="true" className="relative mix-blend-multiply dark:mix-blend-screen">
        <Image
          src="/images/vincent-v.webp"
          alt=""
          width={1402}
          height={1122}
          priority
          unoptimized
          className="hidden w-full dark:block"
        />
        <Image
          src="/images/vincent-v-light.webp"
          alt=""
          width={1402}
          height={1122}
          unoptimized
          className="w-full dark:hidden"
        />
        {powered !== null && (
          <svg className="absolute inset-0 size-full" viewBox="0 0 900 720" fill="none">
            <defs>
              <clipPath id={`${id}-steel`}>
                <path d="M88 136 Q90 125 175 102 L282 69 L362 72 L413 180 L437 134 Q465 101 560 78 L757 24 L864 34 Q875 39 868 55 L776 221 Q529 478 360 603 Q349 617 279 594 Z" />
              </clipPath>
              <radialGradient id={`${id}-shine`}>
                <stop stopColor="white" stopOpacity=".64" />
                <stop offset=".34" stopColor="white" stopOpacity=".29" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </radialGradient>
              <radialGradient id={`${id}-floor`}>
                <stop stopColor="#ff963c" stopOpacity=".76" />
                <stop offset=".32" stopColor="#ff6119" stopOpacity=".46" />
                <stop offset="1" stopColor="#ff5100" stopOpacity="0" />
              </radialGradient>
              <filter
                id={`${id}-bloom`}
                colorInterpolationFilters="sRGB"
                x="-20%"
                y="-20%"
                width="140%"
                height="140%"
              >
                <feGaussianBlur stdDeviation="22" />
              </filter>
              <filter id={`${id}-glow`} colorInterpolationFilters="sRGB">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#ffb12c" />
              </filter>
              <path
                id={`${id}-inlay`}
                d="M180 135 L298 427 M324 596 L536 157 Q538 151 547 148 L803 59"
              />
            </defs>

            <g className={styles.light}>
              <ellipse
                cx="357"
                cy="634"
                rx="235"
                ry="40"
                transform="rotate(-5 357 634)"
                fill={`url(#${id}-floor)`}
              />
              <g clipPath={`url(#${id}-steel)`}>
                <g filter={`url(#${id}-bloom)`}>
                  <use href={`#${id}-inlay`} stroke="#ff5100" strokeWidth="42" />
                </g>
                <g filter={`url(#${id}-glow)`}>
                  <use
                    href={`#${id}-inlay`}
                    stroke="#fff4c9"
                    strokeWidth="10"
                    strokeLinecap="round"
                  />
                </g>
                <g className={styles.fins}>
                  <Fins edges={leftFins} />
                  <Fins edges={rightFins} />
                </g>
              </g>
            </g>
            <g clipPath={`url(#${id}-steel)`} className={styles.reflection}>
              <g ref={reflection} className={styles.spot}>
                <ellipse rx="190" ry="106" transform="rotate(-26)" fill={`url(#${id}-shine)`} />
              </g>
            </g>
          </svg>
        )}
      </div>
      {powered !== null && (
        <>
          <button
            type="button"
            className={styles.switch}
            onClick={() => setPowered(!powered)}
            onPointerLeave={clearReflection}
            onPointerCancel={clearReflection}
            onPointerDown={event => {
              if (event.pointerType === 'touch') clearReflection();
            }}
            onPointerMove={event => {
              if (
                event.pointerType === 'touch' ||
                window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ) {
                clearReflection();
                return;
              }
              const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
              if (!width || !height) return;
              const x = ((event.clientX - left) * 900) / width;
              const y = ((event.clientY - top) * 720) / height;
              reflection.current?.setAttribute('transform', `translate(${x} ${y})`);
              reflection.current?.setAttribute('data-lit', '');
            }}
          >
            <span className={styles.label}>
              <Power size={16} aria-hidden="true" />
              {powered ? 'Power off' : 'Power on'}
              <span className="sr-only"> the V</span>
            </span>
          </button>
          <span className="sr-only" role="status">
            {powered ? 'V lighting is on' : 'V lighting is off'}
          </span>
        </>
      )}
    </div>
  );
}
