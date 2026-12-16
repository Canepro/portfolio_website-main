'use client';

import Image from 'next/image';
import { Power } from 'lucide-react';
import { createElement, useEffect, useState, type ReactNode } from 'react';
import styles from './InteractiveV.module.css';

const fade =
  'opacity-0 motion-safe:transition-opacity motion-safe:duration-300 group-data-[powered=true]:opacity-100';
const overlay = 'absolute inset-0 bg-cover ' + fade;
const inlay = <div className={`${overlay} bg-[url('/images/vincent-v-inlay.svg')]`} />;
const finStyle = `${fade} stroke-[#ff792c] stroke-[2.5] [stroke-linecap:round] size-full [&_path]:opacity-[.32]`;

// Each line follows a steel edge in the 900 × 720 projection of both photos.
const fins = (edges: string) => (
  <svg viewBox="0 0 900 720" className={finStyle}>
    {edges.split(',').map((line, i) => (
      <path key={line} d={`M${line}`} style={{ animationDelay: `${i * 28}ms` }} />
    ))}
  </svg>
);

const left = fins(`197 125 309 401, 213 119 318 382, 227 114 327 361, 241 109 337 341,
  255 104 346 321, 268 100 355 303, 282 96 364 285, 295 92 372 267, 308 88 381 249,
  321 84 389 232, 335 80 397 215, 347 76 405 198, 360 73 413 181`);
const right = fins(`570 165 363 600, 584 160 378 590, 596 155 395 579, 609 150 409 569,
  622 146 425 557, 634 141 440 545, 646 136 456 531, 659 131 472 518, 672 126 488 504,
  685 121 504 489, 699 116 520 475, 712 111 536 461, 725 106 553 446, 738 101 571 429,
  750 96 589 413, 762 91 607 396, 774 86 625 378, 786 81 643 359, 798 76 661 342,
  810 71 680 322, 822 66 700 301, 834 61 720 280, 846 56 741 258, 858 51 762 236`);

const face =
  'absolute inset-0 [transform-origin:center_center_-12cqw] motion-safe:transition-[rotate] motion-safe:duration-500 motion-safe:ease-out motion-safe:group-data-[tracking=enter]:duration-100 motion-safe:group-data-[tracking=follow]:duration-0';
const panel = `${face} bg-cover bg-[url('/images/vincent-v-light.webp')] dark:bg-[url('/images/vincent-v.webp')]`;
// Depth slopes from (x,y) on each seam. In this 900 × 720 view, 9 units span 1cqw.
function plane(cut: string, x: number, y: number, dx: number, dy: number, detail?: ReactNode) {
  const depth = ((450 - x) * dx + (360 - y) * dy) / 9;
  const transform = `translateZ(${depth}cqw) matrix3d(1,0,${dx},0, 0,1,${dy},0, 0,0,1,0, 0,0,0,1)`;
  const style = { clipPath: `polygon(${cut})`, transform };
  return createElement('div', { key: cut, className: panel, style }, detail);
}

const inner = plane('21% 17%,41% 8%,45.7% 25%,34.2% 56%', 197, 125, -0.86, 0.35, left);
const outer = plane('62% 21%,99% 4%,99% 33%,52% 77%,40% 84%', 570, 165, -0.86, -0.41, right);
const cap = plane('9.7% 18.7%,17% 13%,31% 8%,41% 10%,22% 17.6%', 197, 125, 0.335, 4.095);
const top = '48% 18.5%,52% 14.5%,62% 10%,84% 3%,98% 4.8%,63.5% 22.4%';
const ridge = plane(top, 570, 165, -0.264, 1.01, inlay);
const rim = '9.5% 18.4%,21.7% 16.6%,34.5% 56%,48.6% 18%,64% 21%,40% 84.7%,38% 85%,30.7% 82.8%';
const front = plane(rim, 0, 0, 0, 0, inlay);
const highlight =
  'absolute inset-0 bg-[radial-gradient(ellipse_21%_15%,#fff9,transparent)] mix-blend-overlay opacity-0 motion-safe:transition-opacity motion-safe:duration-200 group-data-[tracking]:opacity-100';
