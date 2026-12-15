import Image from 'next/image';
import Link from 'next/link';
import localFont from 'next/font/local';
import type { Metadata } from 'next';
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import Showcase from '@/app/home/Showcase';
import { buttonVariants } from '@/components/ui/button';
import { certifications } from '@/constants/constants';
import { profile } from '@/content/profile';
import { skillGroups } from '@/content/skills';
import { getAllBlogPostsMeta } from '@/lib/blog';
import { cn } from '@/lib/utils';
import { safeExternalHref } from '@/lib/url';

const display = localFont({
  src: './fonts/Geist-Latin.woff2',
  weight: '100 900',
  variable: '--font-display',
  display: 'swap',
});

export const dynamic = 'force-static';
const title = `${profile.name} | Site reliability and platform engineer`;
export const metadata: Metadata = {
  title: { absolute: title },
  alternates: { canonical: '/' },
};

function ProjectLinks({ slug, repo }: { slug: string; repo: string }) {
  const source = safeExternalHref(`https://github.com/Canepro/${repo}`);
  return (
    <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
      <Link className="index-link" href={`/projects/${encodeURIComponent(slug)}`}>
        Case study <ArrowUpRight aria-hidden="true" size={17} />
      </Link>
      {source && (
        <a className="index-link" href={source} target="_blank" rel="noopener noreferrer">
          Source <ArrowUpRight aria-hidden="true" size={17} />
        </a>
      )}
    </div>
  );
}

function ProjectTitle({
  number,
  slug,
  children,
}: {
  number: string;
  slug: string;
  children: React.ReactNode;
}) {
  return (
    <h3 className="project-name">
      <span
        aria-hidden="true"
        className="mb-3 block font-mono text-base font-semibold tracking-normal text-[color:var(--color-accent)]"
      >
        {number}
      </span>
      <Link
        href={`/projects/${encodeURIComponent(slug)}`}
        className="hover:underline decoration-2 underline-offset-4"
      >
        {children}
      </Link>
    </h3>
  );
}

