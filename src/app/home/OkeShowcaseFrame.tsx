'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';

type ViewKey = 'grafana' | 'argocd';

const views: Record<ViewKey, { src: string; alt: string; label: string }> = {
  grafana: {
    src: '/images/grafana_k8s_dashboard.png',
    alt: 'Recorded Grafana Kubernetes dashboard on OKE showing 33 workloads and 39 pods',
    label: 'Grafana',
  },
  argocd: {
    src: '/images/ArgoCD_set-up.png',
    alt: 'Recorded Argo CD console reconciling 10 healthy hub and spoke applications on OKE',
    label: 'Argo CD',
  },
};

export default function OkeShowcaseFrame() {
  const [view, setView] = useState<ViewKey>('grafana');
  const current = views[view];

  return (
    <div className="relative overflow-hidden rounded-lg border border-[color:var(--color-border)] bg-[#111217]">
      <div className="relative aspect-[16/9] w-full bg-[#111217]">
        <Image
          src={current.src}
          alt={current.alt}
          fill
          sizes="(max-width: 768px) 100vw, 560px"
          className="object-contain"
        />
      </div>
      <div className="flex min-h-[44px] items-center justify-between gap-2 border-t border-white/10 bg-[#121316] px-3 py-2 text-xs text-[#A39F96]">
        <span className="font-mono">Recorded OKE hub</span>
        <div
          className="inline-flex items-center gap-1 rounded-md bg-white/5 p-0.5"
          role="group"
          aria-label="Switch OKE platform capture"
        >
          {(Object.keys(views) as ViewKey[]).map(key => {
            const active = view === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setView(key)}
                className={cn(
                  'rounded px-2.5 py-0.5 text-xs font-medium transition-colors',
                  active ? 'bg-[#F4F2ED] text-[#0E0E0D]' : 'text-[#A39F96] hover:text-[#F4F2ED]'
                )}
              >
                {views[key].label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
