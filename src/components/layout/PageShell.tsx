import Link from 'next/link';

import { SectionLabel } from '@/components/layout/SectionLabel';
import { cn } from '@/lib/utils';

type PageShellProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  back?: { href: string; label: string };
  meta?: React.ReactNode;
  children: React.ReactNode;
  width?: 'narrow' | 'wide';
  className?: string;
};

export function PageShell({
  eyebrow,
  title,
  description,
  back,
  meta,
  children,
  width = 'wide',
  className,
}: PageShellProps) {
  const compactTitle = title.length <= 10;

  return (
    <div className={cn('site-frame py-10 md:py-14', className)}>
      <div className={cn('mx-auto', width === 'narrow' && 'max-w-3xl')}>
        {(back || meta) && (
          <div className="flex flex-wrap items-center justify-between gap-4">
            {back ? (
              <Link
                href={back.href}
                className="text-sm text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                {back.label}
              </Link>
            ) : (
              <span />
            )}
            {meta}
          </div>
        )}

        <header className={cn(back || meta ? 'mt-6' : undefined)}>
          {eyebrow ? <SectionLabel className="mt-0">{eyebrow}</SectionLabel> : null}
          <h1
            className={cn(
              'page-title',
              compactTitle && 'short-title',
              eyebrow ? 'mt-4' : undefined
            )}
          >
            {title}
          </h1>
          {description ? (
            <p className="mt-5 max-w-3xl text-muted-foreground leading-7 md:text-lg">
              {description}
            </p>
          ) : null}
        </header>

        {children}
      </div>
    </div>
  );
}

export function PageSection({
  id,
  children,
  className,
  spacing = 'default',
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
  spacing?: 'none' | 'default';
}) {
  return (
    <section
      id={id}
      className={cn('mx-auto max-w-6xl scroll-mt-24', spacing === 'default' && 'mt-16', className)}
    >
      {children}
    </section>
  );
}
