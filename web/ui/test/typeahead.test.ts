// lib/typeahead — 글자로 바로 가기. Tree(여러 글자 · 같은 글자 거듭)와 Select · MultiSelect(한 글자 · 꺼진 칸 건너뜀 · 앞 표시)의 옛 코드와 맞춘다
import { describe, expect, it } from 'vitest';
import { TYPEAHEAD_MS, typeaheadBuffer, typeaheadIndex } from '../src/lib/typeahead.ts';

/* ── 옛 코드 (2026-11-27 그대로) ── */
// data-display/Tree.tsx typeaheadIndex
function oldTree(labels: readonly string[], current: number, query: string): number {
  const chars = [...query.toLowerCase()];
  if (chars.length === 0 || labels.length === 0) return -1;
  const same = chars.every((c) => c === chars[0]);
  const needle = same ? chars[0]! : chars.join('');
  const start = Math.max(0, same ? current + 1 : current);
  for (let k = 0; k < labels.length; k++) {
    const j = (start + k) % labels.length;
    if (labels[j]!.toLowerCase().startsWith(needle)) return j;
  }
  return -1;
}
// inputs/Select.tsx · MultiSelect.tsx 의 글자로 바로 가기 (찾은 칸, 없으면 -1)
type Opt = { label: string; prefix?: string; disabled?: boolean };
function oldSelect(options: Opt[], from: number, k: string): number {
  const n = options.length;
  for (let s = 1; s <= n; s++) {
    const i = (from + s + n) % n;
    const o = options[i]!;
    if (!o.disabled && (o.label.toLowerCase().startsWith(k.toLowerCase()) || o.prefix?.startsWith(k))) return i;
  }
  return -1;
}
// Tree · JsonViewer · Cascader 의 이어 치기
const oldBuffer = (prev: { text: string; at: number }, key: string, now: number) => ({ text: now - prev.at < 500 ? prev.text + key : key, at: now });

const LABELS = ['Apple', 'apricot', 'Banana', 'blueberry', 'Cherry', 'あめ', 'いちご', 'Avocado', 'aa', 'Ab'];
const QUERIES = ['', 'a', 'A', 'aa', 'aaa', 'ap', 'AP', 'b', 'bl', 'c', 'z', 'あ', 'い', 'av', 'ab'];

describe('typeaheadIndex ≡ 옛 Tree', () => {
  it('글자열 · 지금 줄 · 빈 목록 전부', () => {
    for (const labels of [LABELS, [], ['a'], ['B', 'b', 'B']])
      for (let cur = -1; cur <= labels.length; cur++)
        for (const q of QUERIES) expect(typeaheadIndex(labels, cur, q), `${labels.length} ${cur} "${q}"`).toBe(oldTree(labels, cur, q));
  });
});

describe('typeaheadIndex ≡ 옛 Select (한 글자)', () => {
  const options: Opt[] = [
    { label: 'Korea', prefix: '+82' },
    { label: 'Japan', prefix: '+81' },
    { label: 'kenya', disabled: true },
    { label: 'Jordan' },
    { label: 'Kazakhstan', prefix: 'KZ' },
    { label: '한국', prefix: '🇰🇷' },
  ];
  it('꺼진 칸은 건너뛰고 앞 표시는 대소문자를 가린다', () => {
    for (let from = -1; from < options.length; from++)
      for (const k of ['k', 'K', 'j', 'J', '+', 'z', '한', 'z'])
        expect(typeaheadIndex(options, from, k), `${from} ${k}`).toBe(oldSelect(options, from, k));
  });
  it('앞 표시 KZ 는 대문자 K 로만 맞는다 (라벨은 대소문자 무시)', () => {
    expect(typeaheadIndex([{ label: 'xx', prefix: 'KZ' }], -1, 'K')).toBe(0);
    expect(typeaheadIndex([{ label: 'xx', prefix: 'KZ' }], -1, 'k')).toBe(-1);
  });
});

describe('typeaheadBuffer ≡ 옛 이어 치기 (0.5초)', () => {
  it('0.5초 안이면 잇고, 아니면 새로', () => {
    expect(TYPEAHEAD_MS).toBe(500);
    for (const [prev, key, now] of [
      [{ text: 'ab', at: 1000 }, 'c', 1499],
      [{ text: 'ab', at: 1000 }, 'c', 1500],
      [{ text: '', at: 0 }, 'x', 10],
      [{ text: 'q', at: 0 }, 'x', 600],
    ] as const)
      expect(typeaheadBuffer(prev, key, now)).toEqual(oldBuffer(prev, key, now));
  });
});
