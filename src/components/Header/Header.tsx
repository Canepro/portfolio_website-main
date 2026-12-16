'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Mail, Menu, X } from 'lucide-react';
import SimpleThemeToggle from '@/components/ThemeToggle/SimpleThemeToggle';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { profile } from '@/content/profile';

const nav = [
  { href: '/projects', label: 'Work' },
  { href: '/blog', label: 'Writing' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const pathname = usePathname() ?? '';
  const [open, setOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => {
      if (media.matches) setOpen(false);
    };
    media.addEventListener('change', closeOnDesktop);
    return () => media.removeEventListener('change', closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open || !panelRef.current) return;
    const panel = panelRef.current;
    const opener = openerRef.current;
    const previousOverflow = document.body.style.overflow;
    const backgrounds = [
      ...Array.from(document.querySelectorAll<HTMLElement>('main, footer, a[href="#content"]')),
      ...(barRef.current ? [barRef.current] : []),
    ];
    const wasInert = backgrounds.map(el => el.inert);
    backgrounds.forEach(el => {
      el.inert = true;
    });
    document.body.style.overflow = 'hidden';
    document.body.classList.add('mobile-nav-open');
    const controls = () =>
      Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
    controls()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
      }
      if (event.key !== 'Tab') return;
      const items = controls();
      const first = items[0];
      const last = items[items.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first || !panel.contains(document.activeElement))
      ) {
        event.preventDefault();
        last?.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last || !panel.contains(document.activeElement))
      ) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      document.body.classList.remove('mobile-nav-open');
      backgrounds.forEach((el, i) => {
        el.inert = wasInert[i];
      });
      opener?.focus();
    };
  }, [open]);

  const links = (mobile = false) =>
    nav.map(item => {
      const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={mobile ? () => setOpen(false) : undefined}
          aria-current={active ? 'page' : undefined}
          className={cn(
            mobile
              ? 'border-b border-[color:var(--color-border)] py-5 text-2xl'
              : 'px-1 py-2 font-medium transition-colors',
            active
              ? 'font-medium underline decoration-[color:var(--color-accent)] decoration-2 underline-offset-8'
              : 'hover:text-[color:var(--color-accent)]'
          )}
        >
          {item.label}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-50 bg-background">
      <div ref={barRef} className="site-frame flex h-16 items-center justify-between gap-3 md:h-20">
        <Link href="/" className="inline-flex min-h-11 items-center" aria-label={profile.name}>
          <svg aria-hidden="true" viewBox="0 0 70 28" fill="currentColor" className="w-12 md:w-14">
            <path d="M0 0h9l7 18-6 7.5zM11 28 33 0h10L21 28zM36 12l8-10v14l-8 10zm1 16L59 0h10L47 28zM61 12l8-10v26h-8z" />
          </svg>
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          <nav className="hidden items-center mr-3 gap-4 md:flex lg:gap-8" aria-label="Primary">
            {links()}
            <a
              href="/cv/Vincent-Mogah-CV.pdf"
              download
              className="inline-flex items-center gap-1 py-2 font-medium hover:text-[color:var(--color-accent)]"
            >
              Download CV <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          </nav>

          <a
            href={`mailto:${profile.email}`}
            aria-label="Email Vincent"
            title="Email Vincent"
            className="grid size-11 shrink-0 place-items-center hover:text-[color:var(--color-accent)]"
          >
            <Mail aria-hidden="true" size={20} strokeWidth={1.6} />
          </a>

          <SimpleThemeToggle className="h-11 w-11 rounded-md border-transparent bg-transparent text-foreground hover:bg-secondary [&_svg]:size-5" />

          <Button
            ref={openerRef}
            type="button"
            variant="ghost"
            size="icon"
            className="h-11 w-11 rounded-md hover:bg-[color:var(--color-bg-secondary)] md:hidden"
            aria-label="Open menu"
            aria-controls="mobile-menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <div
            ref={panelRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-title"
            className="absolute inset-y-0 right-0 flex w-[88vw] max-w-sm flex-col bg-[color:var(--color-bg-primary)] px-6 py-5 shadow-lg"
          >
            <div className="flex items-center justify-between">
              <h2 id="menu-title" className="text-sm font-medium">
                Navigation
              </h2>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="hover:bg-[color:var(--color-bg-secondary)]"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            <nav aria-label="Mobile" className="mt-7 flex flex-col">
              {links(true)}
              <a
                href="/cv/Vincent-Mogah-CV.pdf"
                download
                onClick={() => setOpen(false)}
                className="border-b border-[color:var(--color-border)] py-5 text-2xl text-[color:var(--color-text-secondary)]"
              >
                Download CV
              </a>
            </nav>
            <Link
              href="/systems"
              className="mt-8 text-sm underline underline-offset-4"
              onClick={() => setOpen(false)}
            >
              Platform archive
            </Link>
            <p className="mt-auto text-sm text-[color:var(--color-text-secondary)]">
              Site reliability and guarded automation.
            </p>
          </div>
        </div>
      ) : null}
    </header>
  );
}
