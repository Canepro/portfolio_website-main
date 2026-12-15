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
  alt: 'Healing throughput and reasons for holding actions for review.',
  crop: [566, 181, 930, 227, 1907, 936],
  stat: '141 runs',
  detail: 'Policy held 51 actions for review over the 30 days shown.',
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
  detail: 'Eight were in sync with Git. Argo CD could not confirm the other two.',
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

function Walkthrough() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = index === steps.length - 1;
  const Icon = playing ? Pause : last ? RotateCcw : Play;
  const step = steps[index];

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === steps.length - 1) setPlaying(false);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [playing, index]);

  return (
    <div className={styles.run}>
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
          <div className="grid" aria-live="polite" aria-atomic="true">
            {steps.map(item => (
              <div
                key={item.label}
                className="col-start-1 row-start-1"
                style={{ visibility: item === step ? 'visible' : 'hidden' }}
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
            <span aria-hidden="true" className="mr-2 hidden font-mono sm:inline">
              0{i + 1}
            </span>
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Capture({ view }: { view: typeof grafana }) {
  const [x, y, w, h, width, height] = view.crop;
  return (
    <a
      href={view.src}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Open full-size ${view.label} capture in a new tab`}
      className={styles.capture}
    >
      <span aria-live="polite" className={styles.caption}>
        <strong>{view.stat}</strong>
        {view.detail}
      </span>
      <span className="relative block overflow-hidden" style={{ aspectRatio: `${w} / ${h}` }}>
        <Image
          key={view.src}
          src={view.src}
          alt={view.alt}
          width={width}
          height={height}
          unoptimized
          className="absolute max-w-none"
          style={{
            width: `${(100 * width) / w}%`,
            left: `-${(100 * x) / w}%`,
            top: `-${(100 * y) / h}%`,
          }}
        />
      </span>
      <span className="index-link text-sm">
        Full capture <Maximize2 aria-hidden="true" size={15} />
      </span>
    </a>
  );
}

export default function Showcase({ project }: { project: 'PipelineHealer' | 'OKE' }) {
  const [secondView, setSecondView] = useState(false);
  const pipeline = project === 'PipelineHealer';
  const labels = pipeline ? ['Walkthrough', dashboard.label] : [grafana.label, argo.label];
  const capture = pipeline ? (secondView ? dashboard : null) : secondView ? argo : grafana;
  return (
    <div className={styles.stage} data-wide={pipeline}>
      <div role="group" aria-label={`Recorded ${project} views`} className={styles.views}>
        {labels.map((label, i) => (
          <button
            type="button"
            key={label}
            aria-pressed={secondView === (i === 1)}
            onClick={() => setSecondView(i === 1)}
          >
            {label}
          </button>
        ))}
        <span className="ml-auto hidden font-mono text-xs text-muted-foreground sm:block">
          {pipeline && !capture
            ? 'Recorded run'
            : pipeline
              ? '30-day capture'
              : 'Recorded deployment'}
        </span>
      </div>
      {capture ? <Capture view={capture} /> : <Walkthrough />}
    </div>
  );
}
