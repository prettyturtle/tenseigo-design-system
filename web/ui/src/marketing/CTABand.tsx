import type { ReactNode } from 'react';
import { hanamaru, Stamp, type StampDefinition } from '../learning/Stamp.tsx';
import { cn } from '../lib/cn.ts';

export interface CTABandProps {
  title: string;
  description?: string;
  /** 버튼 자리 */
  actions: ReactNode;
  /** accent = 계절 포인트 옅은 바탕, surface = 흰 바탕 */
  tone?: 'accent' | 'surface';
  /** 왼쪽 장식 도장. null 이면 없음 */
  stamp?: StampDefinition | null;
  className?: string;
}

/** 페이지 끝 행동 띠 — 도장 · 제목 · 설명 · 버튼. 넓으면 한 줄, 좁으면 쌓인다 (자기 폭 기준) */
export function CTABand({ title, description, actions, tone = 'accent', stamp = hanamaru, className }: CTABandProps) {
  return (
    <section
      className={cn(
        '@container w-full rounded-xl p-6 @2xl:p-10',
        tone === 'accent' ? 'bg-accent-soft' : 'bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]',
        className,
      )}
    >
      <div className="flex flex-col items-start gap-6 @2xl:flex-row @2xl:items-center">
        {stamp && <Stamp stamp={stamp} size={72} decorative animate={false} />}
        <div className="min-w-0 flex-1">
          <h2 className="text-title text-text">{title}</h2>
          {description && <p className="mt-2 text-body text-text-muted">{description}</p>}
        </div>
        <div className="flex flex-wrap gap-3">{actions}</div>
      </div>
    </section>
  );
}
