// Highlight — 문장 안 낱말 칠하기. 위치는 코드 포인트 단위, 일본어는 낱말 경계를 가정하지 않는다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Highlight, highlightSegments } from '../src/data-display/Highlight.tsx';

const marked = (segs: { text: string; match: boolean }[]) => segs.filter((s) => s.match).map((s) => s.text);

describe('highlightSegments', () => {
  it('일본어 문장에서 낱말 경계 없이 찾는다', () => {
    expect(highlightSegments('今日は学校に行きます', { query: '学校' })).toEqual([
      { text: '今日は', match: false },
      { text: '学校', match: true },
      { text: 'に行きます', match: false },
    ]);
  });
  it('낱말 여러 개', () => expect(marked(highlightSegments('今日は学校に行きます', { query: ['今日', '行き'] }))).toEqual(['今日', '行き']));
  it('같은 낱말이 여러 번 나오면 모두', () => expect(marked(highlightSegments('ねこがねこを見た', { query: 'ねこ' }))).toEqual(['ねこ', 'ねこ']));
  it('겹치는 범위는 하나로 합친다', () => {
    expect(highlightSegments('あいうえお', { ranges: [{ start: 0, end: 3 }, { start: 2, end: 5 }] })).toEqual([{ text: 'あいうえお', match: true }]);
  });
  it('맞닿은 범위도 하나로 합친다 (읽기 조각을 늘리지 않음)', () => {
    expect(highlightSegments('あいうえお', { ranges: [{ start: 0, end: 2 }, { start: 2, end: 4 }] })).toEqual([
      { text: 'あいうえ', match: true },
      { text: 'お', match: false },
    ]);
  });
  it('겹치는 낱말도 합친다', () => expect(marked(highlightSegments('がっこう', { query: ['がっ', 'っこう'] }))).toEqual(['がっこう']));
  it('반복 글자 안의 겹친 자리도 빠짐없이', () => expect(marked(highlightSegments('あああ', { query: 'ああ' }))).toEqual(['あああ']));
  it('범위는 코드 포인트 — 그림 글자 하나가 한 칸', () => {
    expect(highlightSegments('🍣を食べる', { ranges: [{ start: 0, end: 1 }] })).toEqual([
      { text: '🍣', match: true },
      { text: 'を食べる', match: false },
    ]);
    expect(highlightSegments('🍣を食べる', { query: '食べ' })).toEqual([
      { text: '🍣を', match: false },
      { text: '食べ', match: true },
      { text: 'る', match: false },
    ]);
  });
  it('히라가나와 가타카나는 다른 글자', () => expect(marked(highlightSegments('カタカナ', { query: 'かた' }))).toEqual([]));
  it('라틴 글자는 대소문자를 가리지 않는 것이 기본, 끌 수 있다', () => {
    expect(marked(highlightSegments('Tokyo TOKYO tokyo', { query: 'tokyo' }))).toEqual(['Tokyo', 'TOKYO', 'tokyo']);
    expect(marked(highlightSegments('Tokyo TOKYO tokyo', { query: 'tokyo', ignoreCase: false }))).toEqual(['tokyo']);
  });
  it('소문자로 바꾸면 길이가 달라지는 글자도 위치가 어긋나지 않는다', () => {
    expect(highlightSegments('İstanbul city', { query: 'city' })).toEqual([
      { text: 'İstanbul ', match: false },
      { text: 'city', match: true },
    ]);
  });
  it('밖으로 나간 범위는 자르고, 거꾸로 된 범위는 버린다', () => {
    expect(highlightSegments('あいう', { ranges: [{ start: -2, end: 1 }, { start: 2, end: 99 }, { start: 2, end: 1 }] })).toEqual([
      { text: 'あ', match: true },
      { text: 'い', match: false },
      { text: 'う', match: true },
    ]);
  });
  it('찾을 것이 없으면 통째로 한 조각, 빈 글은 빈 배열', () => {
    expect(highlightSegments('あいう', { query: '' })).toEqual([{ text: 'あいう', match: false }]);
    expect(highlightSegments('あいう', { query: [] })).toEqual([{ text: 'あいう', match: false }]);
    expect(highlightSegments('', { query: 'あ' })).toEqual([]);
  });
  it('query 와 ranges 를 함께 주면 둘 다 칠한다', () => {
    expect(marked(highlightSegments('今日は学校', { query: '学校', ranges: [{ start: 0, end: 2 }] }))).toEqual(['今日', '学校']);
  });
});

describe('Highlight 서버 그림', () => {
  it('맞는 곳만 <mark>, 읽어 줄 글자를 더하지 않는다', () => {
    const out = renderToStaticMarkup(h(Highlight, { text: '今日は学校に行きます', query: '学校', lang: 'ja' }));
    expect(out).toMatch(/^<span lang="ja"[^>]*>今日は<mark class="[^"]*bg-accent-soft[^"]*">学校<\/mark>に行きます<\/span>$/);
  });
  it('tone 으로 칠을 바꾼다', () => {
    expect(renderToStaticMarkup(h(Highlight, { text: 'あい', query: 'あ', tone: 'correct' }))).toContain('bg-correct-soft');
  });
});
