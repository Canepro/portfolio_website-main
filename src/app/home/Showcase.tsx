'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const dashboard = {
  label: 'Dashboard',
  src: '/images/pipelinehealer-dashboard-current.png',
  alt: 'PipelineHealer recorded 141 runs and gated 51 actions in 30 days.',
};
const grafana = {
  label: 'Grafana',
  src: '/images/grafana_k8s_dashboard.png',
  alt: 'Recorded Grafana dashboard with 33 workloads and 39 pods on OKE.',
};
const argo = {
  label: 'Argo CD',
  src: '/images/ArgoCD_set-up.png',
  alt: 'Recorded Argo CD console with 10 healthy applications.',
};

// The dashboard covers a month. The walkthrough follows one published demo run.
const steps = [
  {
    label: 'Failure',
    title: 'The build stopped at npm install.',
    detail:
      'I put a version of left-pad that doesn’t exist in the demo build. The registry returned a 404.',
    evidence: 'left-pad@999.0.0',
  },
  {
    label: 'Diagnosis',
    title: 'The logs pointed to a missing version.',
    detail:
      'PipelineHealer recognised the error from the npm log. It skipped the AI call because a rule already matched.',
    evidence: 'npm ERR! 404 Not Found',
  },
  {
    label: 'Review',
    title: 'The fix went to a reviewer.',
    detail:
      'PipelineHealer removed the bad entry on a branch and opened pull request #91. It linked the diagnosis to the failed run.',
    evidence: 'fix/update-left-pad',
  },
];

function Walkthrough() {
  const [index, setIndex] = useState(0);
  const step = steps[index];
  return (
    <div className="flex flex-col justify-between gap-5 p-5 sm:p-8 lg:p-10">
      <div role="group" aria-label="Recorded run steps" className="flex gap-1 sm:gap-4">
        {steps.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === i}
            onClick={() => setIndex(i)}
            className="flex-1 border-t-2 border-input py-3 text-left text-sm font-medium text-muted-foreground hover:text-foreground aria-pressed:border-ring aria-pressed:text-foreground"
          >
            <span aria-hidden="true" className="mr-2 hidden font-mono sm:inline">
              0{i + 1}
            </span>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p className="text-balance text-xl font-semibold tracking-tight sm:text-2xl">
          {step.title}
        </p>
        <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          {step.detail}
        </p>
        <code className="mt-4 block text-sm text-[color:var(--color-accent)]">{step.evidence}</code>
      </div>
      <Link
        className="index-link self-start text-sm"
        href="/blog/2026-03-03-pipelinehealer-webhook-to-pull-request"
      >
        Read the full run <ArrowUpRight aria-hidden="true" size={16} />
      </Link>
    </div>
  );
}

export default function Showcase({ project }: { project: 'PipelineHealer' | 'OKE' }) {
  const [secondView, setSecondView] = useState(false);
  const pipeline = project === 'PipelineHealer';
  const labels = pipeline ? [dashboard.label, 'Walkthrough'] : [grafana.label, argo.label];
  const capture = pipeline ? (secondView ? null : dashboard) : secondView ? argo : grafana;
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="border-b border-border pl-4 pr-16 sm:pl-6 sm:pr-20">
        <div role="group" aria-label={`Recorded ${project} views`} className="flex gap-5">
          {labels.map((label, i) => (
            <button
              type="button"
              key={label}
              aria-pressed={secondView === (i === 1)}
              onClick={() => setSecondView(i === 1)}
              className="border-b-2 border-transparent py-3 focus-visible:outline-offset-[-2px] text-sm font-medium text-muted-foreground hover:text-foreground aria-pressed:border-ring aria-pressed:text-foreground"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {capture ? (
        <a
          href={capture.src}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open full-size ${capture.label} capture in a new tab`}
          title="Open full-size image"
          className="group relative block cursor-zoom-in focus-visible:outline-offset-[-2px]"
        >
          <span className="absolute bottom-full right-3 grid size-11 place-items-center group-hover:text-[color:var(--color-accent)] group-focus-visible:text-[color:var(--color-accent)] sm:right-5">
            <Maximize2 aria-hidden="true" size={17} />
          </span>
          <span
            className={cn(
              'relative block overflow-hidden bg-black',
              pipeline ? 'aspect-[7/5]' : 'aspect-video'
            )}
          >
            <Image
              key={capture.src}
              src={capture.src}
              alt={capture.alt}
              fill
              sizes={
                pipeline
                  ? '(min-width: 1280px) 1360px, (min-width: 900px) 100vw, 195vw'
                  : '(min-width: 1280px) 780px, (min-width: 900px) 55vw, 100vw'
              }
              // Center the evidence column of the wide capture. The expand link keeps the full image.
              className={cn(
                'object-contain',
                pipeline && 'origin-top -translate-x-[7.8%] scale-[1.95] object-top'
              )}
            />
          </span>
        </a>
      ) : (
        <Walkthrough />
      )}
    </div>
  );
}
