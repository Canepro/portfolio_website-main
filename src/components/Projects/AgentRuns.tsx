'use client';

import { ChevronDown, ChevronRight, Clock3, MessagesSquare } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

// Summaries of separate replies in one test room. Keep account and cluster identifiers private.
const checks = [
  ['kubectl top pod', 'Check the pod’s memory and CPU use.'],
  ['kubectl top nodes', 'Compare resource use across nodes.'],
  ['kubectl logs --previous', 'Read the previous container’s logs.'],
  ['kubectl describe node', 'Check node conditions and events.'],
  ['kubectl get pod', 'Check the pod’s status and restart count.'],
];

const runs = [
  {
    name: 'Kubernetes triage',
    image: '/images/agent-core.webp',
    seconds: 12,
    headline: 'A pod kept restarting.',
    input: (
      <>
        Kubernetes reported an out-of-memory error (<code>OOMKilled</code>) and exit code{' '}
        <code>137</code>.
      </>
    ),
    reply:
      'The assistant suggested five read-only checks, a rollback option and ways to verify recovery.',
    action: 'See the five checks',
    details: (
      <>
        <p className="mb-2">Suggested commands, shown without resource names</p>
        <dl className="divide-y divide-border">
          {checks.map(([command, purpose]) => (
            <div key={command} className="grid gap-1 py-3 xl:grid-cols-[14rem_1fr]">
              <dt className="text-foreground">
                <code>{command}</code>
              </dt>
              <dd>{purpose}</dd>
            </div>
          ))}
        </dl>
      </>
    ),
  },
  {
    name: 'Log research',
    image: '/images/agent-docs.webp',
    seconds: 94,
    headline: 'One log, seven sources.',
    input: 'The question included a log file and no documentation links.',
    reply: 'A second assistant read the attachment and cited seven official Rocket.Chat pages.',
    action: 'See the source breakdown',
    details: (
      <>
        <ul className="divide-y divide-border border-y border-border text-foreground">
          <li className="flex flex-wrap justify-between gap-x-3 py-3">
            5 documentation pages <code>docs.rocket.chat</code>
          </li>
          <li className="flex flex-wrap justify-between gap-x-3 py-3">
            2 developer pages <code>developer.rocket.chat</code>
          </li>
        </ul>
        <p className="mt-3">
          All seven links opened when checked. The original log and conversation stay private.
        </p>
      </>
    ),
  },
];

export function AgentRuns() {
  const [run, select] = useState(runs[0]);

  return (
    <section
      aria-label="Agent Core field notes"
      className="rounded-lg bg-card px-4 sm:px-7 lg:px-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border py-4 text-sm sm:py-5">
        <span className="inline-flex items-center gap-2 font-medium sm:text-base">
          <MessagesSquare size={18} className="text-ring" aria-hidden="true" />
          Rocket.Chat test room
        </span>
        <span className="text-xs text-muted-foreground sm:text-sm">Real replies, summarised</span>
      </div>
      <div className="grid md:grid-cols-[39%_1fr] md:gap-8 md:py-7 lg:gap-14 lg:py-10">
        <div
          role="group"
          aria-label="Choose an assistant"
          className="grid grid-cols-2 self-start border-b border-border md:grid-cols-1 md:border-b-0 md:border-r"
        >
          {runs.map(item => (
            <Button
              key={item.name}
              type="button"
              variant="ghost"
              aria-pressed={run === item}
              onClick={() => select(item)}
              className="group h-auto min-w-0 flex-col justify-start gap-2 whitespace-normal rounded-none border-b-2 border-transparent px-1 py-4 text-balance text-base font-semibold leading-tight tracking-tight text-muted-foreground hover:text-foreground focus-visible:ring-inset aria-pressed:border-ring aria-pressed:text-foreground md:flex-row md:justify-start md:border-b-0 md:border-r-2 md:py-3 md:pr-4 md:text-left md:text-lg lg:gap-5 lg:pr-7 lg:text-2xl"
            >
              <Image
                src={item.image}
                alt=""
                width={650}
                height={572}
                unoptimized
                className="w-20 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-1 group-aria-[pressed=false]:opacity-70 sm:w-24 md:w-[34%]"
              />
              {item.name}
              <ChevronRight
                aria-hidden="true"
                className="ml-auto hidden size-5 shrink-0 group-aria-pressed:text-ring md:block"
              />
            </Button>
          ))}
        </div>
        <div className="min-w-0 self-center py-6 md:py-0">
          {/* Stack both summaries so switching assistants keeps the next link in place. */}
          <div role="status" aria-atomic="true" className="grid">
            {runs.map(item => (
              <div
                key={item.name}
                aria-hidden={item !== run}
                className="col-start-1 row-start-1 aria-hidden:invisible"
              >
                <p className="flex items-center gap-2 font-mono text-sm text-ring">
                  <Clock3 aria-hidden="true" size={16} />
                  Reported run time · {item.seconds} s
                </p>
                <p className="mt-3 text-balance text-[clamp(1.75rem,3.5vw,3.5rem)] font-bold leading-[1.05] tracking-[-.045em] [font-family:var(--font-display)]">
                  {item.headline}
                </p>
                <dl className="mt-5 grid max-w-[60ch] gap-y-1 leading-relaxed text-muted-foreground sm:grid-cols-[auto_1fr] sm:gap-x-5 sm:gap-y-3 lg:text-lg">
                  <dt className="font-medium text-foreground">Input</dt>
                  <dd>{item.input}</dd>
                  <dt className="mt-2 font-medium text-foreground sm:mt-0">Reply</dt>
                  <dd>{item.reply}</dd>
                </dl>
              </div>
            ))}
          </div>
          <details key={run.name} className="group mt-2">
            <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 font-medium underline underline-offset-4 hover:text-ring [&::-webkit-details-marker]:hidden">
              {run.action}
              <ChevronDown aria-hidden="true" size={18} className="group-open:rotate-180" />
            </summary>
            <div className="pt-2 text-sm leading-relaxed text-muted-foreground">{run.details}</div>
          </details>
        </div>
      </div>
    </section>
  );
}
