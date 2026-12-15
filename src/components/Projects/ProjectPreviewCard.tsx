import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useId } from 'react';
import { LabStudy, SkillStudy, skillResults } from '@/app/home/ProjectStudies';
import { AgentPair } from '@/components/Projects/AgentPair';
import ProjectMedia from '@/components/ProjectMedia/ProjectMedia';
import { safeExternalHref } from '@/lib/url';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/project';

export function PipelineHealerFigure() {
  const metal = useId();
  return (
    <svg viewBox="0 0 560 192" aria-hidden="true" className="w-full">
      <linearGradient id={metal} x2=".45" y2="1">
        <stop stopColor="currentColor" stopOpacity=".32" />
        <stop offset=".48" stopColor="currentColor" stopOpacity=".04" />
        <stop offset=".52" stopColor="currentColor" stopOpacity=".18" />
        <stop offset="1" stopColor="currentColor" stopOpacity=".04" />
      </linearGradient>
      <g fill="none" stroke="currentColor">
        <path
          d="M18 96H542M18 86H140L184 42H268M18 106H140L184 150H268M284 42H368L412 86H542M284 150H368L412 106H542"
          strokeOpacity=".42"
        />
        <path d="M18 96H140L184 52H368L412 96H542" stroke="var(--color-accent)" strokeWidth="3" />
        <path
          d="M18 96H140L184 52H368L412 96H542"
          strokeWidth="3"
          strokeDasharray="38 560"
          className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-700 motion-safe:group-hover:[stroke-dashoffset:-520] motion-safe:group-focus-within:[stroke-dashoffset:-520]"
        />
      </g>
      {[
        'M-16 -16L16 16M-16 16L16 -16',
        'M-20 -17H20M-20 0H8M-20 17H16',
        'M-20 20V-22M-20 8Q19 8 19 -17M9 -9L19 -20L29 -9',
      ].map((glyph, i) => (
        <g
          key={glyph}
          transform={`translate(${94 + i * 186} 96) skewY(-14)`}
          stroke="currentColor"
          strokeLinejoin="round"
        >
          <path d="M-55 -55L-47 -61H53V54L45 60H-55Z" fill="var(--color-bg-primary)" />
          <path d="M-55 -55L-47 -61H53L45 -55Z" fill="currentColor" />
          <path d="M-55 -55H45V60H-55ZM45 60L53 54V-61L45 -55Z" fill={`url(#${metal})`} />
          <path
            d={glyph}
            strokeWidth="6"
            fill="none"
            stroke={i === 0 ? 'var(--color-accent)' : undefined}
          />
        </g>
      ))}
    </svg>
  );
}

function workflowStudy(slug?: string) {
  switch (slug) {
    case 'agent-core':
      return {
        label: 'Agent Core in Rocket.Chat',
        art: <AgentPair />,
        caption: 'Two assistants in one Rocket.Chat test room',
        steps: ['One engine', 'Five suggested checks', 'Seven sources'],
      };
    case 'codex-skills':
      return {
        label: 'agent-skills / procedure library',
        art: <SkillStudy illustrationOnly />,
        caption: (
          <>
            First mira-mode test · {skillResults.passed} passed,{' '}
            <span className="text-ring">{skillResults.failed} failed</span>
          </>
        ),
      };
    case 'labrig':
      return {
        label: 'labrig / single-binary Go CLI',
        art: <LabStudy illustrationOnly />,
        caption: <code>labrig up k3s --with iac</code>,
        steps: ['Launch lab VM', 'Auto-equip via mise', 'Enforce slot guardrails'],
      };
    case 'pipelinehealer':
      return {
        label: 'PipelineHealer',
        art: <PipelineHealerFigure />,
        caption: 'PipelineHealer / controlled remediation flow',
        steps: ['Failed CI run', 'Evidence and diagnosis', 'Guarded fix PR or reviewable issue'],
      };
  }
}

export function WorkflowFigure({
  slug,
  label = 'Engineering workflow',
  steps,
}: {
  slug?: string;
  label?: string;
  steps?: [string, string, string];
}) {
  const study = workflowStudy(slug);
  const flow = steps ??
    study?.steps ?? ['Read the source', 'Gather evidence', 'Verify the outcome'];
  return (
    <div className="max-w-2xl text-sm">
      {study?.art}
      <p className="mt-3 font-mono">{study?.caption ?? label}</p>
      <ol
        aria-label={study?.label ?? label}
        className="mt-3 grid grid-cols-3 gap-3 border-t border-border pt-3 text-balance"
      >
        {flow.map(step => (
          <li key={step} className="last:text-ring">
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

// Use the illustrations on the index. Console and dashboard text needs a wider frame.
export const previewImage = (project: Project) =>
  project.slug === 'pipelinehealer' || project.slug === 'agent-core'
    ? undefined
    : project.media || project.image;

const action =
  'inline-flex min-h-11 items-center gap-1 underline underline-offset-4 hover:text-ring';

export default function ProjectPreviewCard({
  project,
  priority = false,
  className,
  headingLevel = 3,
}: {
  project: Project;
  priority?: boolean;
  className?: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const href = `/projects/${encodeURIComponent(project.slug)}`;
  const source = safeExternalHref(project.source);
  const demo = project.deployment?.status === 'live' ? safeExternalHref(project.visit) : undefined;
  const image = previewImage(project);
  return (
    <article
      className={cn(
        'group grid items-center gap-4 border-t border-border py-7 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-8 md:py-9 lg:gap-16 lg:py-12',
        className
      )}
    >
      <div className="min-w-0">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-sm text-muted-foreground">
          <span className="font-medium text-ring">{project.category}</span>
          {project.slug === 'codex-skills' && <span>agent-skills</span>}
          {project.year && <span>{project.year}</span>}
          {project.deployment?.status === 'retired' && <span>Hosted demo retired</span>}
        </p>
        <Heading className="project-name mt-3 text-[clamp(1.75rem,2.85vw,2.5rem)] leading-[1.08] [overflow-wrap:anywhere]">
          <Link href={href} className="decoration-2 underline-offset-4 hover:underline">
            {project.title}
          </Link>
        </Heading>
        <p className="project-summary mt-4">{project.description}</p>
        <div className="mt-3 flex flex-wrap gap-x-6 text-sm font-medium sm:text-base">
          <Link href={href} className={cn(action, 'decoration-ring')}>
            Read case study <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          {source && (
            <a href={source} target="_blank" rel="noopener noreferrer" className={action}>
              Source
            </a>
          )}
          {demo && (
            <a href={demo} target="_blank" rel="noopener noreferrer" className={action}>
              Live demo
            </a>
          )}
        </div>
      </div>
      <figure className="min-w-0">
        <div className="relative">
          <Link href={href} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10" />
          {image ? (
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-card">
              <ProjectMedia
                src={image}
                alt={`${project.title} recorded interface`}
                fill
                sizes="(max-width: 767px) 100vw, (max-width: 1200px) 55vw, 640px"
                priority={priority}
                poster={project.image}
                fit="contain"
                className="object-contain"
              />
            </div>
          ) : (
            <WorkflowFigure slug={project.slug} label={project.title} />
          )}
        </div>
        <figcaption className="mt-3 max-w-[72ch] text-sm leading-5 text-muted-foreground">
          {project.slug === 'pipelinehealer'
            ? 'Workflow illustration. The case study includes the recorded dashboard and project evidence.'
            : project.evidenceCaption ||
              'Recorded project evidence. Open the case study for architecture, source, and context.'}
        </figcaption>
      </figure>
    </article>
  );
}
