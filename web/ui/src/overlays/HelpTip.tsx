'use client';
import { CircleHelp } from 'lucide-react';
import type { ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import type { FloatingAlign, FloatingPlacement } from './floating.ts';
import { Popover } from './Popover.tsx';

export interface HelpTipProps {
  /** 읽어 주는 이름 — 무엇의 도움말인지 (예: "순서 도움말") */
  label: string;
  /** 도움말 내용 — 이 값이 어디에 쓰이는지 + 예시 한 줄, 필요하면 안내 페이지 링크 */
  children: ReactNode;
  /** 패널 위 굵은 한 줄 */
  title?: ReactNode;
  placement?: FloatingPlacement;
  align?: FloatingAlign;
  className?: string;
}

/**
 * 라벨·제목 옆의 작은 "?" — 누르면(키보드 Enter·Space 포함) 그 자리에 도움말 패널이 열린다.
 * 보이는 크기는 글자 높이라 줄 높이를 바꾸지 않고, 누르는 영역은 hit-area 로 44 를 채운다
 */
export function HelpTip({ label, children, title, placement = 'bottom', align = 'start', className }: HelpTipProps) {
  return (
    <Popover
      label={label}
      title={title}
      placement={placement}
      align={align}
      trigger={(p) => (
        <button
          {...p}
          type="button"
          aria-label={label}
          className={cn(
            'hit-area inline-grid size-4 shrink-0 cursor-pointer place-items-center rounded-full align-middle text-text-subtle transition-colors duration-fast ease-standard outline-offset-2 hover:text-text focus-visible:outline-2 focus-visible:outline-focus aria-expanded:text-accent-strong',
            className,
          )}
        >
          <Icon icon={CircleHelp} size={16} />
        </button>
      )}
    >
      {/* 제목(h1)·가운데 정렬 단계 이름 안에 놓여도 패널 글은 보통 굵기·왼쪽 정렬로 */}
      <span className="block text-left font-normal tracking-normal whitespace-normal">{children}</span>
    </Popover>
  );
}
