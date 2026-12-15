'use client';

import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';

import { PageShell } from '@/components/layout/PageShell';
import { SectionCard } from '@/components/layout/SectionCard';
import type { BlogPostMeta } from '@/lib/blog';

type TagCount = { tag: string; count: number };

export default function BlogIndexClient({
  posts,
  tags,
}: {
  posts: BlogPostMeta[];
  tags: TagCount[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTag = searchParams?.get('tag') ?? 'all';
  const [selectedTag, setSelectedTag] = useState(activeTag);

  useEffect(() => {
    setSelectedTag(searchParams?.get('tag') ?? 'all');
  }, [searchParams]);

  const filteredPosts = useMemo(() => {
    if (selectedTag === 'all') return posts;
    return posts.filter(p => p.tags?.includes(selectedTag));
  }, [posts, selectedTag]);

  const setTag = (tag: string) => {
    setSelectedTag(tag);
    const params = new URLSearchParams();
    if (tag !== 'all') params.set('tag', tag);
    const qs = params.toString();
    router.replace(qs ? `/blog?${qs}` : '/blog', { scroll: false });
  };

  return (
    <PageShell
      title="Writing"
      description="Implementation notes, engineering decisions, and things that broke along the way."
      back={{ href: '/', label: 'Back home' }}
    >
      {tags.length > 0 ? (
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <label htmlFor="writing-topic" className="text-sm">
            Topic
          </label>
          <select
            id="writing-topic"
            value={selectedTag}
            onChange={e => setTag(e.target.value)}
            className="min-h-11 max-w-full rounded border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="all">All writing ({posts.length})</option>
            {tags.map(({ tag, count }) => (
              <option key={tag} value={tag}>
                {tag} ({count})
              </option>
            ))}
            {selectedTag !== 'all' && !tags.some(t => t.tag === selectedTag) ? (
              <option value={selectedTag}>{selectedTag}</option>
            ) : null}
          </select>
          <p className="text-sm text-[color:var(--color-text-secondary)]" aria-live="polite">
            {filteredPosts.length} {filteredPosts.length === 1 ? 'article' : 'articles'}
          </p>
        </div>
      ) : null}

      <div className="mt-6">
        {filteredPosts.length === 0 ? (
          <SectionCard hover={false}>
            <p className="text-[color:var(--color-text-secondary)]">
              No posts match this tag.{' '}
              <button
                type="button"
                onClick={() => setTag('all')}
                className="underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                Show all posts
              </button>
            </p>
          </SectionCard>
        ) : (
          filteredPosts.map(p => (
            <article
              key={p.slug}
              className="group relative grid items-baseline gap-2 border-t border-border py-7 md:grid-cols-[9rem_1fr_auto] md:gap-6 lg:py-10"
            >
              <time className="font-mono text-sm text-muted-foreground" dateTime={p.date}>
                {p.date}
              </time>
              <div className="max-w-3xl">
                <h2 className="story-title">
                  <Link
                    href={`/blog/${encodeURIComponent(p.slug)}`}
                    className="after:absolute after:inset-0 group-hover:underline"
                  >
                    {p.title}
                  </Link>
                </h2>
                {p.description && (
                  <p className="mt-3 max-w-[65ch] leading-7 text-muted-foreground">
                    {p.description}
                  </p>
                )}
                {!!p.tags?.length && (
                  <p className="mt-3 text-sm font-medium leading-6">{p.tags.join(' · ')}</p>
                )}
              </div>
              <ArrowUpRight
                className="absolute right-0 top-6 text-ring motion-safe:transition-transform motion-safe:group-hover:translate-x-1 md:static"
                aria-hidden="true"
              />
            </article>
          ))
        )}
      </div>
    </PageShell>
  );
}
