'use client';

import { Search, X } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { memo, useEffect, useState } from 'react';

import { PageShell } from '@/components/layout/PageShell';
import ProjectCard from '@/components/Projects/ProjectCard';
import { previewImage } from '@/components/Projects/ProjectPreviewCard';
import { Input } from '@/components/ui/input';
import { projectCategories, projects } from '@/constants/constants';
import type { Project } from '@/types/project';

const Entry = memo(ProjectCard);

function hasLiveDemo(project: Project): boolean {
  if (project.deployment?.status !== 'live') return false;
  if (typeof project.visit !== 'string') return false;
  if (!/^https?:\/\//i.test(project.visit)) return false;
  if (/github\.com/i.test(project.visit)) return false;
  if (typeof project.source === 'string' && project.visit === project.source) return false;
  return true;
}

function makeIndex(items: Project[]) {
  const categories = projectCategories.map(category => ({
    ...category,
    count:
      category.value === 'all'
        ? items.length
        : items.filter(p => p.category === category.value).length,
  }));
  const entries = items.map(project => {
    const repo = project.source?.match(/^https:\/\/github\.com\/[^/]+\/([^/?#]+)/i)?.[1];
    const terms = [project.title, project.description, repo, ...project.tags]
      .join('\n')
      .toLowerCase();
    return { project, terms };
  });
  return { entries, categories };
}

const all = makeIndex(projects);
const live = makeIndex(projects.filter(hasLiveDemo));

export default function ProjectsPageClient() {
  const params = useSearchParams();
  // The static HTML is the complete index, including on filtered deep links.
  // Apply the URL after hydration so the first render matches the server.
  const [liveOnly, setLiveOnly] = useState(false);
  const [categoryValue, setCategoryValue] = useState('all');
  const [search, setSearch] = useState('');
  const { entries, categories } = liveOnly ? live : all;
  const category = categories.find(c => c.value === categoryValue) ?? categories[0];
  // Keep an empty category visible while a shared link selects it.
  const visibleCategories = categories.filter(
    c => c.count > 0 || c.value === 'all' || c === category
  );

  useEffect(() => {
    setLiveOnly(params?.get('mode') === 'live');
    setCategoryValue(params?.get('category') ?? 'all');
    const query = params?.get('q') ?? '';
    // A trailing space belongs to the input, not the URL.
    setSearch(current => (current.trim() === query ? current : query));
  }, [params]);

  function updateFilters(query: string, value: string) {
    setCategoryValue(value);
    setSearch(query);
    const next = new URLSearchParams();
    if (liveOnly) next.set('mode', 'live');
    if (value !== 'all') next.set('category', value);
    if (query.trim()) next.set('q', query.trim());
    const qs = next.toString();
    // Keep typing local so navigation responses cannot overwrite newer input.
    window.history.replaceState(null, '', qs ? `/projects?${qs}` : '/projects');
  }

  const term = search.trim().toLowerCase();
  const results = entries
    .filter(
      ({ project, terms }) =>
        (category.value === 'all' || project.category === category.value) && terms.includes(term)
    )
    .map(({ project }) => project);
  const firstImage = results.find(previewImage);
  const filtered = term !== '' || category.value !== 'all';

  return (
    <PageShell
      displayTitle
      title="Work"
      description="Agent workflows, CI remediation, infrastructure diagnostics, and earlier platform work."
    >
      {liveOnly && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 text-sm text-muted-foreground">
          <span>
            Showing <strong className="font-semibold text-foreground">live demos</strong> only
          </span>
          <Link href="/projects" className="py-3 underline underline-offset-4 hover:text-ring">
            Show all
          </Link>
        </div>
      )}
      <div className="mt-7 grid items-center gap-2 md:grid-cols-[minmax(0,1fr)_auto] md:gap-8 lg:mt-10">
        <div className="relative max-w-lg">
          <Search
            aria-hidden="true"
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            id="projects-search"
            type="text"
            aria-label="Search projects"
            placeholder="Search by project or stack"
            value={search}
            onChange={event => updateFilters(event.target.value, category.value)}
            className="h-11 pl-11 text-base"
          />
        </div>
        <div
          role="group"
          aria-label="Browse by category"
          className="flex flex-wrap justify-between gap-x-2 sm:justify-start sm:gap-x-6 lg:gap-x-8"
        >
          {visibleCategories.map(({ value, label, count }) => (
            <button
              key={value}
              type="button"
              onClick={() => updateFilters(search, value)}
              aria-pressed={category.value === value}
              className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 border-b-2 border-transparent text-sm font-medium text-muted-foreground hover:text-foreground aria-pressed:border-ring aria-pressed:text-foreground"
            >
              {label}
              <span className="font-mono text-xs tabular-nums max-[369px]:sr-only">{count}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 text-sm text-muted-foreground">
        <p role="status" aria-atomic="true">
          <span className="font-mono tabular-nums text-foreground">{results.length}</span> result
          {results.length === 1 ? '' : 's'}
          <span className="sr-only">
            {' '}
            · Category: {category.label}
            {term && ` · Search: ${search}`}
          </span>
        </p>
        {filtered && (
          <button
            type="button"
            onClick={() => updateFilters('', 'all')}
            className="flex min-h-11 items-center gap-1.5 underline underline-offset-4 hover:text-ring"
          >
            <X size={15} aria-hidden="true" /> Clear filters
          </button>
        )}
      </div>

      {results.length ? (
        results.map(project => (
          <Entry key={project.id} project={project} priority={project === firstImage} />
        ))
      ) : (
        <div className="border-t border-border py-10">
          <h2 className="text-xl font-semibold">
            {liveOnly ? 'No hosted demos currently available' : 'No projects found'}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {liveOnly
              ? 'The hosted environments have been retired. Source and recorded evidence remain in the case studies.'
              : 'Try adjusting your search or filters.'}
          </p>
        </div>
      )}
    </PageShell>
  );
}
