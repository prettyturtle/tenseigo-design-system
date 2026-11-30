import { cn } from '@tenseigo/ui/lib/cn';
import type { ReactNode } from 'react';

export function Panel({ title, meta, children, className, id }: { title: string; meta?: ReactNode; children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn('min-w-0 scroll-mt-20 rounded-xl border border-border bg-surface p-5 sm:p-7', className)}>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 className="text-[17px] leading-[24px] font-bold tracking-[-0.015em]">{title}</h2>
        {meta && <span className="font-mono text-[12px] text-text-subtle">{meta}</span>}
      </div>
      {children}
    </section>
  );
}
