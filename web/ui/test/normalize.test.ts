// lib/normalize — 찾기 글자 맞추기. Combobox · Cascader · TagInput 의 옛 norm(NFKC + 소문자)과 같고, TransferList 도 전각을 찾게 된다
import { describe, expect, it } from 'vitest';
import { matchesQuery, normalizeQuery } from '../src/lib/normalize.ts';

/* ── 옛 코드 (2026-11-27 그대로) ── */
const norm = (s: string) => s.normalize('NFKC').toLowerCase();
type Opt = { label: string; prefix?: string; keywords?: string[] };
// inputs/Combobox.tsx filterOptions
function oldCombobox(options: Opt[], query: string): Opt[] {
  const q = norm(query.trim());
  if (!q) return options;
  return options.filter((o) => [o.label, o.prefix ?? '', ...(o.keywords ?? [])].some((s) => norm(s).includes(q)));
}
// backoffice/TransferList.tsx transferFilter
function oldTransfer(options: Opt[], query: string): Opt[] {
  const q = query.trim().toLowerCase();
  return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
}

const OPTIONS: Opt[] = [
  { label: 'Tokyo', prefix: '東', keywords: ['とうきょう', 'TYO'] },
  { label: 'ＯＳＡＫＡ', keywords: ['おおさか'] },
  { label: 'ｶﾀｶﾅ' },
  { label: 'Seoul', prefix: '+82' },
  { label: '서울특별시' },
  { label: '①番' },
];
const QUERIES = ['', '  ', 'tok', 'TOK', 'ｔｏｋ', 'osaka', 'Osa', 'カタ', 'ｶﾀ', '82', '＋８２', '서울', '1番', ' seo ', 'tyo', 'zzz', '　tokyo　'];

describe('normalizeQuery', () => {
  it('전각 · 반각 가나 · 대소문자를 맞춘다', () => {
    expect(normalizeQuery('ＡＢＣ')).toBe('abc');
    expect(normalizeQuery('ｶﾀｶﾅ')).toBe('カタカナ');
    expect(normalizeQuery('①')).toBe('1');
    for (const s of [...QUERIES, ...OPTIONS.map((o) => o.label)]) expect(normalizeQuery(s)).toBe(norm(s));
  });
});

describe('matchesQuery', () => {
  it('Combobox filterOptions 와 같다 (라벨 · 앞 표시 · 검색 낱말)', () => {
    for (const q of QUERIES)
      expect(
        OPTIONS.filter((o) => matchesQuery(q, [o.label, o.prefix, ...(o.keywords ?? [])])),
        `"${q}"`,
      ).toEqual(oldCombobox(OPTIONS, q));
  });
  it('TransferList — 반각 글자는 옛 결과와 같고, 전각 글자도 찾는다', () => {
    for (const q of ['', 'tok', 'TOK', 'seo', '서울', 'zzz'])
      expect(
        OPTIONS.filter((o) => matchesQuery(q, [o.label])),
        `"${q}"`,
      ).toEqual(oldTransfer(OPTIONS, q));
    expect(oldTransfer(OPTIONS, 'osaka')).toEqual([]);
    expect(OPTIONS.filter((o) => matchesQuery('osaka', [o.label])).map((o) => o.label)).toEqual(['ＯＳＡＫＡ']);
  });
  it('빈 검색어는 모두 맞음, 빈 칸 · undefined 는 건너뜀', () => {
    expect(matchesQuery(' ', [])).toBe(true);
    expect(matchesQuery('a', [undefined, ''])).toBe(false);
  });
});
