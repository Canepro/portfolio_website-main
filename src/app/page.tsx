import Link from 'next/link';
import { SkillStudy, LabStudy } from '@/app/home/ProjectStudies';
import type { Metadata } from 'next';
import { ArrowDown, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react';
import InteractiveV from '@/app/home/InteractiveV';
import Showcase from '@/app/home/Showcase';
import { AgentDemo } from '@/components/Projects/AgentDemo';
import { buttonVariants } from '@/components/ui/button';
import { certifications } from '@/constants/constants';
import { profile } from '@/content/profile';
import { skillGroups } from '@/content/skills';
import { getAllBlogPostsMeta } from '@/lib/blog';
import { cn } from '@/lib/utils';
import { safeExternalHref } from '@/lib/url';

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
      <article className="py-10 lg:py-14">
        <div className="mb-7 grid gap-5 md:grid-cols-[42%_1fr] md:items-end md:gap-12 lg:mb-10">
          <div>
            <ProjectTitle number="01" slug="agent-core">
              Agent Core
            </ProjectTitle>
            <ProjectLinks slug="agent-core" repo="agent-core" />
          </div>
          <p className="project-summary mt-0 max-w-[60ch]">
            I built Agent Core so admins can create specialist AI assistants inside Rocket.Chat.
            Each assistant gets its own account, rooms, tools and daily budget. You can change one
            while the others keep working.
          </p>
        </div>
        <AgentDemo />
        <Link href="/projects/agent-core#lab" className="index-link mt-4 min-h-11">
          Watch the lab recording <ArrowUpRight aria-hidden="true" size={17} />
        </Link>
      </article>
      <article className="border-t border-border py-10 lg:py-14">
        <div className="mb-7 grid gap-5 md:grid-cols-[42%_1fr] md:items-end md:gap-12 lg:mb-10">
          <div>
            <ProjectTitle number="02" slug="pipelinehealer">
              PipelineHealer
            </ProjectTitle>
            <ProjectLinks slug="pipelinehealer" repo="pipelinehealer" />
          </div>
          <p className="project-summary mt-0 max-w-[60ch]">
            I built PipelineHealer to diagnose failed GitHub Actions and Jenkins builds. It opens a
            fix for review when policy allows. Otherwise it files an issue with the evidence.
          </p>
        </div>
        <Showcase project="PipelineHealer" />
      </article>
      <article className="featured-work border-t border-border">
        <div>
          <ProjectTitle number="03" slug="central-observability-hub-stack">
            Observability &amp; GitOps on OKE
          </ProjectTitle>
          <p className="project-summary">
            I used Terraform to build a Kubernetes hub on Oracle Cloud and Argo CD to manage two
            clusters from Git. The hub collected metrics, logs and traces in one place.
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
          <ProjectTitle number="04" slug="codex-skills">
            agent-skills
          </ProjectTitle>
          <p className="project-summary mb-6">
            I keep my coding agents’ instructions in one place. When I tested one skill, mira-mode,
            three failures each came down to a single sentence.
          </p>
          <SkillStudy />
          <ProjectLinks slug="codex-skills" repo="agent-skills" />
        </article>
        <article className="flex flex-col">
          <ProjectTitle number="05" slug="labrig">
            labrig
          </ProjectTitle>
          <p className="project-summary mb-6">
            I built a Go command-line tool to set up a fresh lab VM or workstation. It installs the
            tools I need without admin rights and protects running labs.
          </p>
          <LabStudy />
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
            the agent records which tools it used and what it verified.{' '}
            <Link
              className="underline underline-offset-4 hover:text-foreground"
              href="/projects/agent-core"
            >
              See how Agent Core keeps assistants separate
            </Link>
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
        <div className="my-6 divide-y divide-border">
          {groups.map(group => (
            <div key={group.title} className="py-4 first:pt-1 last:pb-0">
              <h3 className="text-lg font-semibold tracking-tight">{group.title}</h3>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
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
          <summary className="cursor-pointer py-4 font-medium marker:text-ring hover:text-ring">
            Full tool list
          </summary>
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
    <div className="site-frame portfolio-index">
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
          <p className="mt-4 max-w-[36ch] text-balance leading-relaxed text-muted-foreground lg:text-lg">
            I build automation that knows when to act and when to ask.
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
        <InteractiveV />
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
              <h3 className="col-start-1 story-title group-hover:underline md:col-start-2">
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
      <section id="contact" aria-labelledby="contact-title" className="relative py-14 md:py-24">
        <a href="#content" className="return-mark" aria-label="Back to top">
          <svg
            viewBox="0 0 200 108"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            {Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                d="M8 94 100 10 192 94"
                transform={`translate(0 ${i * 6}) scale(1 ${1 - i / 15})`}
              />
            ))}
          </svg>
        </a>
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
