'use client';
import { AudioLines, CircleAlert, ClipboardCheck, Pencil, Plus, Send, Trash2, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { LoadMore } from '../data-display/LoadMore.tsx';
import { Tag } from '../data-display/Tag.tsx';
import { Timeline, type TimelineTone } from '../data-display/Timeline.tsx';
import { cn } from '../lib/cn.ts';
import { useHydrated } from '../lib/useHydrated.ts';
import { dayLabel, relativeTime, zoned } from '../lib/relativeTime.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type AuditKind = 'create' | 'edit' | 'review' | 'publish' | 'audio' | 'fail' | 'delete';

export interface AuditEntry {
  id: string;
  /** ISO 날짜·시각 */
  at: string;
  /** 한 사람 이름, 또는 자동 작업 이름 (받아쓰기 검수 · 음성 생성) */
  actor: string;
  /** 사람이 아닌 자동 작업 */
  system?: boolean;
  kind: AuditKind;
  /** 무엇을 했는지 (예: 배포했어요) */
  action: string;
  /** 대상 (예: S-1042 放課後の部活) */
  target?: string;
  /** 아래 작은 줄 (바뀐 값, 점수 …) */
  detail?: ReactNode;
}

export interface AuditLogProps {
  entries: AuditEntry[];
  /** 지금 시각 (ISO) — "오늘 · 3분 전" 계산 기준. 서버에서 그리는 앱은 서버가 준 시각을 넘긴다. 주지 않으면 첫 그림은 날짜·시각만, 하이드레이션 뒤 기기 시각으로 상대 시간을 단다 */
  now?: string;
  /** 날짜 묶기·시각 표시의 시간대 (기본 Asia/Seoul — 서버와 브라우저가 같은 글자를 그리도록 기기 시간대를 쓰지 않는다) */
  timeZone?: string;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  label?: string;
  className?: string;
}

const kinds: Record<AuditKind, { icon: LucideIcon; tone: TimelineTone; name: (t: UiText) => string }> = {
  create: { icon: Plus, tone: 'neutral', name: (t) => t.auditCreate },
  edit: { icon: Pencil, tone: 'neutral', name: (t) => t.auditEdit },
  review: { icon: ClipboardCheck, tone: 'warning', name: (t) => t.auditReview },
  publish: { icon: Send, tone: 'success', name: (t) => t.auditPublish },
  audio: { icon: AudioLines, tone: 'accent', name: (t) => t.auditAudio },
  fail: { icon: CircleAlert, tone: 'danger', name: (t) => t.auditFail },
  delete: { icon: Trash2, tone: 'danger', name: (t) => t.delete },
};

/**
 * 활동 기록 — 날짜별로 묶은 세로 타임라인. 사람이 한 일과 자동 작업(음성 생성 · 받아쓰기 검수)을 같은 줄에 두되 자동 작업은 이름 옆에 「자동」 표시를 붙인다.
 * 「더 보기」는 아래에 덧붙이기만 하므로 이미 보던 줄은 움직이지 않는다.
 */
export function AuditLog({ entries, now: nowProp, timeZone = 'Asia/Seoul', hasMore = false, loadingMore = false, onLoadMore, label: labelProp, className }: AuditLogProps) {
  const t = useUiText();
  const label = labelProp ?? t.auditLabel;
  const hydrated = useHydrated();
  const now = nowProp ? new Date(nowProp) : hydrated ? new Date() : null;
  // 같은 날은 정렬 여부와 상관없이 한 묶음으로, 묶음 순서는 처음 나온 순서대로. 날짜를 읽을 수 없는 줄은 건너뛴다
  const byDay = new Map<string, { key: string; label: string; items: AuditEntry[] }>();
  for (const e of entries) {
    const d = new Date(e.at);
    if (Number.isNaN(d.getTime())) continue;
    const key = zoned(d, timeZone).key;
    const day = byDay.get(key);
    if (day) day.items.push(e);
    else byDay.set(key, { key, label: dayLabel(d, now, timeZone, t), items: [e] });
  }
  const days = [...byDay.values()];

  return (
    <section aria-label={label} className={cn('min-w-0', className)}>
      {days.map((day) => (
        <div key={day.key} className="mb-4 last:mb-0">
          <h4 className="sticky top-0 z-1 bg-surface py-1.5 text-caption font-semibold text-text-subtle">{day.label}</h4>
          <Timeline
            items={day.items.map((e) => {
              const k = kinds[e.kind];
              const at = new Date(e.at);
              const z = zoned(at, timeZone);
              return {
                id: e.id,
                time: z.time,
                dateTime: e.at,
                timeTitle: fill(t.monthDayTime, { m: z.month, d: z.day, time: z.time }),
                icon: k.icon,
                iconLabel: k.name(t),
                tone: k.tone,
                title: (
                  <>
                    <span className="font-semibold">{e.actor}</span>
                    {e.system && (
                      <Tag size="sm" className="mx-1 align-middle">
                        {t.auto}
                      </Tag>
                    )}{' '}
                    {e.action}
                    {e.target && (
                      <>
                        {' · '}
                        <span className="text-text-muted">{e.target}</span>
                      </>
                    )}
                  </>
                ),
                description: (
                  <>
                    {now ? relativeTime(at, now, t) : z.time}
                    {e.detail && <> · {e.detail}</>}
                  </>
                ),
              };
            })}
          />
        </div>
      ))}
      {hasMore && onLoadMore && <LoadMore mode="manual" status={loadingMore ? 'loading' : 'idle'} onLoadMore={onLoadMore} count={entries.length} />}
    </section>
  );
}
