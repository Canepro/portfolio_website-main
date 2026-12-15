'use client';

import { ArrowRight, ArrowUpRight, Check, RotateCcw, Send } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

// These scripted examples never contact a workspace or a model.
const agents = [
  {
    handle: '@releases',
    image: '/images/agent-core.webp',
    tool: 'GitHub releases',
    task: 'Read PipelineHealer release notes.',
    question: 'What changed in PipelineHealer v0.9.0?',
    answer: 'A local Codex session can now take over a failed fix and open a pull request.',
    blocked: 'GitHub releases access is off. I can’t check the release notes.',
    source: 'Release notes',
    href: 'https://github.com/Canepro/pipelinehealer/releases/tag/v0.9.0',
  },
  {
    handle: '@docs',
    image: '/images/agent-docs.webp',
    tool: 'Documentation',
    task: 'Find answers in the Rocket.Chat guide.',
    question: 'How do I get alerts for replies to a thread?',
    answer: 'Open the thread and select the bell in its header. Select it again to stop alerts.',
    blocked: 'Documentation access is off. I can’t check the Rocket.Chat guide.',
    source: 'Follow a thread',
    href: 'https://docs.rocket.chat/docs/threads#follow-a-thread',
  },
] as const;

const initialAccess = { '@releases': true, '@docs': true };

const steps = {
  setup: {
    hint: 'Choose what each agent can read.',
    action: 'Create both agents',
    icon: ArrowRight,
  },
  ready: {
    hint: 'Both agents joined. Try these questions.',
    action: 'Ask both agents',
    icon: Send,
  },
  reply: {
    hint: 'Change access to rerun one question.',
    action: 'Start over',
    icon: RotateCcw,
  },
};

export function AgentDemo() {
  const [step, setStep] = useState<keyof typeof steps>('setup');
  const [access, setAccess] = useState(initialAccess);
  const { hint, action, icon: Icon } = steps[step];

  function advance() {
    if (step === 'setup') setStep('ready');
    else if (step === 'ready') setStep('reply');
    else {
      setAccess(initialAccess);
      setStep('setup');
    }
  }

  return (
    <div
      role="group"
      aria-label="Agent Core demo"
      className="rounded-lg bg-card px-4 sm:px-7 lg:px-10"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-border py-5 sm:flex-row sm:items-center lg:py-7">
        <div>
          <p className="flex flex-wrap items-baseline gap-x-4 font-mono text-sm">
            <span className="text-ring">#engineering</span>
            <span className="text-xs text-muted-foreground sm:text-sm">
              <span className="hidden sm:inline">Rocket.Chat · </span>Simulation
            </span>
          </p>
          <p role="status" className="mt-1 text-sm sm:text-base lg:text-lg">
            {hint}
            {step === 'reply' && (
              <span className="sr-only">
                {agents.map(
                  ({ handle }) => ` ${handle} ${access[handle] ? 'answered' : 'has no access'}.`
                )}
              </span>
            )}
          </p>
        </div>
        <Button
          type="button"
          onClick={advance}
          variant={step === 'reply' ? 'outline' : 'default'}
          className={`h-12 shrink-0 gap-3 rounded-md px-5 font-semibold focus-visible:ring-offset-2 focus-visible:ring-offset-card sm:min-w-[13rem] sm:text-base ${step === 'reply' ? 'bg-transparent' : 'bg-ring text-background hover:bg-ring/90'}`}
        >
          {action}
          <Icon size={18} aria-hidden="true" />
        </Button>
      </div>
      <div className="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
        {agents.map(agent => {
          const { handle, tool } = agent;
          const enabled = access[handle];
          return (
            <div
              key={handle}
              role="group"
              aria-label={handle}
              className="min-w-0 py-5 md:my-7 md:py-0 md:first:pr-6 md:last:pl-6 lg:my-10 lg:first:pr-10 lg:last:pl-10"
            >
              <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
                <Image
                  src={agent.image}
                  alt=""
                  width={650}
                  height={572}
                  unoptimized
                  className={`w-[32%] max-w-56 shrink-0 motion-safe:transition-[filter] motion-safe:duration-300 sm:w-[37%] ${enabled ? '' : 'grayscale brightness-75'}`}
                />
                <div className="min-w-0">
                  <p className="text-[clamp(1.625rem,3.6vw,3.5rem)] font-bold leading-tight tracking-[-.05em] [font-family:var(--font-display)]">
                    {handle}
                  </p>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={tool + ' access'}
                    className="mt-1 flex min-h-11 items-center gap-2 text-left text-sm font-medium lg:gap-3 lg:text-base"
                    onClick={() => setAccess({ ...access, [handle]: !enabled })}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 ${enabled ? 'bg-ring' : 'bg-input'}`}
                    >
                      <span
                        className={`grid size-4 place-items-center rounded-full bg-background motion-safe:transition-transform ${enabled ? 'translate-x-5' : ''}`}
                      >
                        {enabled && <Check size={12} strokeWidth={3} />}
                      </span>
                    </span>
                    {tool}
                  </button>
                </div>
              </div>
              <p className="mt-3 text-base lg:mt-5 lg:text-lg">
                {step === 'setup' ? agent.task : agent.question}
              </p>
              {step === 'reply' && (
                <p className="mt-2 max-w-[48ch] leading-relaxed text-muted-foreground lg:text-lg">
                  <span className="sr-only">{handle} </span>
                  {enabled ? agent.answer : agent.blocked}
                </p>
              )}
              {step === 'reply' && enabled && (
                <a
                  href={agent.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium underline underline-offset-4 hover:text-ring sm:text-base"
                >
                  {agent.source} <ArrowUpRight aria-hidden="true" size={16} />
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
