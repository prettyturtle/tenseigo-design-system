import { pagesByCategory } from '../kit/pages.ts';
import { Link } from '@tanstack/react-router';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import { useEffect } from 'react';
import { PrimitivePalette, SeasonBoard, SemanticColors } from './ColorBoard.tsx';
import { MotionBoard } from './MotionBoard.tsx';
import { ScaleBoard } from './ScaleBoard.tsx';
import { TypeBoard } from './TypeBoard.tsx';

/** 첫 화면 — Foundations 소개 + 토큰 보드. 위 막대의 모드를 바꾸면 보드 값이 같이 바뀐다. */
export function Home() {
  const t = useTheme();
  useEffect(() => {
    document.title = 'Tenseigo Design';
  }, []);
  const count = pagesByCategory.reduce((n, c) => n + c.pages.length, 0);
  return (
    <div className="flex flex-col gap-5">
      <header className="relative pt-4 pb-6">
        <div aria-hidden className="pointer-events-none absolute -top-40 right-0 -left-10 h-[420px] bg-[radial-gradient(60%_70%_at_70%_30%,var(--color-wash),transparent_70%)]" />
        <div className="relative">
          <span className="inline-flex h-7 items-center gap-2 rounded-full border border-border bg-surface px-3 text-[13px] font-semibold text-text-muted">
            <span className="size-2 rounded-full bg-accent" /> Tenseigo Design System
          </span>
          <h1 className="mt-5 max-w-[900px] text-[40px] leading-[48px] font-bold tracking-[-0.035em] sm:text-[52px] sm:leading-[60px]">
            깔끔하고 단순하게, <em className="text-accent-strong not-italic">움직임은 아름답게.</em>
          </h1>
          <p className="mt-4 max-w-[720px] text-[17px] leading-[27px] text-text-muted">
            웹 · iOS · Android 가 같은 토큰과 같은 계약으로 만드는 Tenseigo 부품들입니다. 위 막대에서 밝기 · 계절 · 화면 종류 · 동작 줄이기를 바꾸면 이 사이트 전체가 그 모드로
            바뀝니다. 지금은 <b className="text-text">{t.theme} · {t.season} · {t.density}</b>
            {t.reducedMotion && ' · 동작 줄이기'} 입니다.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {pagesByCategory.map((c) => (
              <Link
                key={c.id}
                to="/$category/$slug"
                params={{ category: c.id, slug: c.pages[0]!.slug }}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-[13px] font-semibold hover:bg-surface-2"
              >
                {c.label} <span className="font-mono text-[11px] font-normal text-text-subtle">{c.pages.length}</span>
              </Link>
            ))}
            <span className="inline-flex h-8 items-center px-1 text-[13px] text-text-subtle">부품 문서 {count}개</span>
          </div>
        </div>
      </header>
      <SemanticColors />
      <SeasonBoard />
      <PrimitivePalette />
      <TypeBoard />
      <ScaleBoard />
      <MotionBoard />
    </div>
  );
}
