'use client';
import { Circle, CircleCheck } from 'lucide-react';
import { useId } from 'react';
import { Link } from '../actions/Link.tsx';
import { Progress } from '../feedback/Progress.tsx';
import { Icon } from '../icons/Icon.tsx';
import { Checkbox } from '../inputs/Checkbox.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface ChecklistItem {
  id: string;
  label: string;
  /** 아래 한 줄 설명 */
  description?: string;
  done?: boolean;
  /** 주면 줄 끝에 링크 (그 일을 하러 가는 곳) */
  href?: string;
  /** 링크 글 (기본: 바로 가기) */
  linkLabel?: string;
  /** 체크 상자를 막는다 (체크 상자 모드) */
  disabled?: boolean;
}

export interface ChecklistProps {
  items: ChecklistItem[];
  /** 위 제목 — 목록의 읽어 주는 이름도 된다 (없으면 「할 일」) */
  title?: string;
  /** true 면 번호 목록 — 끝내지 않은 일은 동그라미 안 번호 */
  ordered?: boolean;
  /** 주면 줄마다 체크 상자(사용자가 끝냄을 고른다). 없으면 읽기 전용 표시(✓ · ○) */
  onItemChange?: (id: string, done: boolean) => void;
  /** 제목 옆 「3/5」 와 진행 막대 */
  showProgress?: boolean;
  className?: string;
}

/** 끝낸 수 · 전체 수 */
export function checklistProgress(items: readonly { done?: boolean }[]) {
  return { done: items.filter((i) => i.done).length, total: items.length };
}

/**
 * 할 일 목록 — 오늘의 할 일 · 배포 전 확인처럼 끝냄 상태가 있는 목록. 사용자가 고르면 체크 상자, 시스템이 정하면 ✓ · ○ 표시만.
 * 번호 목록 · 설명 · 줄 끝 링크 · 「3/5」 진행 요약을 고를 수 있다. 끝낸 줄은 글자만 옅어지고 자리는 그대로다.
 */
export function Checklist({ items, title, ordered = false, onItemChange, showProgress = false, className }: ChecklistProps) {
  const t = useUiText();
  const id = useId();
  const name = title ?? t.checklistLabel;
  const { done, total } = checklistProgress(items);
  const List = ordered ? 'ol' : 'ul';
  return (
    <div className={cn('min-w-0', className)}>
      {(title || showProgress) && (
        <div className="mb-2 flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            {title ? (
              <h3 id={`${id}-t`} className="text-headline text-text">
                {title}
              </h3>
            ) : (
              <span />
            )}
            {showProgress && (
              <span aria-hidden className="shrink-0 text-label font-semibold text-text-muted tabular-nums">
                {fill(t.checklistProgress, { done, total })}
              </span>
            )}
          </div>
          {showProgress && <Progress size="sm" value={done} max={Math.max(total, 1)} label={name} valueText={fill(t.checklistProgressOf, { done, total })} />}
        </div>
      )}
      <List aria-labelledby={title ? `${id}-t` : undefined} aria-label={title ? undefined : name} className="flex min-w-0 flex-col">
        {items.map((item, i) => {
          const descId = `${id}-${item.id}`;
          const link = item.href && (
            <Link href={item.href} variant="standalone" aria-describedby={descId} className="shrink-0">
              {item.linkLabel ?? t.checklistLink}
            </Link>
          );
          if (onItemChange) {
            return (
              <li key={item.id} className="flex min-w-0 flex-wrap items-start justify-between gap-x-3">
                <Checkbox
                  label={<span id={descId} className={cn(item.done && 'text-text-muted')}>{item.label}</span>}
                  description={item.description}
                  checked={!!item.done}
                  disabled={item.disabled}
                  onCheckedChange={(on) => onItemChange(item.id, on)}
                  className="min-w-0 flex-1 basis-48"
                />
                {link && <span className="ml-auto py-2">{link}</span>}
              </li>
            );
          }
          return (
            <li key={item.id} className="flex min-h-(--size-touch) min-w-0 flex-wrap items-start gap-x-3 gap-y-1 py-2">
              {/* 표시는 글자 첫 줄 가운데에 — 체크 상자와 같은 높이 맞춤 */}
              <span aria-hidden className="mt-[calc((var(--type-body-line-height)-var(--icon-size-md))/2)] grid size-(--icon-size-md) shrink-0 place-items-center">
                {item.done ? (
                  <Icon icon={CircleCheck} size="md" className="text-success" />
                ) : (
                  <>
                    <Icon icon={Circle} size="md" className="text-text-subtle [grid-area:1/1]" />
                    {ordered && <span className="text-caption font-semibold text-text-muted tabular-nums [grid-area:1/1]">{i + 1}</span>}
                  </>
                )}
              </span>
              <span className="flex min-w-0 flex-1 basis-40 flex-col">
                <span id={descId} className={cn('text-body', item.done ? 'text-text-muted' : 'text-text')}>
                  {item.label}
                  <span className="sr-only">{item.done ? t.checklistDone : t.checklistTodo}</span>
                </span>
                {item.description && <span className="text-caption text-text-muted">{item.description}</span>}
              </span>
              {link && <span className="ml-auto">{link}</span>}
            </li>
          );
        })}
      </List>
    </div>
  );
}
