import { Avatar } from '../data-display/Avatar.tsx';
import { Stamp, type StampDefinition } from '../learning/Stamp.tsx';
import { cn } from '../lib/cn.ts';

export interface TestimonialProps {
  quote: string;
  name: string;
  /** 이름 아래 한 줄 (예: 직장인 · 학습 94일째) */
  meta?: string;
  /** 동그라미 안 한 글자 (사진 대신) */
  avatar?: string;
  /** 귀퉁이 도장 (장식) */
  stamp?: StampDefinition;
  className?: string;
}

/** 사용 후기 카드 — 인용 · 사람 · (선택) 귀퉁이 도장. 도장은 장식이라 읽지 않는다 */
export function Testimonial({ quote, name, meta, avatar, stamp, className }: TestimonialProps) {
  return (
    <figure className={cn('relative flex min-w-0 flex-col rounded-xl bg-surface p-6 shadow-[inset_0_0_0_1px_var(--color-border)]', className)}>
      {stamp && (
        <span aria-hidden className="absolute top-4 right-4">
          <Stamp stamp={stamp} size={52} animate={false} decorative />
        </span>
      )}
      <blockquote className={cn('text-body text-text', stamp && 'pr-12')}>
        <p>“{quote}”</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3 pt-6">
        {avatar && <Avatar name={name} initials={avatar} decorative className="size-10! text-label!" />}
        <span className="min-w-0">
          <span className="block text-label text-text">{name}</span>
          {meta && <span className="block text-caption text-text-muted">{meta}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
