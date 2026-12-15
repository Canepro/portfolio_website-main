'use client';

import { FileCheck2, FileLock2, FileX2 } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

const states = {
  pending: { icon: FileLock2, angle: 0, message: 'Save this draft to the room’s shared folder?' },
  approve: { icon: FileCheck2, angle: 90, message: 'The room gets a copy. You approved one save.' },
  deny: { icon: FileX2, angle: -90, message: 'The draft stays in the thread. Nothing is shared.' },
};

type Decision = keyof typeof states;

export function ApprovalDial({ decision = 'pending' }: { decision?: Decision }) {
  const { icon: Icon, angle } = states[decision];
  return (
    <div aria-hidden="true" className="relative mx-auto grid w-full max-w-60 place-items-center">
      <Image
        src="/images/agent-core.webp"
        alt=""
        width={640}
        height={640}
        unoptimized
        className="w-full"
      />
      <Icon className="absolute size-[20%] text-white" strokeWidth={1.7} />
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full motion-safe:transition-transform motion-safe:duration-500"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <path
          d="M50 12 L46 22 H54Z"
          fill="#ff6d29"
          stroke="#171717"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function AgentApproval() {
  const [decision, setDecision] = useState<Decision>('pending');
  return (
    <div
      role="group"
      aria-label="Agent Core approval example"
      className="grid max-w-3xl items-center gap-5 rounded-lg bg-card p-5 sm:grid-cols-[40%_1fr] sm:gap-8 lg:p-8"
    >
      <div className="mx-auto w-full max-w-44 sm:max-w-none">
        <ApprovalDial decision={decision} />
      </div>
      <div>
        <p className="font-mono text-sm text-ring">Simulated approval</p>
        <p className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">report.md</p>
        <p
          role="status"
          className="mt-2 min-h-[4.5rem] max-w-[31ch] text-base leading-6 text-muted-foreground"
        >
          {states[decision].message}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {(['approve', 'deny'] as const).map(choice => (
            <Button
              type="button"
              key={choice}
              variant={decision === choice ? 'default' : 'outline'}
              aria-pressed={decision === choice}
              onClick={() => setDecision(decision === choice ? 'pending' : choice)}
              className="h-11 rounded-md"
            >
              {choice === 'approve' ? 'Approve once' : 'Deny'}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
