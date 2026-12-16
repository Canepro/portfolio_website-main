'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowUpRight, Maximize2, Pause, Play, RotateCcw } from 'lucide-react';
import styles from './Showcase.module.css';

// Source rectangles in the full captures. Keep the original one click away.
const dashboard = {
  label: 'Dashboard',
  src: '/images/pipelinehealer-dashboard-current.png',
  alt: 'Processed runs, safety checks, failure types and repositories.',
  crop: [566, 181, 930, 490, 1907, 936],
  stat: '141 runs',
  detail: 'Policy held 51 actions for review in this 30-day capture.',
};
const grafana = {
  label: 'Grafana',
  src: '/images/grafana_k8s_dashboard.png',
  alt: 'Network traffic on OKE with a spike at 09:10.',
  crop: [1265, 191, 625, 242, 1892, 989],
  stat: '33 workloads',
  detail: 'Grafana recorded 39 pods across two nodes.',
};
const argo = {
  label: 'Argo CD',
  src: '/images/ArgoCD_set-up.png',
  alt: 'The OKE observability stack was healthy and synced to main.',
  crop: [1039, 415, 421, 230, 1909, 976],
  stat: '10 healthy apps',
  detail: 'Eight were in sync with Git. Two had unknown sync status.',
};

// The dashboard covers a month. This walkthrough follows one published demo run.
const steps = [
  {
    label: 'Failure',
    title: 'Build failed',
    detail:
      'I asked npm to install a version of left-pad that doesn’t exist. The registry returned a 404.',
    evidence: 'left-pad@999.0.0',
  },
  {
    label: 'Diagnosis',
    title: 'Rule matched',
    detail:
      'PipelineHealer recognised the missing dependency in the log. A rule matched, so it skipped the AI call.',
    evidence: 'npm ERR! 404 Not Found',
  },
  {
    label: 'Review',
    title: 'Fix proposed',
    detail:
      'PipelineHealer removed the bad entry on a branch and opened pull request #91 for review.',
    evidence: 'fix/update-left-pad',
  },
];

const stepTime = 6000;

function Walkthrough() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = index === steps.length - 1;
  const Icon = playing ? Pause : last ? RotateCcw : Play;
  const step = steps[index];

  useEffect(() => {
    if (!playing || last) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === steps.length - 1) setPlaying(false);
    }, stepTime);
    return () => window.clearTimeout(timer);
  }, [playing, index, last]);

  return (
    <>
      <div className={styles.scene}>
        <div className={styles.model} data-stage={step.label} aria-hidden="true">
          {[2, 1, 0].map(part => (
            <Image
              key={part}
              src={`/images/pipeline-${part}.webp`}
              alt=""
              unoptimized
              width={768}
              height={512}
            />
          ))}
        </div>
        <div className={styles.copy}>
          <span className="sr-only" role="status" aria-atomic="true">
            {step.title}. {step.evidence}. {step.detail}
          </span>
          <div className="grid" aria-hidden="true">
            {steps.map(item => (
              <div
                key={item.label}
                className="col-start-1 row-start-1"
                style={{ visibility: item === step ? undefined : 'hidden' }}
              >
                <code className="text-sm text-[color:var(--color-accent)] sm:text-base">
                  {item.evidence}
                </code>
                <p className={styles.headline}>{item.title}</p>
                <p className="max-w-[41ch] leading-relaxed text-muted-foreground lg:text-lg">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
          <Link
            className="index-link mt-5 text-sm"
            href="/blog/2026-03-03-pipelinehealer-webhook-to-pull-request"
          >
            Read the full run <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
      <div role="group" aria-label="Recorded run steps" className={styles.transport}>
        <button
          type="button"
          className={styles.play}
          aria-label={playing ? 'Pause run' : last ? 'Replay run' : 'Play run'}
          onClick={() => {
            if (last) setIndex(0);
            setPlaying(!playing);
          }}
        >
          <Icon aria-hidden="true" size={18} fill={last ? 'none' : 'currentColor'} />
        </button>
        {steps.map(({ label }, i) => (
          <button
            type="button"
            key={label}
            className={styles.seek}
            aria-pressed={index === i}
            onClick={() => {
              setPlaying(false);
              setIndex(i);
            }}
          >
            {playing && index === i && (
              <span
                aria-hidden="true"
                className={styles.elapsed}
                style={{ animationDuration: `${stepTime}ms` }}
              />
            )}
            <span aria-hidden="true" className="mr-2 hidden font-mono sm:inline">
              0{i + 1}
            </span>
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

function Capture({ view, active }: { view: typeof grafana; active: boolean }) {
  const [x, y, w, h, width, height] = view.crop;
  return (
    <div className={styles.capture} inert={!active}>
      <span className={styles.caption}>
        <strong>{view.stat}</strong> {view.detail}
      </span>
      <a
        href={view.src}
        target="_blank"
        rel="noopener noreferrer"
        className="grid gap-5 group cursor-zoom-in"
      >
        <span
          className="relative block overflow-hidden rounded-sm bg-card"
          style={{ aspectRatio: `${w} / ${h}` }}
        >
          {active && (
            <Image
              key={view.src}
              src={view.src}
              alt={view.alt}
              width={width}
              height={height}
              sizes="(max-width: 760px) 240vw, (max-width: 1200px) 140vw, 1900px"
              className="absolute max-w-none"
              style={{
                width: `${(100 * width) / w}%`,
                left: `-${(100 * x) / w}%`,
                top: `-${(100 * y) / h}%`,
              }}
            />
          )}
        </span>
        <span className="index-link text-sm group-hover:text-ring">
          Full capture <span className="sr-only">of {view.label} in a new tab</span>
          <Maximize2 aria-hidden="true" size={15} />
        </span>
      </a>
    </div>
  );
}

export default function Showcase({ project }: { project: 'PipelineHealer' | 'OKE' }) {
  const [index, setIndex] = useState(0);
  const pipeline = project === 'PipelineHealer';
  const views = pipeline ? [null, dashboard] : [grafana, argo];
  const selected = views[index];
  return (
    <div className={styles.stage} data-wide={pipeline}>
      <div role="group" aria-label={`Recorded ${project} views`} className={styles.views}>
        {views.map((view, i) => (
          <button
            type="button"
            key={view?.label ?? 'run'}
            aria-pressed={selected === view}
            onClick={() => setIndex(i)}
          >
            {view?.label ?? 'Walkthrough'}
          </button>
        ))}
        <span className="ml-auto hidden font-mono text-xs text-muted-foreground sm:block">
          {pipeline && !selected
            ? 'Recorded run'
            : pipeline
              ? '30-day capture'
              : 'Recorded deployment'}
        </span>
      </div>
      <span role="status" className="sr-only" aria-atomic="true">
        {selected ? `${selected.stat}. ${selected.detail}` : 'Walkthrough ready'}
      </span>
      {/* Reserve both views' space. Load the screenshot only when selected. */}
      <div className={styles.panels}>
        {views.map(view =>
          view ? (
            <Capture key={view.label} view={view} active={selected === view} />
          ) : (
            <div key="run" inert={!!selected}>
              <Walkthrough key={selected?.label ?? 'walkthrough'} />
            </div>
          )
        )}
      </div>
    </div>
  );
}
