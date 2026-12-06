// WordTile · AnswerLine 크기(size, 이슈 #31) — 기본(md)은 size 를 더하기 전 서버 그림과 글자 하나까지 같아야 한다.
// 스냅숏은 size 를 더하기 전에 찍어 두었다. 클래스 순서까지 그대로 견준다
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AnswerLine, type AnswerTile } from '../src/learning/AnswerLine.tsx';
import { WordTile, WordTileGroup } from '../src/learning/WordTile.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

const JA: AnswerTile[] = [
  { id: 'desu', text: 'です' },
  { id: 'senpai', text: '{先輩|せんぱい}' },
  { id: 'watashi', text: '{私|わたし}は', pron: '와타시와' },
  { id: 'chugakusei', text: '{中学生|ちゅうがくせい}', label: '中学生' },
];

describe('기본 크기 — size 를 더하기 전 그림 그대로 (서버 그림)', () => {
  it('WordTile 모든 속성 조합', () => {
    for (const state of ['idle', 'correct', 'wrong'] as const) {
      expect(html(h(WordTile, { text: '{私|わたし}は', state }))).toMatchSnapshot();
      expect(html(h(WordTile, { text: 'です', pron: '데스', state, onPress: noop }))).toMatchSnapshot();
    }
    expect(html(h(WordTile, { text: '{中学生|ちゅうがくせい}', empty: true }))).toMatchSnapshot();
    expect(html(h(WordTile, { text: 'かわいいね', pron: '카와이이네', empty: true, className: 'x' }))).toMatchSnapshot();
    expect(html(h(WordTile, { text: '{私|わたし}は', disabled: true }))).toMatchSnapshot();
    expect(html(h(WordTile, { text: 'I', label: 'I (대명사)', layoutId: 'g-a', layout: true, 'data-tile': 'line:a', className: 'x' }))).toMatchSnapshot();
    expect(html(h(WordTile, { text: 'breakfast' }))).toMatchSnapshot();
  });
  it('AnswerLine 모든 속성 조합', () => {
    expect(html(h(AnswerLine, { tiles: JA, value: [], onChange: noop }))).toMatchSnapshot();
    expect(html(h(AnswerLine, { tiles: JA, value: ['watashi'], onChange: noop, placeholder: '눌러 보세요' }))).toMatchSnapshot();
    for (const result of ['correct', 'partial', 'wrong', null] as const)
      expect(html(h(AnswerLine, { tiles: JA, value: ['watashi', 'chugakusei', 'desu'], result, disabled: result !== 'wrong', onChange: noop }))).toMatchSnapshot();
    const en = 'I ate breakfast with my family at home this morning before school'.split(' ').map((w, i) => ({ id: String(i), text: w }));
    expect(html(h(AnswerLine, { tiles: en, value: ['0', '1'], onChange: noop, className: 'x', id: 'q1' }))).toMatchSnapshot();
  });
});

const css = readFileSync(createRequire(import.meta.url).resolve('@tenseigo/design-tokens/tokens.css'), 'utf8');
/** 빌드된 CSS 변수의 숫자 값 — 예: num('--word-tile-sm-min-height') → 44 */
const num = (name: string) => parseFloat(new RegExp(`${name}:\\s*([\\d.]+)`).exec(css)?.[1] ?? 'NaN');
/** 조각 겉(button · 빈 칸 span)의 class 들 — 글자를 감싼 안쪽 span 은 뺀다 */
const faces = (out: string) => [...out.matchAll(/<(?:button|span aria-hidden="true")[^>]*class="([^"]*\bjp inline-flex[^"]*)"/g)].map((m) => m[1]!.split(' '));
const EN = 'I eat breakfast with my family before going to school'.split(' ').map((w, i) => ({ id: String(i), text: w }));
const SM = ['min-h-(--word-tile-sm-min-height)', 'justify-center', 'px-3', 'py-(--word-tile-sm-padding-y)', 'text-body'];
/** 읽기 칸 — 보이지 않는 읽기(빈 칸 한 글자)와 진짜 읽기 */
const blankReadings = (out: string) => out.match(/class="furi-r">\u3000</g)?.length ?? 0;
const readings = (out: string) => out.match(/data-furi="true"/g)?.length ?? 0;

