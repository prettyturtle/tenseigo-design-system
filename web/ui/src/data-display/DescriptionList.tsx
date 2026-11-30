'use client';
import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface DescriptionItem {
  /** 같은 이름표가 두 번 나오면 준다 (기본은 이름표가 key) */
  id?: string;
  label: string;
  /** 비면(null · undefined · 빈 글자 · false) 「—」 를 보여 주고 「없음」 으로 읽어 준다. 0 은 값이다 */
  value?: ReactNode;
  /** 값 옆 뒤 칸 (복사 · 수정 버튼 등) — 부품은 문구를 갖지 않는다 */
  action?: ReactNode;
  /** 여러 칸일 때 줄 전체를 쓴다 (긴 설명) */
  full?: boolean;
  /** 값 아래 작은 도움말 한 줄 */
  description?: ReactNode;
}

export interface DescriptionListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  items: DescriptionItem[];
  /** horizontal = 왼쪽 이름표 칸 + 값 (좁으면 위아래로) · stacked = 이름표 위 · 값 아래 */
  layout?: 'horizontal' | 'stacked';
  /** 칸 수. 놓인 칸이 넓을 때만 늘어난다 (컨테이너 쿼리) */
  columns?: 1 | 2 | 3;
  /** 빈 값 자리에 보일 글자 (기본 사전의 「—」 + 읽기 「없음」). 주면 보이는 글자이자 읽는 글자 */
  emptyText?: string;
  /** compact: 백오피스처럼 촘촘하게 — 글자 text-label, 줄 사이 선 없음, 이름표 칸 폭은 labelWidth (가로 모양에서만) */
  density?: 'default' | 'compact';
  /** compact 가로 모양의 이름표 칸 폭 (CSS 길이 — '7rem' · 88 은 px). 없으면 기본과 같은 1/3 */
  labelWidth?: number | string;
}

export const isEmptyValue = (v: ReactNode): boolean => v === null || v === undefined || v === false || (typeof v === 'string' && v.trim() === '');

const cols = { 1: '', 2: '@xl:grid-cols-2', 3: '@xl:grid-cols-2 @3xl:grid-cols-3' };

/**
 * 「항목: 값」 짝 (상세 화면). <dl> 로 그려 이름표와 값이 짝으로 읽힌다.
 * 폭 기준은 화면이 아니라 놓인 칸이라 옆 패널·시트 안에서도 좁으면 이름표가 값 위로 올라간다 (6장 「좁을 때 바뀌는 모양」).
 */
export function DescriptionList({ items, layout = 'horizontal', columns = 1, emptyText, density = 'default', labelWidth, className, style, ...rest }: DescriptionListProps) {
  const t = useUiText();
  const horizontal = layout === 'horizontal';
  const compact = density === 'compact';
  const text = compact ? 'text-label' : 'text-body';
  // 이름표 폭은 부르는 쪽 자료(글 길이)에 따라 정하는 배치 값이라 CSS 변수로 받는다
  const ownStyle = compact && labelWidth !== undefined ? ({ ...style, '--dl-label': typeof labelWidth === 'number' ? `${labelWidth}px` : labelWidth } as CSSProperties) : style;
  return (
    <div className={cn('@container min-w-0', className)} style={ownStyle} {...rest}>
      <dl className={cn('grid min-w-0', horizontal ? 'gap-x-8' : cn('gap-x-8', compact ? 'gap-y-2' : 'gap-y-4'), cols[columns])}>
        {items.map((item) => (
          <div
            key={item.id ?? item.label}
            className={cn(
              '@container flex min-w-0',
              horizontal ? (compact ? 'flex-wrap py-1' : 'flex-wrap py-3 shadow-[inset_0_-1px_0_var(--color-border)]') : 'flex-col gap-1',
              item.full && 'col-span-full',
            )}
          >
            <dt
              className={cn(
                'min-w-0 text-text-muted',
                horizontal ? (compact ? cn('w-full text-label @xs:shrink-0 @xs:pr-3', labelWidth !== undefined ? '@xs:w-(--dl-label)' : '@xs:w-1/3') : 'w-full text-body @xs:w-1/3 @xs:pr-4') : compact ? 'text-label' : 'text-caption',
              )}
            >
              {item.label}
            </dt>
            <dd className={cn('flex min-w-0 items-start gap-2', text, 'text-text', horizontal && (compact ? 'w-full @xs:w-auto @xs:flex-1' : 'w-full @xs:w-2/3'))}>
              <span className="min-w-0 flex-1 wrap-break-word">
                {isEmptyValue(item.value) ? (
                  emptyText !== undefined ? (
                    <span className="text-text-subtle">{emptyText}</span>
                  ) : (
                    <span className="text-text-subtle">
                      <span aria-hidden="true">{t.descEmpty}</span>
                      <span className="sr-only">{t.descEmptyLabel}</span>
                    </span>
                  )
                ) : (
                  item.value
                )}
                {item.description != null && item.description !== false && <span className="mt-1 block text-caption text-text-muted">{item.description}</span>}
              </span>
              {item.action && <span className="-my-2 flex shrink-0 items-center gap-1">{item.action}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
