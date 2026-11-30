'use client';
import { X } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Toolbar } from '../actions/Toolbar.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface BulkActionBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 고른 개수. 0 이면 숨는다 (자리는 부모가 겹쳐서 잡으므로 아래가 밀리지 않는다) */
  count: number;
  onClear: () => void;
  /** 일괄 작업 버튼들 */
  children: ReactNode;
  /** 개수 문구 (기본: n개 선택됨) */
  countLabel?: (count: number) => string;
}

/**
 * 일괄 작업 바. DataTable 은 이 바를 위 막대(필터 자리) 위에 겹쳐 띄우므로 나타나도 표가 밀리지 않는다.
 * 개수 칸은 폭이 고정이라 9개 → 10개가 되어도 옆 버튼이 움직이지 않는다.
 */
export function BulkActionBar({ count, onClear, children, countLabel, className, ...rest }: BulkActionBarProps) {
  const t = useUiText();
  const open = count > 0;
  return (
    // 도구 막대(Toolbar) — 탭 멈춤은 하나이고 칸 사이는 ←→ · Home · End 로 옮긴다
    <Toolbar
      label={t.bulkLabel}
      gap="sm"
      aria-hidden={!open || undefined}
      inert={!open}
      {...rest}
      className={cn(
        // 휴대폰 폭에서는 단추 줄을 아래로 내려 줄을 바꾼다 — 가로로 굴리면 좁은 화면에서 단추 글자가 잘려 보였다
        'flex-nowrap! max-sm:flex-wrap! max-sm:py-2 bg-accent-soft px-3 text-accent-strong transition-opacity duration-fast ease-standard',
        open ? 'opacity-100' : 'invisible opacity-0',
        className,
      )}
    >
      <span aria-live="polite" className="w-24 shrink-0 truncate text-label tabular-nums">
        {open ? (countLabel ? countLabel(count) : fill(t.bulkCount, { n: count })) : ''}
      </span>
      {/* 가로로만 넘치게 — x 만 auto 로 두면 y 도 auto 가 되어, 버튼의 넓은 터치 영역(hit-area) 때문에 세로 스크롤바가 생겼다.
          안쪽 여백 + 같은 크기의 음수 바깥 여백: 자리는 그대로 두고 터치 영역(44)과 포커스 고리가 잘리지 않을 틈만 낸다 */}
      <div className="-mx-1 -my-2 flex min-w-0 flex-1 items-center gap-2 overflow-x-auto overflow-y-hidden px-1 py-2 max-sm:order-last max-sm:my-0 max-sm:basis-full max-sm:flex-wrap max-sm:overflow-visible max-sm:py-0">
        {children}
      </div>
      <Button size="sm" variant="ghost" leadingIcon={X} onClick={onClear} className="text-accent-strong! max-sm:ml-auto">
        {t.bulkClear}
      </Button>
    </Toolbar>
  );
}
