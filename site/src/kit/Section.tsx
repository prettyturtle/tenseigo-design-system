import type { ReactNode } from 'react';

export interface SectionProps {
  /** 제목 — 자동으로 앵커 id 가 된다 (id 로 바꿀 수 있다) */
  title: string;
  id?: string;
  description?: ReactNode;
  children: ReactNode;
}

/** 페이지 안 한 단락 (예제 · 변형 · 속성 · 접근성 …) */
export function Section({ title, id, description, children }: SectionProps) {
  const anchor = id ?? title.replace(/\s+/g, '-').toLowerCase();
  return (
    <section id={anchor} className="mt-14 scroll-mt-20 first:mt-10">
      <h2 className="group flex items-baseline gap-2 text-[22px] leading-[30px] font-bold tracking-[-0.02em]">
        {title}
        <a href={`#${anchor}`} aria-label={`${title} 링크`} className="text-[15px] text-text-subtle opacity-0 group-hover:opacity-100 focus-visible:opacity-100">
          #
        </a>
      </h2>
      {description && <div className="mt-1.5 max-w-[68ch] text-[15px] leading-[24px] text-pretty wrap-break-word text-text-muted">{description}</div>}
      <div className="mt-5">{children}</div>
    </section>
  );
}
