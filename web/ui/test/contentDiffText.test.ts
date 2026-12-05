// ContentDiff 여러 줄 글 비교(#20) — 장면 칸(인물 · 일본어 · 한국어) 없이 줄 단위로 맞추고 바뀐 글자를 표시한다.
// 장면 비교 그림을 고정한다.
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ContentDiff, type ContentDiffProps } from '../src/backoffice/ContentDiff.tsx';

const html = (before: object, after: object) => renderToStaticMarkup(h(ContentDiff, { before, after } as never));
const text = (s: string) => s.replace(/<[^>]+>/g, '');
/** 표 몸통의 행(role=row) — 첫 행은 머리 */
const rows = (s: string) => s.split('<div role="row"').slice(2).map((r) => `<div role="row"${r}`);
const cells = (row: string) => row.split('<div role="cell"').slice(1).map((c) => `<div role="cell"${c}`);

describe('ContentDiff — 장면 비교는 전과 같다 (서버 그림)', () => {
  const v2 = [
    { speaker: '미오', ja: '今日も部活？', ko: '오늘도 동아리 해?' },
    { speaker: '하루토', ja: 'うん、大会が近い。', ko: '응, 대회가 가까워.' },
    { speaker: '미오', ja: '頑張ってね！', ko: '힘내!' },
  ];
  const v3 = [
    { speaker: '미오', ja: '今日も部活？', ko: '오늘도 동아리 해?' },
    { speaker: '하루토', ja: 'うん、大会が近いんだ。', ko: '응, 대회가 얼마 안 남았어.' },
    { speaker: '하루토', ja: '終わったら一緒に帰ろう。', ko: '끝나면 같이 가자.' },
    { speaker: '나', ja: 'えっと…', ko: '음…' },
  ];
  it('바뀐 줄 · 더한 줄 · 인물 바뀜', () => {
    expect(html({ label: 'v2 · 배포됨', meta: '10월 28일', lines: v2 }, { label: 'v3 · 검수 중', meta: '11월 5일', lines: v3 })).toMatchSnapshot();
    expect(html({ label: 'v1', lines: v3 }, { label: 'v2', lines: v2 })).toMatchSnapshot();
  });
});

describe('ContentDiff — 여러 줄 글 (lines 에 문자열)', () => {
  const before = { label: 'v1', meta: '11월 2일', lines: ['알림 설정', '', '매일 오전 9시에 복습 알림을 보냅니다.', '주말에는 보내지 않습니다.'] };
  const after = { label: 'v2', lines: ['알림 설정', '', '매일 오전 8시에 복습 알림을 보냅니다.', '방해 금지 시간에는 보내지 않습니다.', '알림은 설정에서 끌 수 있습니다.'] };

  it('인물 · 일본어 칸을 그리지 않는다', () => {
    const out = html(before, after);
    expect(out).not.toContain('lang="ja"');
    expect(out).not.toContain('font-semibold text-text-muted');
    expect(out).toContain('whitespace-pre-wrap');
  });

  it('같은 줄은 나란히, 바뀐 줄은 짝지어 바뀐 글자만 표시', () => {
    const r = rows(html(before, after));
    expect(r).toHaveLength(5);
    // 1 같음 · 2 빈 줄 같음 · 3 바뀜 · 4 바뀜 · 5 더함
    expect(r[0]).not.toContain('aria-label');
    expect(text(r[0]!)).toBe('1알림 설정1알림 설정');
    expect(r[2]).toContain('aria-label="바뀐 줄"');
    const [l, rr] = cells(r[2]!);
    expect(l).toContain('bg-danger-soft');
    expect(rr).toContain('bg-success-soft');
    expect(l).toMatch(/<mark[^>]*line-through[^>]*>9<\/mark>/);
    expect(rr).toMatch(/<mark[^>]*text-success[^>]*>8<\/mark>/);
    expect(r[4]).toContain('aria-label="추가된 줄"');
    expect(text(r[4]!)).toBe('없던 줄+5알림은 설정에서 끌 수 있습니다.');
  });

  it('빈 줄도 한 줄로 남고 높이를 가진다', () => {
    const r = rows(html(before, after));
    const [l, rr] = cells(r[1]!);
    for (const c of [l!, rr!]) {
      expect(c).toContain('whitespace-pre-wrap');
      // 빈 줄도 줄 높이를 차지하도록 폭 없는 공백을 둔다
      expect(c).toContain('​');
    }
    expect(text(r[1]!)).toBe('2​2​');
  });

  it('줄을 빼면 왼쪽만, 오른쪽은 「삭제된 줄」', () => {
    const r = rows(html({ label: 'a', lines: ['하나', '둘', '셋'] }, { label: 'b', lines: ['하나', '셋'] }));
    expect(r).toHaveLength(3);
    expect(r[1]).toContain('aria-label="삭제된 줄"');
    const [l, rr] = cells(r[1]!);
    expect(l).toContain('bg-danger-soft');
    expect(text(l!)).toBe('−2둘');
    expect(rr).toContain('bg-surface-2');
    expect(text(rr!)).toBe('삭제된 줄');
    expect(html({ label: 'a', lines: ['하나', '둘', '셋'] }, { label: 'b', lines: ['하나', '셋'] })).toContain('뺀 줄 <b class="text-danger tabular-nums">1</b>');
  });

  it('긴 줄은 접혀 넘치지 않고, 앞 공백(들여쓰기)을 지킨다', () => {
    const out = html({ label: 'a', lines: ['  들여쓴 줄'] }, { label: 'b', lines: ['  들여쓴 줄'] });
    expect(out).toMatch(/<p class="[^"]*break-words[^"]*whitespace-pre-wrap/);
    expect(text(out)).toContain('  들여쓴 줄');
  });

  it('빈 줄이 글로 바뀌면 바뀐 줄 — 빈 쪽도 높이를 가진다', () => {
    const r = rows(html({ label: 'a', lines: [''] }, { label: 'b', lines: ['새 글'] }));
    expect(r).toHaveLength(1);
    const [l, rr] = cells(r[0]!);
    expect(l).toContain('​');
    expect(rr).toMatch(/<mark[^>]*>새 글<\/mark>/);
  });
});

describe('ContentDiff — 타입', () => {
  it('장면과 여러 줄 글을 섞어 넘기면 타입 오류', () => {
    const scene = { label: 'v1', lines: [{ speaker: '미오', ja: '今日も部活？', ko: '오늘도 동아리 해?' }] };
    const plain = { label: 'v2', lines: ['알림 설정'] };
    // @ts-expect-error 장면과 여러 줄 글은 짝지을 수 없다
    const mixed: ContentDiffProps = { before: scene, after: plain };
    const ok: ContentDiffProps[] = [{ before: scene, after: scene }, { before: plain, after: plain, className: 'mt-2' }];
    expect([mixed, ...ok]).toHaveLength(3);
  });
});
