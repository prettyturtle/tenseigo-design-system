'use client';
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react';
import { useId, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { List, ListItem } from '../data-display/List.tsx';
import { Tag, type TagTone } from '../data-display/Tag.tsx';
import { EmptyState } from '../feedback/EmptyState.tsx';
import { Icon } from '../icons/Icon.tsx';
import { SegmentedControl } from '../inputs/SegmentedControl.tsx';
import { useControllable } from '../inputs/hooks.ts';
import { cn } from '../lib/cn.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** error = 오류(다음 단계를 막음) · warning = 경고 · info = 안내 */
export type ProblemSeverity = 'error' | 'warning' | 'info';
export type ProblemFilter = 'all' | ProblemSeverity;

export interface Problem {
  id: string;
  severity: ProblemSeverity;
  message: string;
  /** 어디서 (예: 대사 3 · 문제 2) — 아래 작은 줄 */
  location?: string;
}

export interface ProblemsPanelProps {
  problems: Problem[];
  /** 주면 줄마다 「이동」 — 그 칸으로 옮겨 간다 */
  onNavigate?: (problem: Problem) => void;
  /** 머리 제목 (기본: 검사 결과) */
  title?: string;
  titleAs?: 'h2' | 'h3';
  /** 제목 아래 한 줄 (예: 저장할 때마다 다시 검사해요) */
  description?: ReactNode;
  /** 머리 오른쪽 (「다시 검사」 버튼 등) */
  actions?: ReactNode;
  /** 종류 거르기 — 주면 제어, 없으면 안에서 기억 */
  filter?: ProblemFilter;
  defaultFilter?: ProblemFilter;
  onFilterChange?: (filter: ProblemFilter) => void;
  /** 문제가 없을 때 글 (기본: 문제 없어요) */
  emptyText?: string;
  className?: string;
}

export const SEVERITIES = ['error', 'warning', 'info'] as const satisfies readonly ProblemSeverity[];

/** 종류별로 나눈 묶음(오류 → 경고 → 안내, 빈 묶음 뺌)과 개수. 묶음 안은 넘긴 순서 그대로 */
export function groupProblems(problems: Problem[], filter: ProblemFilter = 'all') {
  const counts: Record<ProblemSeverity, number> = { error: 0, warning: 0, info: 0 };
  for (const p of problems) counts[p.severity]++;
  const groups = SEVERITIES.filter((s) => filter === 'all' || filter === s)
    .map((severity) => ({ severity, items: problems.filter((p) => p.severity === severity) }))
    .filter((g) => g.items.length > 0);
  return { counts, groups };
}

const look: Record<ProblemSeverity, { icon: LucideIcon; color: string; tone: TagTone; name: (t: UiText) => string }> = {
  error: { icon: CircleAlert, color: 'text-danger', tone: 'danger', name: (t) => t.problemsError },
  warning: { icon: TriangleAlert, color: 'text-warning', tone: 'warning', name: (t) => t.problemsWarning },
  info: { icon: Info, color: 'text-accent-strong', tone: 'neutral', name: (t) => t.problemsInfo },
};

/**
 * 검사 결과 묶음 — 머리에 종류별 개수, 오류 · 경고 · 안내로 나눈 목록, 줄마다 위치와 「이동」. 종류 거르기(SegmentedControl)는 없는 종류를 막는다.
 * 문제가 없으면 「문제 없어요」.
 */
export function ProblemsPanel({ problems, onNavigate, title, titleAs: Heading = 'h3', description, actions, filter: filterProp, defaultFilter = 'all', onFilterChange, emptyText, className }: ProblemsPanelProps) {
  const t = useUiText();
  const id = useId();
  const [picked, setFilter] = useControllable<ProblemFilter>(filterProp, defaultFilter, onFilterChange);
  const all = groupProblems(problems);
  // 고른 종류가 사라졌으면(다시 검사해서 고쳐짐) 전체로 본다 — 빈 목록에 갇히지 않게
  const filter = picked !== 'all' && all.counts[picked] === 0 ? 'all' : picked;
  const { counts, groups } = groupProblems(problems, filter);
  const kinds = SEVERITIES.filter((s) => counts[s] > 0);

  return (
    <section aria-labelledby={`${id}-t`} className={cn('flex min-w-0 flex-col gap-3', className)}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <Heading id={`${id}-t`} className="text-headline text-text">
          {title ?? t.problemsTitle}
        </Heading>
        {kinds.map((s) => (
          <Tag key={s} size="sm" tone={look[s].tone}>
            {fill(t.problemsCount, { label: look[s].name(t), n: counts[s] })}
          </Tag>
        ))}
        {actions && <span className="ml-auto flex flex-wrap items-center gap-2">{actions}</span>}
      </div>
      {description && <div className="-mt-1 text-caption text-text-muted">{description}</div>}
      {kinds.length > 1 && (
        <SegmentedControl
          label={t.problemsFilter}
          value={filter}
          onValueChange={(v) => setFilter(v as ProblemFilter)}
          options={[
            { value: 'all', label: t.problemsAll },
            ...SEVERITIES.map((s) => ({ value: s, label: fill(t.problemsCount, { label: look[s].name(t), n: counts[s] }), disabled: counts[s] === 0 })),
          ]}
          className="self-start"
        />
      )}
      {groups.length === 0 ? (
        <EmptyState size="sm" icon={CircleCheck} title={emptyText ?? t.problemsNone} />
      ) : (
        groups.map((g) => (
          <List key={g.severity} header={fill(t.problemsCount, { label: look[g.severity].name(t), n: g.items.length })}>
            {g.items.map((p) => (
              <ListItem
                key={p.id}
                leading={<Icon icon={look[p.severity].icon} size="md" label={look[p.severity].name(t)} className={look[p.severity].color} />}
                title={p.message}
                description={p.location}
                trailing={
                  onNavigate && (
                    <Button size="sm" variant="ghost" aria-label={p.location ? fill(t.problemsGoOf, { label: p.location }) : undefined} onClick={() => onNavigate(p)}>
                      {t.problemsGo}
                    </Button>
                  )
                }
              />
            ))}
          </List>
        ))
      )}
    </section>
  );
}