describe('작은 크기(size="sm") — 영어처럼 조각이 많은 문제', () => {
  it('토큰 — 조각 최소 높이 44(누를 수 있는 영역) · 답 줄 64(44 + 8 + 12) · 위아래 여백 2', () => {
    expect(num('--word-tile-sm-min-height')).toBe(44);
    expect(num('--answer-line-sm-min-height')).toBe(44 + 8 + 12);
    expect(num('--word-tile-sm-padding-y')).toBe(2);
  });

  it('WordTile sm — 본문 크기 글자 · 높이 44 · 좌우 여백 한 단계 작게, 일본어 대사 크기는 쓰지 않는다', () => {
    const out = html(h(WordTile, { text: 'breakfast', size: 'sm' }));
    const [c] = faces(out);
    expect(c).toEqual(expect.arrayContaining(SM));
    for (const md of ['text-ja-line', 'px-4', 'min-h-(--word-tile-min-height)', 'justify-end']) expect(c).not.toContain(md);
    // 혼자 쓰는 조각은 자기 글자에 후리가나가 없으면 읽기 자리를 두지 않는다
    expect(readings(out)).toBe(0);
  });

  it('WordTile sm 혼자 — 후리가나가 있으면 읽기를 그대로 그린다', () => {
    const out = html(h(WordTile, { text: '{私|わたし}は', size: 'sm' }));
    expect(faces(out)[0]).toEqual(expect.arrayContaining(SM));
    expect(out).toMatch(/class="furi-r">わたし</);
    expect(blankReadings(out)).toBe(0);
  });

  it('WordTile sm 빈 칸 · 채점 · 발음 줄 · 비활성도 같은 겉 크기', () => {
    for (const p of [{ empty: true }, { state: 'correct' as const }, { state: 'wrong' as const }, { pron: '브렉퍼스트' }, { disabled: true }]) {
      expect(faces(html(h(WordTile, { text: 'breakfast', size: 'sm', ...p })))[0]).toEqual(expect.arrayContaining(SM));
    }
  });

  it('AnswerLine sm — 답 줄 · 보관함 · 빈 칸 모든 조각에 크기가 건너가고 답 줄 최소 높이도 작아진다', () => {
    const out = html(h(AnswerLine, { tiles: EN, value: ['0', '1', '2'], onChange: noop, size: 'sm' }));
    const f = faces(out);
    // 답 줄 3 + 보관함 10(빈 칸 3 포함)
    expect(f).toHaveLength(13);
    for (const c of f) {
      expect(c).toEqual(expect.arrayContaining(SM));
      expect(c).not.toContain('text-ja-line');
    }
    expect(out).toContain('min-h-(--answer-line-sm-min-height)');
    expect(out).not.toContain('min-h-(--answer-line-min-height)');
  });

  it('AnswerLine sm — 조각 하나라도 후리가나가 있으면 후리가나 없는 조각 · 빈 칸도 보이지 않는 읽기 칸을 둔다', () => {
    const tiles = [...EN.slice(0, 4), { id: 'ja', text: '{朝|あさ}ごはん' }];
    const out = html(h(AnswerLine, { tiles, value: ['ja', '0'], onChange: noop, size: 'sm' }));
    const f = faces(out);
    expect(f).toHaveLength(2 + 5);
    // 조각마다 읽기 칸이 하나 — 진짜 읽기(あさ)는 답 줄 하나 · 빈 칸 하나, 나머지 다섯은 보이지 않는 읽기
    expect(readings(out)).toBe(7);
    expect(blankReadings(out)).toBe(5);
    expect(out.match(/class="furi-r">あさ</g)).toHaveLength(2);
    // 겉 class 도 모두 같다
    const key = (c: string[]) => c.filter((x) => /^(min-h|px|py|pb|pt|text-|leading|justify)/.test(x)).sort().join(' ');
    expect(new Set(f.map(key)).size).toBe(1);
    // 읽어 주는 이름에는 보이지 않는 읽기가 끼지 않는다
    expect(out).toContain('aria-label="eat"');
  });

  it('AnswerLine sm — 후리가나가 하나도 없으면 읽기 칸을 두지 않는다', () => {
    expect(readings(html(h(AnswerLine, { tiles: EN, value: ['3'], onChange: noop, size: 'sm' })))).toBe(0);
  });

  it('WordTileGroup — 감싼 조각은 무리의 크기 · 읽기 자리를 따르고, 조각의 size 가 앞선다', () => {
    const grouped = html(h(WordTileGroup, { value: { size: 'sm', ruby: true } }, h(WordTile, { text: 'I' })));
    expect(faces(grouped)[0]).toEqual(expect.arrayContaining(SM));
    expect(blankReadings(grouped)).toBe(1);
    expect(html(h(WordTileGroup, { value: { size: 'sm', ruby: true } }, h(WordTile, { text: 'I', size: 'md' })))).toBe(html(h(WordTile, { text: 'I' })));
  });

  it('size="md" 를 적으면 안 적은 것과 같은 그림이다', () => {
    expect(html(h(WordTile, { text: '{私|わたし}は', pron: '와타시와', size: 'md' }))).toBe(html(h(WordTile, { text: '{私|わたし}は', pron: '와타시와' })));
    expect(html(h(AnswerLine, { tiles: JA, value: ['senpai'], onChange: noop, size: 'md' }))).toBe(html(h(AnswerLine, { tiles: JA, value: ['senpai'], onChange: noop })));
  });
});
