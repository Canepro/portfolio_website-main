'use client';

import React, { useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import ProjectMedia from '@/components/ProjectMedia/ProjectMedia';
import { ContentSection } from '@/components/layout/ContentSection';
import { PageShell } from '@/components/layout/PageShell';
import { SectionCard } from '@/components/layout/SectionCard';
import { SectionLabel } from '@/components/layout/SectionLabel';
import { Button } from '@/components/ui/button';
import { projectDetails } from '@/constants/projectDetails';
import { WorkflowFigure } from '@/components/Projects/ProjectPreviewCard';
import { proseClasses } from '@/lib/prose';
import { safeExternalHref } from '@/lib/url';
import { cn } from '@/lib/utils';
import type { Project } from '@/types/project';

export default function ProjectDetailClient({ project, slug }: { project: Project; slug: string }) {
  const fullProject = useMemo(
    () => ({ ...project, ...(projectDetails[slug] || {}) }),
    [project, slug]
  );

  useEffect(() => {
    import('@/lib/analytics')
      .then(({ analytics }) => {
        analytics.trackProjectView(project.slug, project.title);
      })
      .catch(() => {});
  }, [project.slug, project.title]);

  const heroSrc = (fullProject as Project).media || project.media || project.image;
  const heroFit = 'contain';
  const visitHref =
    project.deployment?.status === 'live' ? safeExternalHref(project.visit) : undefined;
  const sourceHref = safeExternalHref(project.source);
  const meta = [project.category, project.featured ? 'Featured' : null].filter(Boolean).join(' · ');

  const tocSections = useMemo(() => {
    const items: { id: string; label: string }[] = [{ id: 'overview', label: 'Overview' }];
    if (fullProject.impact) items.push({ id: 'impact', label: 'Outcomes' });
    if (fullProject.challenges && fullProject.solutions) {
      items.push({ id: 'challenges-and-solutions', label: 'Challenges and solutions' });
    }
    if (fullProject.technologies) items.push({ id: 'technology-stack', label: 'Technology stack' });
    return items;
  }, [fullProject]);

  const showToc = tocSections.length > 1;

  return (
    <PageShell
      width="wide"
      back={{ href: '/projects', label: 'Back to work' }}
      title={project.title}
      meta={
        meta ? (
          <p className="text-sm text-[color:var(--color-text-secondary)]">{meta}</p>
        ) : undefined
      }
    >
      <p className="mt-6 max-w-3xl text-lg leading-8 text-[color:var(--color-text-secondary)]">
        {project.description}
      </p>
      {project.deployment ? (
        <p className="mt-4 max-w-3xl text-sm leading-6 text-[color:var(--color-text-secondary)]">
          {project.deployment.note}
        </p>
      ) : null}
      <figure className="mt-10">
        {heroSrc ? (
          <div className="relative aspect-video bg-[color:var(--color-bg-secondary)]">
            <ProjectMedia
              src={heroSrc}
              alt={`${project.title} recorded evidence`}
              fill
              priority
              poster={project.image}
              fit={heroFit}
              sizes="(max-width: 1200px) 100vw, 1120px"
              className="object-contain"
            />
          </div>
        ) : (
          <WorkflowFigure
            label={
              project.slug === 'codex-skills'
                ? 'agent-skills / procedure library'
                : project.slug === 'labrig'
                  ? 'labrig / single-binary Go CLI'
                  : project.title
            }
            steps={
              project.slug === 'labrig'
                ? ['Launch lab VM', 'Auto-equip via mise', 'Enforce slot guardrails']
                : undefined
            }
          />
        )}
        <figcaption className="mt-3 max-w-3xl text-sm leading-6 text-[color:var(--color-text-secondary)]">
          {project.evidenceCaption ||
            'Recorded project evidence. The case study below describes the implementation and its limits.'}
        </figcaption>
      </figure>

      {project.tags.length ? (
        <p className="mt-4 text-sm font-medium leading-6 text-[color:var(--color-text-primary)] opacity-80">
          {project.tags.join(' · ')}
        </p>
      ) : null}

      {showToc ? (
        <nav
          aria-label="On this page"
          className="mt-8 flex flex-wrap gap-x-4 gap-y-2 border-y border-[color:var(--color-border)] py-4 text-sm"
        >
          {tocSections.map(item => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="text-[color:var(--color-text-secondary)] underline-offset-4 hover:text-[color:var(--color-text-primary)] hover:underline"
            >
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}

      <div className="mt-12 max-w-3xl space-y-12">
        <ContentSection title="Overview" id="overview">
          <div className={cn('max-w-3xl', proseClasses)}>
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {fullProject.longDescription || project.description}
            </ReactMarkdown>
          </div>
        </ContentSection>

        {fullProject.impact ? (
          <ContentSection title="Outcomes" id="impact">
            <p className="text-base leading-8 text-[color:var(--color-text-secondary)] md:text-lg">
              {fullProject.impact}
            </p>
          </ContentSection>
        ) : null}

        {fullProject.challenges && fullProject.solutions ? (
          <ContentSection title="Challenges and solutions" id="challenges-and-solutions">
            <div className="grid gap-4 md:grid-cols-2">
              <SectionCard hover={false}>
                <h3 className="text-lg font-semibold tracking-tight">Challenges</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[color:var(--color-text-secondary)]">
                  {fullProject.challenges.map((challenge, index) => (
                    <li key={index}>{challenge}</li>
                  ))}
                </ul>
              </SectionCard>
              <SectionCard hover={false}>
                <h3 className="text-lg font-semibold tracking-tight">Solutions</h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[color:var(--color-text-secondary)]">
                  {fullProject.solutions.map((solution, index) => (
                    <li key={index}>{solution}</li>
                  ))}
                </ul>
              </SectionCard>
            </div>
          </ContentSection>
        ) : null}

        {fullProject.technologies ? (
          <ContentSection title="Technology stack" id="technology-stack">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(fullProject.technologies).map(([category, techs]) => (
                <SectionCard key={category} hover={false}>
                  <SectionLabel>{category}</SectionLabel>
                  <p className="mt-2 text-sm text-[color:var(--color-text-secondary)]">
                    {techs.join(' · ')}
                  </p>
                </SectionCard>
              ))}
            </div>
          </ContentSection>
        ) : null}

        <div className="flex flex-wrap gap-3 border-t border-[color:var(--color-border)] pt-8">
          {visitHref ? (
            <Button variant="accent" asChild>
              <a href={visitHref} target="_blank" rel="noopener noreferrer">
                View live project
              </a>
            </Button>
          ) : null}
          {sourceHref ? (
            <Button variant="glass" asChild>
              <a href={sourceHref} target="_blank" rel="noopener noreferrer">
                View source code
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </PageShell>
  );
}
