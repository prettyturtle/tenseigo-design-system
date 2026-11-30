// 페이지들이 같이 쓰는 작은 틀 — 폭 · 여백 · 제목. 공유 부품을 조합만 하고 새로 그리지 않는다
import { useEffect, type ReactNode } from 'react';

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} — Tenseigo` : 'Tenseigo — 장면으로 배우는 일본어';
  }, [title]);
}

export function Section({ children, className = '', id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`mx-auto w-full max-w-6xl px-4 py-12 md:px-6 md:py-16 lg:px-12 ${className}`}>
      {children}
    </section>
  );
}

/** 페이지 첫머리 — 작은 꼬리표 · 큰 제목 · 한두 줄 설명 */
export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <Section className="pb-0 md:pb-0">
      <p className="text-label font-semibold text-accent-strong">{eyebrow}</p>
      <h1 className="mt-2 text-display font-bold">{title}</h1>
      <p className="mt-4 max-w-prose text-body text-text-muted">{description}</p>
    </Section>
  );
}

export function SectionTitle({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-8 max-w-prose">
      <h2 className="text-title font-bold">{title}</h2>
      {description && <p className="mt-2 text-body text-text-muted">{description}</p>}
    </div>
  );
}
