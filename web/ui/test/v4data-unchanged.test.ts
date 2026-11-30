// 보강 V4 — AuditLog 의 줄 모양을 Timeline 으로 옮겨도 서버 그림이 글자 하나까지 같아야 한다. 옮기기 전에 찍은 스냅숏과 비교
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AuditLog, type AuditEntry } from '../src/backoffice/AuditLog.tsx';

// Timeline 은 보여 주기(앱) 부품이라 간격 눈금 밖 값(7 · 2.5 · 3.5 · 0.5)을 spacing 배수로 적는다.
// Tailwind 에서 size-7 은 calc(var(--spacing) * 7) 이라 같은 값이고, 3rem · 1.75rem 은 기본 글자 크기(16px)에서 48 · 28px 로 같다 — 그 이름만 옛 이름으로 되돌려 견준다
const SAME: [string, string][] = [
  ['grid-cols-[calc(var(--spacing)*12)_calc(var(--spacing)*7)_minmax(0,1fr)]', 'grid-cols-[3rem_1.75rem_minmax(0,1fr)]'],
  ['gap-x-[calc(var(--spacing)*2.5)]', 'gap-x-2.5'],
  ['pb-[calc(var(--spacing)*3.5)]', 'pb-3.5'],
  ['top-[calc(var(--spacing)*7)]', 'top-7'],
  ['-bottom-[calc(var(--spacing)*3.5)]', '-bottom-3.5'],
  ['size-[calc(var(--spacing)*7)]', 'size-7'],
  ['pt-[calc(var(--spacing)*0.5)]', 'pt-0.5'],
];
const html = (node: unknown) => SAME.reduce((s, [now, before]) => s.split(now).join(before), renderToStaticMarkup(node as never));

const entries: AuditEntry[] = [
  { id: '1', at: '2026-11-05T02:58:00Z', actor: '하나', kind: 'publish', action: '배포했어요', target: 'S-1042 放課後の部活' },
  { id: '2', at: '2026-11-05T01:10:00Z', actor: '음성 생성', system: true, kind: 'audio', action: '음성 12개를 만들었어요', detail: '유사도 0.93' },
  { id: '3', at: '2026-11-05T00:40:00Z', actor: '켄', kind: 'review', action: '검수를 요청했어요' },
  { id: '4', at: '2026-11-04T08:00:00Z', actor: '하나', kind: 'fail', action: '음성 생성 실패', target: '대사 5' },
  { id: '5', at: '2026-11-03T08:00:00Z', actor: '하나', kind: 'create', action: '만들었어요' },
  { id: '6', at: '2026-11-03T07:00:00Z', actor: '하나', kind: 'edit', action: '고쳤어요' },
  { id: '7', at: '2026-11-03T06:00:00Z', actor: '하나', kind: 'delete', action: '지웠어요' },
];

describe('보강 V4 — AuditLog 는 Timeline 으로 옮겨도 전과 같다 (서버 그림)', () => {
  it('지금 시각이 있을 때 · 없을 때 · 더 보기', () => {
    expect(html(h(AuditLog, { entries, now: '2026-11-05T03:00:00Z' }))).toMatchSnapshot();
    expect(html(h(AuditLog, { entries }))).toMatchSnapshot();
    expect(html(h(AuditLog, { entries: entries.slice(0, 2), now: '2026-11-05T03:00:00Z', hasMore: true, onLoadMore: () => {}, label: '장면 기록' }))).toMatchSnapshot();
  });
});
