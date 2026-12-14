import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import OkeShowcaseFrame from '@/app/home/OkeShowcaseFrame';
import { certifications } from '@/constants/constants';
import { profile } from '@/content/profile';
import { skillGroups } from '@/content/skills';
import { getAllBlogPostsMeta } from '@/lib/blog';
import { safeExternalHref } from '@/lib/url';

export const dynamic = 'force-static';
export const metadata: Metadata = {
  title: `${profile.name} | Site reliability and platform engineer.`,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${profile.name} | Site reliability and platform engineer.`,
  },
  twitter: {
    title: `${profile.name} | Site reliability and platform engineer.`,
  },
};

export default function HomePage() {
  const posts = getAllBlogPostsMeta().slice(0, 2);
  const coreCapabilities = skillGroups.filter(group => group.title !== 'Frontend Engineering');
  const linkedin = safeExternalHref(profile.links.linkedin);
  const certificationList = safeExternalHref(certifications[0]?.link);

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 sm:px-6 md:px-10">
      {/* Hero — faithful to Sculptural Architectural Relief Dark */}
      <section
        aria-labelledby="hero-title"
        className="grid items-center gap-8 pb-10 pt-10 md:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] md:gap-10 md:pb-12 md:pt-12 lg:gap-12"
      >
        <div>
          <h1
            id="hero-title"
            className="text-4xl font-medium leading-[1.05] tracking-[-0.035em] text-[color:var(--color-text-primary)] sm:text-5xl lg:text-[3.6rem]"
          >
            Site reliability and platform engineer.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-[color:var(--color-text-secondary)] md:text-[17px] md:leading-7">
            I build automation that diagnoses failures, fixes what is safe, and leaves evidence for
            the rest. Based in {profile.location}.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-6">
            <a
              href="#work"
              className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Explore selected work
            </a>
            <a
              href={`mailto:${profile.email}`}
              className="text-sm text-[color:var(--color-text-secondary)] underline underline-offset-4 transition-colors hover:text-[color:var(--color-text-primary)]"
            >
              {profile.email}
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md md:max-w-none">
          <div className="overflow-hidden rounded-xl bg-[#0E0E0D] dark:rounded-none dark:bg-transparent">
            <Image
              src="/images/hero-architectural-relief.webp"
              alt="Matte dark interlocking architectural relief sculpture representing layered infrastructure systems"
              width={1152}
              height={864}
              priority
              sizes="(max-width: 768px) 100vw, 560px"
              className="hero-sculpture-blend h-auto w-full scale-[1.08] object-contain"
            />
          </div>
        </div>
      </section>

      {/* Flagship systems — side-by-side real dashboards matching Option 2, plus Portable agent workflows */}
      <section
        id="work"
        aria-labelledby="work-title"
        className="border-t border-[color:var(--color-border)] pt-9 md:pt-10"
      >
        <div className="sr-only">
          <h2 id="work-title">Selected work</h2>
        </div>

        <div className="grid gap-10 md:grid-cols-2 md:gap-8 lg:gap-10">
          {/* Flagship 1: PipelineHealer */}
          <article className="flex flex-col">
            <Link
              href="/projects/pipelinehealer"
              className="group block overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-[#0b101b]"
            >
              <div className="relative aspect-[16/9] w-full bg-[#0b101b]">
                <Image
                  src="/images/pipelinehealer-dashboard-current.png"
                  alt="Recorded PipelineHealer reliability dashboard showing 141 processed runs and 51 safety-gated actions"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-contain transition-transform duration-300 group-hover:scale-[1.01]"
                />
              </div>
              <div className="flex min-h-[44px] items-center justify-between gap-2 border-t border-white/10 bg-[#121316] px-3 py-2 text-xs text-[#A39F96]">
                <span className="font-mono">Recorded 30d window</span>
                <span className="whitespace-nowrap font-mono text-[#F4F2ED]">
                  141 runs · 51 gated
                </span>
              </div>
            </Link>
            <h3 className="mt-4 text-xl font-medium tracking-tight text-[color:var(--color-text-primary)]">
              <Link
                href="/projects/pipelinehealer"
                className="transition-colors hover:underline underline-offset-4"
              >
                PipelineHealer
              </Link>
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-[color:var(--color-text-secondary)]">
              Recorded walkthrough, 141 CI runs, 51 safety-gated. Diagnoses failed GitHub Actions
              and Jenkins runs, opens a guarded fix PR when policy allows, and files a reviewable
              issue for everything else.
            </p>
            <div className="mt-3 flex flex-wrap gap-5 text-sm">
              <Link
                href="/projects/pipelinehealer"
                className="font-medium text-[color:var(--color-text-primary)] underline decoration-[color:var(--color-accent)] underline-offset-4"
              >
                Read case study
              </Link>
              <a
                href="https://github.com/Canepro/pipelinehealer"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                GitHub source
              </a>
            </div>
          </article>

          {/* Flagship 2: Observability & GitOps on OKE */}
          <article className="flex flex-col">
            <OkeShowcaseFrame />
            <h3 className="mt-4 text-xl font-medium tracking-tight text-[color:var(--color-text-primary)]">
              <Link
                href="/projects/central-observability-hub-stack"
                className="transition-colors hover:underline underline-offset-4"
              >
                Observability &amp; GitOps on OKE
              </Link>
            </h3>
            <p className="mt-1.5 text-sm leading-6 text-[color:var(--color-text-secondary)]">
              Recorded platform build, 200GB LGTM, 10 Argo CD apps. Terraform-provisioned OCI OKE
              hub managing a remote K3s spoke through Argo CD with Grafana, Loki, Tempo, Prometheus,
              and OTLP ingestion.
            </p>
            <div className="mt-3 flex flex-wrap gap-5 text-sm">
              <Link
                href="/projects/central-observability-hub-stack"
                className="font-medium text-[color:var(--color-text-primary)] underline decoration-[color:var(--color-accent)] underline-offset-4"
              >
                Read case study
              </Link>
              <Link
                href="/projects/hybrid-cloud-gitops-control-plane"
                className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                GitOps control plane
              </Link>
              <a
                href="https://github.com/Canepro/central-observability-hub-stack"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                GitHub source
              </a>
            </div>
          </article>
        </div>

        {/* Flagships 3 & 4: Portable agent workflows (agent-skills) and labrig */}
        <div className="mt-12 grid gap-8 border-t border-[color:var(--color-border)] pt-10 md:grid-cols-2 md:gap-10">
          {/* Portable agent workflows */}
          <article className="flex flex-col">
            <p className="font-mono text-xs text-[color:var(--color-text-secondary)]">
              agent-skills · reliability practice
            </p>
            <h3 className="mt-2 text-xl font-medium tracking-tight text-[color:var(--color-text-primary)]">
              <Link
                href="/projects/codex-skills"
                className="transition-colors hover:underline underline-offset-4"
              >
                Portable agent workflows
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[color:var(--color-text-secondary)]">
              Reliability engineering applied to coding agents: investigate from source, enforce
              explicit permission boundaries, check installed drift, and test rules against scripted
              scenarios.
            </p>
            <div className="mt-5 flex-1 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-secondary)] p-4 font-mono text-xs leading-6 sm:p-5">
              <p className="text-[color:var(--color-text-primary)]">
                agent-skills / scenario verification record
              </p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t border-[color:var(--color-border)] pt-3">
                <dt className="text-[color:var(--color-text-secondary)]">Baseline</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  22 scripted scenarios (2 Oct 2026)
                </dd>
                <dt className="text-[color:var(--color-text-secondary)]">First pass</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  19 passed, 3 single-sentence misses isolated
                </dd>
                <dt className="text-[color:var(--color-text-secondary)]">Controls</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  4 of 4 held (unapproved work stayed read-only)
                </dd>
                <dt className="text-[color:var(--color-text-secondary)]">Suite</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  63 scenarios, package hashes checked across hosts
                </dd>
              </dl>
            </div>
            <div className="mt-4 flex flex-wrap gap-5 text-sm">
              <Link
                href="/projects/codex-skills"
                className="font-medium text-[color:var(--color-text-primary)] underline decoration-[color:var(--color-accent)] underline-offset-4"
              >
                Read case study
              </Link>
              <a
                href="https://github.com/Canepro/agent-skills"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                GitHub source
              </a>
            </div>
          </article>

          {/* labrig */}
          <article className="flex flex-col">
            <p className="font-mono text-xs text-[color:var(--color-text-secondary)]">
              labrig · single-binary Go CLI
            </p>
            <h3 className="mt-2 text-xl font-medium tracking-tight text-[color:var(--color-text-primary)]">
              <Link
                href="/projects/labrig"
                className="transition-colors hover:underline underline-offset-4"
              >
                labrig
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-[color:var(--color-text-secondary)]">
              Zero-dependency Go CLI for launching and equipping iximiuz Labs VMs and no-admin dev
              setups across Linux, macOS, and Windows with user-space mise profiles and slot
              guardrails.
            </p>
            <div className="mt-5 flex-1 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-secondary)] p-4 font-mono text-xs leading-6 sm:p-5">
              <p className="text-[color:var(--color-text-primary)]">
                labrig / lab VM &amp; workstation bootstrap
              </p>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-t border-[color:var(--color-border)] pt-3">
                <dt className="text-[color:var(--color-text-secondary)]">Launch</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  labrig up k3s --with iac (auto-equips via SSH)
                </dd>
                <dt className="text-[color:var(--color-text-secondary)]">Profiles</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  core · k8s · dev · iac · full (no sudo, mise)
                </dd>
                <dt className="text-[color:var(--color-text-secondary)]">Guardrails</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  LABRIG_MAX_SLOTS &amp; protected session prefixes
                </dd>
                <dt className="text-[color:var(--color-text-secondary)]">Runtime</dt>
                <dd className="text-[color:var(--color-text-primary)]">
                  Zero external Go deps · embedded bootstrap.sh
                </dd>
              </dl>
            </div>
            <div className="mt-4 flex flex-wrap gap-5 text-sm">
              <Link
                href="/projects/labrig"
                className="font-medium text-[color:var(--color-text-primary)] underline decoration-[color:var(--color-accent)] underline-offset-4"
              >
                Read case study
              </Link>
              <a
                href="https://github.com/Canepro/labrig"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                GitHub source
              </a>
              <Link
                href="/projects"
                className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                All case studies
              </Link>
            </div>
          </article>
        </div>

        {/* Employer-neutral architecture pattern note (no private repo, product, or employer names) */}
        <div className="mt-10 rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-secondary)]/60 px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
            <h3 className="text-sm font-medium text-[color:var(--color-text-primary)]">
              Agent orchestration and support triage patterns
            </h3>
            <span className="font-mono text-xs text-[color:var(--color-text-secondary)]">
              Architecture practice
            </span>
          </div>
          <p className="mt-2 max-w-4xl text-sm leading-6 text-[color:var(--color-text-secondary)]">
            Beyond public repositories, I also design shared agent runtimes and support triage flows
            built around guarded tool use, read-only diagnostics, explicit human approval gates, and
            verifiable audit trails.
          </p>
        </div>
      </section>

      {/* Core capabilities — collapsed into 4 proof-backed cards + tool expander */}
      <section
        id="capabilities"
        aria-labelledby="capabilities-title"
        className="mt-16 border-t border-[color:var(--color-border)] pt-12 md:mt-20 md:pt-14"
      >
        <h2
          id="capabilities-title"
          className="text-2xl font-medium tracking-[-0.025em] text-[color:var(--color-text-primary)] md:text-3xl"
        >
          Core capabilities
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {coreCapabilities.map(group => (
            <div
              key={group.title}
              className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-secondary)] p-6"
            >
              <h3 className="text-lg font-medium text-[color:var(--color-text-primary)]">
                {group.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[color:var(--color-text-secondary)]">
                {group.description}
              </p>
              {group.evidence && group.evidence.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                  {group.evidence
                    .filter(item => !item.href.includes('signalforge'))
                    .slice(0, 3)
                    .map(item => {
                      const internal = item.href.startsWith('/');
                      const href = internal ? item.href : safeExternalHref(item.href);
                      return href ? (
                        <Link
                          key={item.href}
                          href={href}
                          {...(!internal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          className="text-[color:var(--color-text-primary)] underline decoration-[color:var(--color-accent)] underline-offset-4"
                        >
                          {item.label}
                        </Link>
                      ) : null;
                    })}
                </div>
              ) : null}
            </div>
          ))}
        </div>

        <details className="mt-6 rounded-lg border border-[color:var(--color-border)] px-5 py-3.5 text-sm">
          <summary className="cursor-pointer font-medium text-[color:var(--color-text-primary)]">
            Show full tool list
          </summary>
          <div className="mt-4 grid gap-4 border-t border-[color:var(--color-border)] pt-4 md:grid-cols-2">
            {coreCapabilities.map(group => (
              <div key={group.title}>
                <p className="font-medium text-[color:var(--color-text-primary)]">{group.title}</p>
                <p className="mt-1 text-xs leading-6 text-[color:var(--color-text-secondary)]">
                  {group.skills.map(s => s.name).join(', ')}
                </p>
              </div>
            ))}
          </div>
        </details>

        <p className="mt-4 text-xs leading-6 text-[color:var(--color-text-secondary)]">
          Also: Next.js, React, TypeScript, Tailwind CSS, and accessibility for this site and
          internal web UIs. Earlier builds including{' '}
          <Link
            href="/projects/signalforge"
            className="underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
          >
            SignalForge
          </Link>{' '}
          live in the{' '}
          <Link
            href="/systems"
            className="underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
          >
            platform archive
          </Link>
          .
        </p>
      </section>

      {/* Certifications — all 8 in compact badge row, DevOps Engineer Expert first */}
      <section
        id="certifications"
        aria-labelledby="certifications-title"
        className="mt-16 border-t border-[color:var(--color-border)] pt-12 md:mt-20 md:pt-14"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2
            id="certifications-title"
            className="text-2xl font-medium tracking-[-0.025em] text-[color:var(--color-text-primary)] md:text-3xl"
          >
            Certifications
          </h2>
          {certificationList ? (
            <a
              href={certificationList}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
            >
              Credential list on LinkedIn
            </a>
          ) : null}
        </div>

        <ul className="mt-6 flex flex-wrap gap-2.5">
          {certifications.map((cert, index) => {
            const issuedYear = cert.date.match(/\d{4}$/)?.[0];
            return (
              <li
                key={cert.name}
                className={
                  index === 0
                    ? 'inline-flex items-center gap-2 rounded-md border border-[color:var(--color-accent)] bg-[color:var(--color-bg-secondary)] px-3.5 py-2 text-sm font-medium text-[color:var(--color-text-primary)]'
                    : 'inline-flex items-center gap-2 rounded-md border border-[color:var(--color-border)] bg-[color:var(--color-bg-secondary)] px-3.5 py-2 text-sm text-[color:var(--color-text-primary)]'
                }
              >
                <span>{cert.name}</span>
                {issuedYear ? (
                  <span className="font-mono text-xs text-[color:var(--color-text-secondary)]">
                    {issuedYear}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Writing strip */}
      <section
        id="writing"
        aria-labelledby="writing-title"
        className="mt-16 border-t border-[color:var(--color-border)] pt-12 md:mt-20 md:pt-14"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2
            id="writing-title"
            className="text-2xl font-medium tracking-[-0.025em] text-[color:var(--color-text-primary)] md:text-3xl"
          >
            Writing
          </h2>
          <Link
            href="/blog"
            className="text-sm text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
          >
            All writing
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {posts.map(post => (
            <article
              key={post.slug}
              className="rounded-lg border border-[color:var(--color-border)] bg-[color:var(--color-bg-secondary)] p-6"
            >
              <time
                dateTime={post.date}
                className="font-mono text-xs text-[color:var(--color-text-secondary)]"
              >
                {post.date}
              </time>
              <h3 className="mt-2 text-lg font-medium leading-snug text-[color:var(--color-text-primary)]">
                <Link
                  href={`/blog/${encodeURIComponent(post.slug)}`}
                  className="hover:underline underline-offset-4"
                >
                  {post.title}
                </Link>
              </h3>
              <p className="mt-2.5 text-sm leading-6 text-[color:var(--color-text-secondary)]">
                {post.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="mt-16 grid gap-6 border-t border-[color:var(--color-border)] pt-12 md:mt-20 md:grid-cols-[0.75fr_1.25fr] md:gap-12 md:pt-14"
      >
        <h2
          id="contact-title"
          className="text-2xl font-medium tracking-[-0.025em] text-[color:var(--color-text-primary)] md:text-3xl"
        >
          Let&apos;s talk.
        </h2>
        <div>
          <p className="text-base leading-7 text-[color:var(--color-text-secondary)] md:text-lg md:leading-8">
            Based in {profile.location}. Open to remote or hybrid platform, SRE, and cloud
            infrastructure roles.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <a
              href={`mailto:${profile.email}`}
              className="break-all font-medium text-[color:var(--color-text-primary)] underline decoration-[color:var(--color-accent)] underline-offset-4"
            >
              {profile.email}
            </a>
            {linkedin ? (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
              >
                LinkedIn
              </a>
            ) : null}
            <a
              href="/cv/Vincent-Mogah-CV.pdf"
              download
              className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
            >
              Download CV
            </a>
            <Link
              href="/contact"
              className="text-[color:var(--color-text-secondary)] underline underline-offset-4 hover:text-[color:var(--color-text-primary)]"
            >
              Contact form
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
