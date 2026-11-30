// Wave 4 v-content — Price(판매가 · 정가 · 할인율 · 부터 · 단위 가격) · CommentThread(작성자 줄 · 좋아요 · 답글 · 메뉴 · 답글 더 보기 · 삭제된 댓글)
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CommentThread, type CommentData } from '../src/data-display/CommentThread.tsx';
import { discountPercent, Price } from '../src/data-display/Price.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const ja = (node: ReactNode) => html(h(UiTextProvider, { locale: 'ja', children: node }));
const text = (s: string) => s.replace(/<[^>]+>/g, '');

describe('discountPercent — 깎인 비율(내림)', () => {
  it('12,900 → 9,900 은 23%', () => expect(discountPercent(9900, 12900)).toBe(23));
  it('정가가 없거나 판매가가 같거나 크면 0', () => {
    expect(discountPercent(9900, undefined)).toBe(0);
    expect(discountPercent(9900, 9900)).toBe(0);
    expect(discountPercent(9900, 8000)).toBe(0);
  });
  it('정가가 0 이하면 0', () => expect(discountPercent(0, 0)).toBe(0));
  it('딱 떨어지는 비율은 한 칸 아래로 내려가지 않는다 (소수 오차)', () => {
    expect(discountPercent(900, 1000)).toBe(10);
    expect(discountPercent(8000, 10000)).toBe(20);
    expect(discountPercent(400, 500)).toBe(20);
    expect(discountPercent(1100, 2000)).toBe(45);
    expect(discountPercent(9900, 12900)).toBe(23);
  });
  it('100원 단위 20,000원까지 모든 짝이 정수 계산과 같다', () => {
    for (let o = 100; o <= 20000; o += 100) for (let a = 100; a < o; a += 100) expect(discountPercent(a, o)).toBe(Math.floor(((o - a) * 100 - (((o - a) * 100) % o)) / o));
  });
});

describe('Price', () => {
  it('판매가만 — 원 단위 글자', () => expect(text(html(h(Price, { amount: 12900 })))).toBe('12,900원'));
  it('정가는 줄 긋고 화면 읽기에 「정가」, 판매가는 「판매가」, 할인율은 「할인」', () => {
    const out = html(h(Price, { amount: 9900, original: 12900 }));
    expect(out).toMatch(/<s[^>]*><span class="sr-only">정가 <\/span>12,900원<\/s>/);
    expect(out).toContain('<span class="sr-only">판매가 </span>');
    expect(text(out)).toContain('23% 할인');
  });
  it('showDiscount={false} 면 할인율 없음', () => expect(text(html(h(Price, { amount: 9900, original: 12900, showDiscount: false })))).not.toContain('%'));
  it('정가가 판매가 이하면 줄 그은 값을 그리지 않는다', () => expect(html(h(Price, { amount: 9900, original: 9900 }))).not.toMatch(/<s[\s>]/));
  it('부터', () => expect(text(html(h(Price, { amount: 9900, from: true })))).toBe('9,900원부터'));
  it('단위 가격 줄', () => expect(text(html(h(Price, { amount: 12900, unit: { amount: 1290, per: '100g' } })))).toContain('100g당 1,290원'));
  it('통화 · 언어를 넘기면 그대로', () => expect(text(html(h(Price, { amount: 1200, currency: 'JPY', locale: 'ja-JP' })))).toBe('1,200円'));
  it('일본어 화면', () => {
    const out = text(ja(h(Price, { amount: 9900, original: 12900, from: true })));
    expect(out).toContain('定価');
    expect(out).toContain('〜');
  });
  it('크기 — sm · md · lg 글자 크기가 다르다', () => {
    const cls = (size: 'sm' | 'md' | 'lg') => html(h(Price, { amount: 1, size }));
    expect(new Set([cls('sm'), cls('md'), cls('lg')]).size).toBe(3);
  });
});

const NOW = '2026-11-27T12:00:00+09:00';
const comments: CommentData[] = [
  {
    id: 'c1',
    author: { name: '지민' },
    date: '2026-11-27T11:57:00+09:00',
    body: '이 장면 너무 좋아요',
    likes: 3,
    liked: true,
    replies: [{ id: 'r1', author: { name: '하루' }, date: '2026-11-27T11:59:00+09:00', body: '저도요', mine: true }],
    replyCount: 4,
  },
  { id: 'c2', author: { name: '민수' }, date: '2026-11-26T09:00:00+09:00', body: '', deleted: true },
];

describe('CommentThread', () => {
  const out = html(h(CommentThread, { comments, serverNow: NOW, onLike: () => {}, onReply: () => {}, onMoreReplies: () => {}, onReport: () => {}, onDelete: () => {} }));
  it('목록 이름 · 작성자 · 상대 시간 · 본문', () => {
    expect(out).toContain('aria-label="댓글"');
    expect(out).toContain('지민');
    expect(out).toContain('3분 전');
    expect(out).toContain('이 장면 너무 좋아요');
  });
  it('좋아요 — 누른 상태와 개수', () => {
    expect(out).toMatch(/aria-label="좋아요"[^>]*aria-pressed="true"|aria-pressed="true"[^>]*aria-label="좋아요"/);
    expect(text(out)).toContain('3');
  });
  it('답글 버튼 · 메뉴 버튼', () => {
    expect(out).toMatch(/<button[^>]*>.*?답글</);
    expect(out).toContain('aria-label="댓글 메뉴"');
  });
  it('답글은 한 단계 안 목록, 남은 답글은 「답글 n개 더 보기」', () => {
    expect(out).toContain('aria-label="지민 댓글의 답글"');
    expect(out).toContain('답글 3개 더 보기');
  });
  it('삭제된 댓글 — 자리글만, 작성자 · 동작 없음', () => {
    expect(out).toContain('삭제된 댓글이에요.');
    expect(out).not.toContain('민수');
  });
  it('콜백이 없으면 그 버튼도 없다', () => {
    const bare = html(h(CommentThread, { comments: [{ id: 'x', author: { name: 'a' }, date: NOW, body: 'b', likes: 2 }], serverNow: NOW }));
    expect(bare).not.toContain('aria-label="좋아요"');
    expect(bare).not.toContain('댓글 메뉴');
    expect(text(bare)).not.toContain('답글');
  });
  it('replyTo 인 댓글 아래에 replyComposer, 맨 아래에 composer', () => {
    const o = html(h(CommentThread, { comments, serverNow: NOW, replyTo: 'c1', replyComposer: h('div', { id: 'rc' }), composer: h('div', { id: 'cc' }) }));
    expect(o.indexOf('id="rc"')).toBeGreaterThan(o.indexOf('저도요'));
    expect(o.indexOf('id="rc"')).toBeLessThan(o.indexOf('삭제된 댓글이에요.'));
    expect(o.indexOf('id="cc"')).toBeGreaterThan(o.indexOf('삭제된 댓글이에요.'));
  });
  it('일본어 화면', () => {
    const o = ja(h(CommentThread, { comments, serverNow: NOW, onLike: () => {}, onReply: () => {}, onMoreReplies: () => {} }));
    expect(o).toContain('返信');
    expect(o).toContain('削除されたコメントです。');
  });
});
