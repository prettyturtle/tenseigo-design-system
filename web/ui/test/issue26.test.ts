// 개선 요청 #26 — 일본어 표현도 글 칸에 쌓기(layout="stacked"): 낱말과 문장을 섞은 목록에서 뜻 칸 시작과 줄 선이 줄마다 같다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { List } from '../src/data-display/List.tsx';
import { WordEntry, type WordEntryProps } from '../src/learning/WordEntry.tsx';

const html = (p: WordEntryProps) => renderToStaticMarkup(h(List, { children: h(WordEntry, p) }));
const sentence = { word: 'よろしくお{願|ねが}いします', meaning: '잘 부탁합니다', pos: '문장', audioSrc: '/a.mp3', firstScene: '입학식' };
const LEADING = 'shrink-0 items-center py-3 pl-4';
const TRAILING = 'flex shrink-0 items-center text-body text-text-muted';

describe('WordEntry layout="stacked" — 일본어 표현을 글 칸 맨 위에', () => {
  const out = html({ ...sentence, layout: 'stacked' });
  it('앞 칸이 없다 — 줄마다 글 칸이 같은 자리에서 시작한다', () => {
    expect(out).not.toContain(LEADING);
    expect(out).toContain('pl-4');
  });
  it('표현은 일본어 — lang="ja" · 일본어 글꼴 · 일본어 줄 높이 · 칸 폭에서 줄바꿈되는 블록', () => {
    expect(out).toMatch(/<span lang="ja" class="jp block text-ja-line wrap-break-word">/);
  });
  it('후리가나가 그대로 붙고, 읽기는 화면 읽기에서 숨긴다', () => {
    expect(out).toContain('<span data-furi="true" aria-hidden="true" class="furi-r">ねが</span>');
    expect(out).toContain('願');
  });
  it('읽는 순서 — 표현, 그 아래 뜻(흐린 본문 글자), 그다음 장면', () => {
    const at = out.indexOf('lang="ja"');
    expect(at).toBeGreaterThan(-1);
    expect(out.indexOf('잘 부탁합니다')).toBeGreaterThan(at);
    expect(out).toContain('<span class="block text-text-muted">잘 부탁합니다</span>');
    expect(out.indexOf('처음 만난 장면: 입학식')).toBeGreaterThan(out.indexOf('잘 부탁합니다'));
  });
  it('표시 · 품사는 표현 위 한 줄, 뒤 칸에는 듣기만 — 이름은 후리가나를 뺀 글자', () => {
    const b = html({ ...sentence, layout: 'stacked', badge: h('i', null, 'NEW') });
    const marks = b.indexOf('NEW');
    expect(marks).toBeGreaterThan(-1);
    expect(b.indexOf('문장')).toBeGreaterThan(marks);
    expect(b.indexOf('lang="ja"')).toBeGreaterThan(b.indexOf('문장'));
    const trailing = b.slice(b.indexOf(TRAILING));
    expect(trailing).toContain('aria-label="よろしくお願いします 듣기"');
    expect(trailing).not.toContain('NEW');
    expect(trailing).not.toContain('문장');
  });
  it('듣기가 없으면 뒤 칸을 그리지 않는다', () => {
    expect(html({ word: '{今日|きょう}', meaning: '오늘', pos: '명사', layout: 'stacked' })).not.toContain(TRAILING);
  });
  it('발음 줄은 표현 아래 · 뜻 위', () => {
    const p = html({ word: '{今日|きょう}', meaning: '오늘', pron: '[쿄오]', layout: 'stacked' });
    expect(p.indexOf('[쿄오]')).toBeGreaterThan(p.indexOf('きょう'));
    expect(p.indexOf('[쿄오]')).toBeLessThan(p.indexOf('오늘'));
    expect(p).toContain('<span class="pron">[쿄오]</span>');
  });
  it('ja-JP · 빈 값도 일본어로 쌓는다', () => {
    for (const lang of ['ja-JP', '']) expect(html({ ...sentence, lang, layout: 'stacked' })).toBe(out);
  });
});

describe('WordEntry layout — 기본과 같은 값', () => {
  it('일본어의 horizontal 은 주지 않은 것과 같다', () => {
    expect(html({ ...sentence, layout: 'horizontal' })).toBe(html(sentence));
  });
  it('일본어가 아니면 늘 쌓인 모양 — layout 을 보지 않는다', () => {
    const en = { word: 'break the ice', meaning: '어색함을 깨다', pos: '관용구', audioSrc: '/a.mp3', lang: 'en' };
    for (const layout of ['horizontal', 'stacked'] as const) expect(html({ ...en, layout })).toBe(html(en));
  });
});
