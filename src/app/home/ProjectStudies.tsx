import Link from 'next/link';
import { useId } from 'react';
import styles from './ProjectStudies.module.css';

type StudyProps = { illustrationOnly?: boolean };

const caption = 'mt-5 flex min-h-7 items-baseline gap-3 font-mono text-base sm:text-lg';
const note = 'mt-1 text-sm text-muted-foreground';

export const skillResults = { passed: 19, failed: 3 };

export function SkillStudy({ illustrationOnly }: StudyProps) {
  const Container = illustrationOnly ? 'div' : 'figure';
  const id = useId();
  const { passed, failed } = skillResults;
  const total = passed + failed;
  return (
    <Container className={styles.study} aria-hidden={illustrationOnly}>
      <svg viewBox="0 0 560 240" aria-hidden="true">
        <defs>
          <linearGradient id={id} x2=".48" y2=".91">
            <stop stopColor="currentColor" stopOpacity=".52" />
            <stop offset=".37" stopColor="currentColor" stopOpacity=".05" />
            <stop offset=".72" stopColor="currentColor" stopOpacity=".15" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".06" />
          </linearGradient>
          <g id={id + '-fin'} stroke="currentColor" strokeLinejoin="round">
            <path
              d="M-42 -46 -37 -51 32 -67Q39 -68 40 -60L45 45 40 50 -31 69 -37 64Z"
              fill="var(--color-bg-primary)"
            />
            <path d="M-42 -46 -37 -51 32 -67 38 -64 -36 -44Z" fill="currentColor" />
            <path d="M-42 -46 -36 -44 -31 69 -37 64Z" fill="currentColor" fillOpacity=".46" />
            <path d="M-36 -44 38 -64 45 45 -31 69Z" strokeOpacity=".58" fill={`url(#${id})`} />
            <path d="M38 -64 45 45 -31 69" fill="none" strokeWidth="var(--rim, 1)" />
            <path
              d="M-26 -35 28 -50 33 35 -21 52Z"
              strokeOpacity=".28"
              fill="currentColor"
              fillOpacity="var(--inset, 0)"
            />
            <ellipse rx="18" ry="26" cx="4" fill="none" strokeOpacity=".65" />
            <ellipse rx="13" ry="20" cx="4" fill="var(--color-bg-primary)" strokeOpacity=".7" />
            <path d="M-6 4C-6 -7 -1 -17 5 -18" strokeWidth="3" fill="none" strokeOpacity=".65" />
          </g>
        </defs>
        {/* Paint from back to front so each scenario has one visible leading edge. */}
        {Array.from({ length: total }, (_, depth) => {
          const index = total - 1 - depth;
          const raised = Math.max(0, index - passed + 1);
          const x = 65 + index * 18 + raised * 17;
          const y = raised ? 128 - 13 * raised : 126 + Math.round(18 * Math.cos(index * 0.3));
          return (
            <g key={index} transform={`translate(${x} ${y}) rotate(${index - 10 - raised * 6})`}>
              <use
                href={`#${id}-fin`}
                className={raised ? styles.raised : styles.fin}
                style={{ transitionDelay: `${index * 12}ms` }}
              />
            </g>
          );
        })}
      </svg>
      {!illustrationOnly && (
        <figcaption>
          <div className={caption}>
            <span>{passed} passed</span>
            <span className="text-ring">{failed} failed</span>
          </div>
          <p className={note}>
            <Link
              className="underline underline-offset-4 hover:text-foreground"
              href="/blog/2026-10-02-testing-a-skill-against-real-runs"
            >
              First mira-mode test
            </Link>
            {' · '}
            {total} scenarios
          </p>
        </figcaption>
      )}
    </Container>
  );
}

const profiles = [
  { name: 'iac', y: 61 },
  { name: 'k8s', y: 113 },
  { name: 'core', y: 165 },
];

export function LabStudy({ illustrationOnly }: StudyProps) {
  const Container = illustrationOnly ? 'div' : 'figure';
  const id = useId();
  return (
    <Container className={styles.study} aria-hidden={illustrationOnly}>
      <div className="relative">
        <svg viewBox="0 0 560 240" aria-hidden="true">
          <defs>
            <linearGradient id={id}>
              <stop stopColor="currentColor" stopOpacity=".32" />
              <stop offset=".51" stopColor="currentColor" stopOpacity=".05" />
              <stop offset=".54" stopColor="currentColor" stopOpacity=".32" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".09" />
            </linearGradient>
            <path
              id={id + '-plate'}
              d="M-163 -5 -24 -45Q-14 -48 -3 -45L164 -5Q175 -2 164 2L24 44Q13 47 2 44L-163 3Q-174 -1 -163 -5Z"
            />
            <pattern id={id + '-lines'} width="7" height="7" patternUnits="userSpaceOnUse">
              <path d="M1 0V7" stroke="currentColor" strokeOpacity=".55" strokeWidth="3" />
            </pattern>
            <g id={id + '-layer'} stroke="currentColor" strokeLinejoin="round">
              <path
                d="M-169 -1V12Q-169 16 -163 17L2 58Q13 61 24 58L164 16Q169 14 169 10V-1Z"
                fill="var(--color-bg-primary)"
              />
              <path d="M-161 3V13L3 54V44Z" fill={`url(#${id}-lines)`} stroke="none" />
              <path d="M20 43V54L163 12V0Z" fill={`url(#${id})`} stroke="none" />
              <use href={`#${id}-plate`} fill="var(--color-bg-primary)" />
              <use href={`#${id}-plate`} fill={`url(#${id})`} strokeOpacity=".6" />
              <use
                href={`#${id}-plate`}
                transform="scale(.82)"
                fill="var(--color-bg-primary)"
                fillOpacity=".83"
                strokeOpacity=".45"
              />
            </g>
          </defs>
          {profiles.map(({ name, y }) => (
            <path
              key={name}
              d={`M370 ${y}h71`}
              stroke="currentColor"
              strokeOpacity=".5"
              strokeDasharray="3 5"
            />
          ))}
          <g transform="translate(231 61)">
            <use href={`#${id}-layer`} y="104" className={styles.base} />
            <use href={`#${id}-layer`} y="52" />
            <g className={styles.lid}>
              <use href={`#${id}-layer`} />
              <path d="M19 50L162 8" stroke="currentColor" strokeWidth="5" />
              <g
                transform="matrix(1.5 .37 -.65 .75 0 0)"
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
              >
                <path d="M-26 -13 -12 0 -26 13M-5 13H22" />
              </g>
            </g>
          </g>
        </svg>
        <ol
          aria-label="Tool profiles loaded by labrig up k3s --with iac"
          className="font-mono text-xs sm:text-sm"
        >
          {profiles.map(({ name, y }) => (
            <li
              key={name}
              className="absolute left-[81%] -translate-y-1/2 first:text-ring"
              style={{ top: `${(y / 240) * 100}%` }}
            >
              {name}
            </li>
          ))}
        </ol>
      </div>
      {!illustrationOnly && (
        <figcaption>
          <div className={caption}>
            <code>
              labrig up k3s <span className="text-ring">--with iac</span>
            </code>
          </div>
          <p className={note}>Tool profiles for Linux, macOS and Windows</p>
        </figcaption>
      )}
    </Container>
  );
}