function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-20 border-t border-input">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pt-8 md:pt-10">
        <h2 id="work-title">Selected work</h2>
        <Link className="index-link" href="/projects">
          All projects <ArrowUpRight aria-hidden="true" size={18} />
        </Link>
      </div>
      <article className="featured-work">
        <div>
          <ProjectTitle number="01" slug="pipelinehealer">
            PipelineHealer
          </ProjectTitle>
          <p className="project-summary">
            I built PipelineHealer to diagnose failed GitHub Actions and Jenkins builds. It opens a
            fix for review when policy allows. Otherwise it files an issue with the evidence.
          </p>
          <p className="mt-5 text-sm text-muted-foreground">Recorded over 30 days</p>
          <dl className="mt-2 flex gap-8">
            <div>
              <dt className="sr-only">Runs processed</dt>
              <dd>
                <strong className="work-stat">141</strong> runs
              </dd>
            </div>
            <div>
              <dt className="sr-only">Actions held by policy</dt>
              <dd>
                <strong className="work-stat">51</strong> gated
              </dd>
            </div>
          </dl>
          <ProjectLinks slug="pipelinehealer" repo="pipelinehealer" />
        </div>
        <Showcase project="PipelineHealer" />
      </article>
      <article className="featured-work border-t border-border">
        <div>
          <ProjectTitle number="02" slug="central-observability-hub-stack">
            Observability &amp; GitOps on OKE
          </ProjectTitle>
          <p className="project-summary">
            I used Terraform to build a Kubernetes hub on Oracle Cloud and Argo CD to manage two
            clusters from Git. The hub collected metrics, logs and traces in one place.
          </p>
          <p className="mt-5 text-sm text-muted-foreground">
            Recorded deployment · 10 Argo CD applications
          </p>
          <ProjectLinks
            slug="central-observability-hub-stack"
            repo="central-observability-hub-stack"
          />
          <Link className="index-link mt-4" href="/projects/hybrid-cloud-gitops-control-plane">
            GitOps control plane <ArrowUpRight aria-hidden="true" size={17} />
          </Link>
        </div>
        <Showcase project="OKE" />
      </article>
      <div className="work-pair">
        <article className="flex flex-col">
          <ProjectTitle number="03" slug="codex-skills">
            agent-skills
          </ProjectTitle>
          <p className="project-summary mb-6">
            I keep my coding agents’ instructions in one place. When I tested one skill, mira-mode,
            three failures each came down to a single sentence.
          </p>
          <figure className="mt-auto">
            <div aria-hidden="true" className="flex h-10 gap-[1.1%]">
              {Array.from({ length: 22 }, (_, i) => (
                <span className={i < 19 ? 'flex-1 bg-foreground' : 'flex-1 bg-ring'} key={i} />
              ))}
            </div>
            <figcaption className="mt-3 text-sm text-muted-foreground">
              <Link
                className="underline underline-offset-4 hover:text-foreground"
                href="/blog/2026-10-02-testing-a-skill-against-real-runs"
              >
                mira-mode test
              </Link>{' '}
              · 19 passed, 3 failed out of 22 scenarios
            </figcaption>
          </figure>
          <ProjectLinks slug="codex-skills" repo="agent-skills" />
        </article>
        <article className="flex flex-col">
          <ProjectTitle number="04" slug="labrig">
            labrig
          </ProjectTitle>
          <p className="project-summary mb-6">
            I built a Go command-line tool to set up a fresh lab VM or workstation. It installs the
            tools I need without admin rights and protects running labs.
          </p>
          <div className="mt-auto">
            <code className="flex min-h-10 items-center gap-3 text-base font-medium sm:text-xl">
              <span aria-hidden="true" className="text-[color:var(--color-accent)]">
                $
              </span>
              labrig up k3s --with iac
            </code>
            <p className="mt-3 text-sm text-muted-foreground">
              Tool profiles for Linux, macOS and Windows
            </p>
          </div>
          <ProjectLinks slug="labrig" repo="labrig" />
        </article>
      </div>
      <aside className="flex items-start gap-4 border-t border-border py-8 sm:gap-6">
        <ArrowRight aria-hidden="true" className="mt-1 shrink-0 text-[color:var(--color-accent)]" />
        <div>
          <h3 className="text-lg font-semibold tracking-tight sm:text-xl">
            Agent orchestration and support triage patterns
          </h3>
          <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">
            I design agents that start triage with read-only checks. A person approves changes, and
            the agent records which tools it used and what it verified.
          </p>
        </div>
      </aside>
    </section>
  );
}

function Experience() {
  const groups = skillGroups.filter(group => group.title !== 'Frontend Engineering');
  const credentialList = safeExternalHref(certifications[0]?.link);
  return (
    <div className="work-pair">
      <section id="capabilities" aria-labelledby="capabilities-title">
        <h2 id="capabilities-title">Capabilities</h2>
        <div className="my-7 grid gap-5">
          {groups.map(group => (
            <div key={group.title}>
              <h3 className="text-lg font-semibold tracking-tight">{group.title}</h3>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                {group.evidence
                  ?.filter(item => !item.href.includes('signalforge'))
                  .slice(0, 3)
                  .map(item => {
                    const internal = item.href.startsWith('/');
                    const href = internal ? item.href : safeExternalHref(item.href);
                    return href ? (
                      <Link
                        className="underline underline-offset-4 hover:text-foreground"
                        key={item.href}
                        href={href}
                        target={internal ? undefined : '_blank'}
                        rel={internal ? undefined : 'noopener noreferrer'}
                      >
                        {item.label}
                      </Link>
                    ) : null;
                  })}
              </div>
            </div>
          ))}
        </div>
        <details className="border-t border-border">
          <summary className="cursor-pointer pt-4 font-medium">Full tool list</summary>
          {skillGroups.map(group => (
            <div key={group.title} className="mt-4 text-sm leading-relaxed">
              <p className="font-semibold">{group.title}</p>
              <p className="text-muted-foreground">{group.skills.map(s => s.name).join(', ')}</p>
            </div>
          ))}
          <p className="mt-4">
            More work in{' '}
            <Link className="underline" href="/projects/signalforge">
              SignalForge
            </Link>{' '}
            and the{' '}
            <Link className="underline" href="/systems">
              platform archive
            </Link>
            .
          </p>
        </details>
      </section>
      <section id="certifications" aria-labelledby="certifications-title">
        <h2 id="certifications-title">Certifications</h2>
        <ul className="my-5 divide-y divide-border">
          {certifications.map(cert => (
            <li
              key={cert.name}
              className="flex items-baseline justify-between gap-4 py-2.5 first:font-semibold"
            >
              <span>{cert.name}</span>
              <span className="font-mono text-sm text-muted-foreground">
                {cert.date.match(/\d{4}$/)?.[0]}
              </span>
            </li>
          ))}
        </ul>
        {credentialList && (
          <a className="index-link" href={credentialList} target="_blank" rel="noopener noreferrer">
            Credentials on LinkedIn <ArrowUpRight aria-hidden="true" size={17} />
          </a>
        )}
      </section>
    </div>
  );
}

