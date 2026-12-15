'use client';

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  GitBranch,
  RotateCcw,
  Send,
  UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { AgentPair } from './AgentPair';

// Scripted examples based on public sources. The simulation never contacts a workspace or model.
const agents = [
  {
    name: 'Releases',
    icon: GitBranch,
    room: 'engineering',
    task: 'Summarise changes in a PipelineHealer release.',
    tool: 'GitHub releases',
    question: 'What changed in PipelineHealer v0.9.0?',
    progress: 'Reading the v0.9.0 release notes…',
    answer:
      'If a fix fails, PipelineHealer can now hand it to a local Codex session and open a pull request.',
    source: 'Release notes',
    href: 'https://github.com/Canepro/pipelinehealer/releases/tag/v0.9.0',
  },
  {
    name: 'Docs',
    icon: BookOpen,
    room: 'help',
    task: 'Find answers in the Rocket.Chat user guide.',
    tool: 'Documentation',
    question: 'How do I get alerts for replies to a thread?',
    progress: 'Checking the Rocket.Chat user guide…',
    answer:
      'Open the thread and select the bell in its header. Select it again to stop notifications.',
    source: 'Follow a thread',
    href: 'https://docs.rocket.chat/docs/threads#follow-a-thread',
  },
];

type Step = 'setup' | 'ready' | 'reading' | 'reply';

export function AgentDemo() {
  const [agent, setAgent] = useState(agents[0]);
  const [access, setAccess] = useState(true);
  const [step, setStep] = useState<Step>('setup');
  const handle = '@' + agent.name.toLowerCase();
  const setup = step === 'setup';
  const ready = step === 'ready';
  const reading = step === 'reading';
  const Action = setup ? ArrowRight : ready ? Send : RotateCcw;
  const message = {
    setup: '',
    ready: `Joined #${agent.room}. ${agent.tool} access is ${access ? 'on' : 'off'}.`,
    reading: agent.progress,
    reply: access ? agent.answer : `I can’t check that source. ${agent.tool} access is off.`,
  }[step];

  // Switching assistants or leaving the page also cancels a pending reply.
  useEffect(() => {
    if (!reading) return;
    const timer = window.setTimeout(() => setStep('reply'), 850);
    return () => window.clearTimeout(timer);
  }, [reading]);

  function reset() {
    setAccess(true);
    setStep('setup');
  }

  function advance() {
    if (setup) setStep('ready');
    else if (ready) {
      const instant = !access || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setStep(instant ? 'reply' : 'reading');
    } else if (!reading) reset();
  }

  return (
    <div
      role="group"
      aria-label="Agent Core demo"
      className="rounded-lg bg-card px-4 sm:px-7 lg:px-12"
    >
      <div className="flex items-center gap-5 border-b border-border sm:gap-8">
        {agents.map(item => (
          <button
            key={item.name}
            type="button"
            aria-pressed={agent === item}
            className="flex min-h-14 items-center gap-2 border-b-2 border-transparent text-sm font-medium text-muted-foreground hover:text-foreground aria-pressed:border-ring aria-pressed:text-foreground sm:text-base"
            onClick={() => {
              if (agent !== item) {
                setAgent(item);
                reset();
              }
            }}
          >
            <item.icon aria-hidden="true" size={17} className="hidden sm:block" />
            {item.name}
          </button>
        ))}
        <span className="ml-auto font-mono text-xs text-muted-foreground sm:text-sm">
          <span className="hidden sm:inline">Rocket.Chat · </span>Simulation
        </span>
      </div>
      <div className="grid items-center gap-2 py-4 md:grid-cols-[1fr_46%] md:gap-8 md:py-9 lg:gap-14 lg:py-12">
        <div className="mx-auto w-full max-w-[13rem] sm:max-w-[18rem] md:order-last md:max-w-none">
          <AgentPair docs={agent.name === 'Docs'} />
        </div>
        <div className="flex min-h-[20rem] min-w-0 flex-col items-start justify-center sm:min-h-[18rem]">
          <div className="w-full">
            <span role="status" className="sr-only">
              {ready ? `${agent.name} is ready. ${message} ${agent.question}` : message}
            </span>
            <p className="font-mono text-sm text-ring">#{agent.room}</p>
            {setup ? (
              <>
                <p className="mt-2 text-[clamp(2rem,4.6vw,4.25rem)] font-bold leading-tight tracking-[-.05em] [font-family:var(--font-display)]">
                  {handle}
                </p>
                <p className="mt-2 text-base leading-relaxed text-muted-foreground lg:text-lg">
                  {agent.task}
                </p>
              </>
            ) : (
              <>
                <div className="mt-4 flex items-start gap-3">
                  <UserRound
                    className="mt-1 shrink-0 text-muted-foreground"
                    size={19}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">{ready ? 'Your question' : 'You'}</p>
                    <p className="mt-1 leading-6">
                      <span className="text-ring">{handle}</span> {agent.question}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-start gap-3">
                  <agent.icon className="mt-1 shrink-0 text-ring" size={19} aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{agent.name}</p>
                    <p className="mt-1 leading-6 text-muted-foreground">{message}</p>
                  </div>
                </div>
              </>
            )}
          </div>
          {setup && (
            <button
              type="button"
              role="switch"
              aria-checked={access}
              aria-label={agent.tool + ' access'}
              className="mt-5 flex min-h-11 items-center gap-3 text-sm font-medium sm:text-base"
              onClick={() => setAccess(!access)}
            >
              <span
                aria-hidden="true"
                className={`flex h-6 w-11 items-center rounded-full p-1 ${access ? 'bg-ring' : 'bg-input'}`}
              >
                <span
                  className={`grid size-4 place-items-center rounded-full bg-background motion-safe:transition-transform ${access ? 'translate-x-5' : ''}`}
                >
                  {access && <Check size={12} strokeWidth={3} />}
                </span>
              </span>
              {agent.tool} access
            </button>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-5">
            <Button
              type="button"
              variant={setup || ready ? 'default' : 'ghost'}
              aria-disabled={reading}
              className={`h-12 gap-2 rounded-md sm:gap-3 text-sm font-semibold sm:text-base aria-disabled:cursor-wait aria-disabled:opacity-75 aria-disabled:hover:bg-transparent focus-visible:ring-offset-2 focus-visible:ring-offset-card ${setup || ready ? 'bg-ring px-5 text-background hover:bg-ring/90' : 'px-1 text-foreground'}`}
              onClick={advance}
            >
              {setup
                ? 'Create agent'
                : ready
                  ? `Ask ${handle}`
                  : reading
                    ? 'Checking source…'
                    : 'Start over'}
              {!reading && <Action size={18} aria-hidden="true" />}
            </Button>
            {step === 'reply' && access && (
              <a
                href={agent.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 text-sm font-medium underline underline-offset-4 hover:text-ring"
              >
                {agent.source} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