const stage =
  'relative overflow-hidden bg-white mix-blend-multiply [container-type:inline-size] dark:bg-black dark:mix-blend-screen';
const pool = 'bg-[radial-gradient(ellipse_26%_5%_at_40%_88%,#ff963cc2,#ff611975_32%,transparent)]';
const floor =
  '[clip-path:polygon(0_70%,24%_70%,30.5%_83.5%,38.7%_85.4%,41%_84.8%,55%_73%,100%_73%,100%_100%,0_100%)]';
const day = '/images/vincent-v-light.webp';
const artwork = { width: 1402, height: 1122, unoptimized: true, src: '/images/vincent-v.webp' };

// Measure the stationary button. Keep all pointer movement out of React state.
function track(button: HTMLButtonElement | null) {
  const root = button?.parentElement;
  const light = root?.querySelector<HTMLElement>('[data-shine]');
  if (!button || !root || !light) return;
  const faces = root.querySelectorAll<HTMLElement>(`.${styles.model} > div`);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const turn = (angle: string) => faces.forEach(face => (face.style.rotate = angle));
  const reset = () => {
    turn('');
    delete root.dataset.tracking;
  };
  button.onpointerleave = button.onpointercancel = reset;
  button.onpointerdown = e => (e.pointerType === 'touch' ? reset() : undefined);
  button.onpointermove = e => {
    const { offsetWidth: w, offsetHeight: h } = button;
    if (reduced.matches || e.pointerType === 'touch' || !w || !h) return;
    root.dataset.tracking ??= 'enter';
    const x = e.offsetX / w - 0.5;
    const y = e.offsetY / h - 0.5;
    turn(`${-9 * y} ${20 * x} 0 ${Math.hypot(9 * y, 20 * x)}deg`);
    light.style.transform = `translate(${x * 100}%,${y * 100}%) rotate(-26deg)`;
  };
  light.ontransitionend = () => {
    if (root.dataset.tracking) root.dataset.tracking = 'follow';
  };
  reduced.onchange = reset;
  return () => {
    reduced.onchange = light.ontransitionend = null;
    button.onpointermove = button.onpointerdown = null;
    button.onpointercancel = button.onpointerleave = null;
  };
}

export default function InteractiveV() {
  const [powered, setPowered] = useState<boolean | null>(null);
  useEffect(() => setPowered(false), []);
  const status = `V lighting is ${powered ? 'on' : 'off'}`;
  return (
    <div className="cover-art group relative" data-powered={powered}>
      <div aria-hidden="true" className={stage}>
        <div className={powered === null ? '' : floor}>
          <Image {...artwork} alt="" priority className="hidden w-full dark:block" />
          <Image {...artwork} alt="" src={day} className="w-full dark:hidden" />
        </div>
        <div className={`${overlay} ${pool}`} />
        {powered !== null && (
          <div className={`absolute inset-0 ${styles.model}`}>
            {[inner, outer, cap, ridge, front]}
            <i data-shine className={highlight} />
          </div>
        )}
      </div>
      {powered !== null && (
        <button
          type="button"
          ref={track}
          className="group/switch [-webkit-tap-highlight-color:transparent] absolute inset-0 flex size-full items-end justify-end pb-[3%] pr-[4%] text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:text-foreground focus-visible:outline-none active:text-ring group-data-[powered=true]:text-foreground"
          onClick={() => setPowered(!powered)}
        >
          <span className="pointer-events-none inline-flex min-h-11 items-center gap-2 group-focus-visible/switch:outline group-focus-visible/switch:outline-2 group-focus-visible/switch:outline-offset-4 group-focus-visible/switch:outline-ring underline-offset-4 group-active/switch:underline">
            <Power size={16} aria-hidden="true" className="text-ring" />
            {powered ? 'Power off' : 'Power on'}
            <span className="sr-only"> the V</span>
          </span>
        </button>
      )}
      <output className="sr-only">{status}</output>
    </div>
  );
}
