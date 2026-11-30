import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';

export interface ScreenTopProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** 화면의 큰 제목 */
  title: ReactNode;
  /** 제목 단계 — 화면의 첫 제목이면 1(기본). TopBar 가 이미 h1 이면 2 */
  headingLevel?: 1 | 2 | 3;
  /** 제목 위 작은 한 줄 (날짜 · 분류 · 단계) */
  upperSubtitle?: ReactNode;
  /** 제목 아래 설명 한두 줄 */
  lowerSubtitle?: ReactNode;
  /** 오른쪽 그림 자리 (캐릭터 · 도장 · 아이콘). 크기는 넘기는 쪽이 정한다 — 64 안팎 */
  art?: ReactNode;
  /** 맨 아래 버튼 · 링크 한 개 (Button size="sm" · Link) */
  bottom?: ReactNode;
  /** 화면 가장자리 여백(space.5)을 둔다. 이미 여백이 있는 칸 안이면 false */
  inset?: boolean;
}

const headings = { 1: 'h1', 2: 'h2', 3: 'h3' } as const;

/**
 * 화면 내용 맨 위의 큰 제목 칸 — 위 부제 · 큰 제목 · 아래 부제, 오른쪽 그림, 아래 버튼 하나. 위 막대(TopBar) 바로 아래에 놓고 내용과 같이 흘러간다(붙이지 않는다).
 * 좁은 폭에서도 글은 줄을 바꾸고 그림은 줄지 않는다.
 */
export function ScreenTop({ title, headingLevel = 1, upperSubtitle, lowerSubtitle, art, bottom, inset = true, className, ...rest }: ScreenTopProps) {
  const Heading = headings[headingLevel];
  return (
    <div {...rest} className={cn('pt-6 pb-6', inset && 'px-5', className)}>
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          {upperSubtitle && <p className="mb-1 text-label font-normal text-text-muted">{upperSubtitle}</p>}
          <Heading className="text-title text-balance text-text">{title}</Heading>
          {lowerSubtitle && <p className="mt-2 text-body text-pretty text-text-muted">{lowerSubtitle}</p>}
        </div>
        {art && <div className="shrink-0">{art}</div>}
      </div>
      {bottom && <div className="mt-4 flex">{bottom}</div>}
    </div>
  );
}
