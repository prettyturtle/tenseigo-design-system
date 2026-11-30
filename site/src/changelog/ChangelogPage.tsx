import { Link } from '@tanstack/react-router';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { cn } from '@tenseigo/ui/lib/cn';
import { useEffect, useState } from 'react';
import { history, NEXT, releases, type ChangeItem, type ChangeType } from './entries.ts';

const TYPES: Record<ChangeType, { label: string; tone: string }> = {
  added: { label: '추가', tone: 'bg-success-soft text-success' },
  changed: { label: '변경', tone: 'bg-accent-soft text-accent-strong' },
  fixed: { label: '고침', tone: 'bg-warning-soft text-warning' },
  removed: { label: '삭제', tone: 'bg-danger-soft text-danger' },
};

type Filter = 'all' | ChangeType;

export function ChangelogPage() {
  const [filter, setFilter] = useState<Filter>('all');
  useEffect(() => {
    document.title = '변경 기록 — Tenseigo Design';
  }, []);
  return (
    <article className="mx-auto max-w-[920px]">
      <p className="font-mono text-[12px] tracking-widest text-accent-strong uppercase">Changelog</p>
      <h1 className="mt-2 text-title font-bold">변경 기록</h1>
      <p className="mt-3 max-w-[640px] text-body text-text-muted">
        부품·토큰·규칙이 바뀐 내용을 버전별로 남깁니다. 최신이 위에 있고, 줄을 누르면 그 부품 페이지로 갑니다. 쓰는 쪽이 코드를 고쳐야 하는 버전에는 「이전 버전에서 올리는 법」 을 붙입니다.
      </p>

      <div className="mt-8">
        <SegmentedControl
          label="종류"
          value={filter}
          onValueChange={(v) => setFilter(v as Filter)}
          options={[
            { value: 'all', label: '전체' },
            { value: 'added', label: '추가' },
            { value: 'changed', label: '변경' },
            { value: 'fixed', label: '고침' },
            { value: 'removed', label: '삭제' },
          ]}
        />
      </div>

      {releases.map((r) => {
        const items = r.items.filter((i) => filter === 'all' || i.type === filter);
        if (items.length === 0 && filter !== 'all') return null;
        return (
          <section key={r.version} className="mt-10" aria-labelledby={`v-${r.version}`}>
            <h2 id={`v-${r.version}`} className="sticky top-0 z-1 flex items-baseline gap-3 bg-bg py-2">
              <span className="text-headline font-bold">{r.version === NEXT ? '다음 버전' : r.version}</span>
              <span className="font-mono text-[13px] text-text-muted">{r.date ?? '아직 배포 전'}</span>
            </h2>
            {r.summary && <p className="mt-1 text-body text-text-muted">{r.summary}</p>}
            {r.upgrade && r.upgrade.length > 0 && (
              <div className="mt-4 rounded-xl border border-border bg-surface-2 px-4 py-3">
                <h3 className="text-label font-semibold">이전 버전에서 올리는 법</h3>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-[14px] leading-[22px]">
                  {r.upgrade.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
            {items.length > 0 && <ItemList items={items} />}
          </section>
        );
      })}

      <h2 className="mt-16 text-headline font-bold">0.1.0 이전 기록</h2>
      <p className="mt-1 text-body text-text-muted">npm 으로 나가기 전, tenseigo 저장소 안에서 날짜별로 남긴 기록입니다.</p>
      {history.map((day) => {
        const items = day.items.filter((i) => filter === 'all' || i.type === filter);
        if (items.length === 0) return null;
        return (
          <section key={day.date} className="mt-8">
            <h3 className="sticky top-0 z-1 bg-bg py-2 font-mono text-[13px] font-semibold text-text-muted">{day.date}</h3>
            <ItemList items={items} />
          </section>
        );
      })}
    </article>
  );
}

function ItemList({ items }: { items: ChangeItem[] }) {
  return (
    <ul className="mt-2 divide-y divide-border rounded-xl border border-border bg-surface">
      {items.map((item, i) => {
        const t = TYPES[item.type];
        const body = (
          <>
            <span className={cn('mt-0.5 inline-flex h-6 w-11 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold', t.tone)}>{t.label}</span>
            <span className="min-w-0 flex-1 text-[14px] leading-[22px]">{item.text}</span>
          </>
        );
        return (
          <li key={i}>
            {item.page && item.page !== '/changelog' ? (
              <Link to={item.page} className="flex items-start gap-3 px-4 py-3 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-focus">
                {body}
              </Link>
            ) : (
              <div className="flex items-start gap-3 px-4 py-3">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