export default function HomePage() {
  const posts = getAllBlogPostsMeta().slice(0, 2);
  const linkedin = safeExternalHref(profile.links.linkedin);
  return (
    <div className={`site-frame portfolio-index ${display.variable}`}>
      <section className="cover" aria-labelledby="hero-title">
        <div className="relative z-10">
          <h1 id="hero-title" className="signature">
            {profile.name}
            <span aria-hidden="true" />
          </h1>
          <p className="cover-role">Site reliability and platform engineer</p>
          <p className="mt-2 flex items-center gap-2 text-muted-foreground md:text-lg">
            <MapPin size={18} aria-hidden="true" />
            {profile.location}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-8 xl:gap-x-8">
            <a
              className={cn(
                buttonVariants(),
                'group h-12 gap-3 rounded-sm px-5 text-base font-semibold xl:h-14 xl:px-6 xl:text-lg'
              )}
              href="#work"
            >
              Selected work{' '}
              <ArrowDown
                aria-hidden="true"
                size={20}
                className="motion-safe:transition-transform motion-safe:group-hover:translate-y-1"
              />
            </a>
            <a
              className="index-link hidden min-[480px]:inline-flex md:hidden min-[1080px]:inline-flex"
              href={`mailto:${profile.email}`}
            >
              {profile.email} <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          </div>
        </div>
        <div className="cover-art" aria-hidden="true">
          <Image
            src="/images/vincent-v.webp"
            alt=""
            width={1402}
            height={1122}
            priority
            unoptimized
            className="hidden w-full dark:block"
          />
          <Image
            src="/images/vincent-v-light.webp"
            alt=""
            width={1402}
            height={1122}
            unoptimized
            className="w-full dark:hidden"
          />
        </div>
      </section>
      <SelectedWork />
      <Experience />
      <section
        id="writing"
        aria-labelledby="writing-title"
        className="border-y border-border py-10 lg:py-14"
      >
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="writing-title">Writing</h2>
          <Link href="/blog" className="index-link">
            All writing <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </div>
        {posts.map(post => (
          <article key={post.slug}>
            <Link
              href={`/blog/${encodeURIComponent(post.slug)}`}
              className="group grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 border-t border-border py-6 md:grid-cols-[10rem_1fr_auto]"
            >
              <time dateTime={post.date} className="font-mono text-sm text-muted-foreground">
                {post.date}
              </time>
              <h3 className="col-start-1 text-xl font-medium leading-tight tracking-tight group-hover:underline md:col-start-2 md:text-2xl">
                {post.title}
              </h3>
              <ArrowUpRight
                className="col-start-2 row-span-2 row-start-1 text-[color:var(--color-accent)] motion-safe:transition-transform motion-safe:group-hover:translate-x-1 md:col-start-3 md:row-span-1"
                aria-hidden="true"
              />
            </Link>
          </article>
        ))}
      </section>
      <section id="contact" aria-labelledby="contact-title" className="py-14 md:py-20">
        <h2 id="contact-title" className="signature">
          Let&apos;s talk
          <span aria-hidden="true" />
        </h2>
        <div className="mt-8 flex flex-wrap gap-x-8 gap-y-5 md:text-lg">
          <a href={`mailto:${profile.email}`} className="index-link">
            {profile.email} <ArrowUpRight aria-hidden="true" size={18} />
          </a>
          <a href="/cv/Vincent-Mogah-CV.pdf" download className="index-link">
            Download CV <ArrowDown aria-hidden="true" size={18} />
          </a>
          {linkedin && (
            <a className="index-link" href={linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          )}
          <Link className="index-link" href="/contact">
            Contact form <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}
