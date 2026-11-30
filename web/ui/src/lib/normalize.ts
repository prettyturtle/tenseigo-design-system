/* 찾기 글자 맞추기 — 전각 · 반각(ＡＢＣ · ｶﾅ · ①)과 대소문자를 가리지 않고 찾는다. */

/** 찾을 글자 · 찾을 곳을 같은 꼴로 — NFKC 로 전각 · 반각을 맞추고 소문자로 */
export const normalizeQuery = (s: string): string => s.normalize('NFKC').toLowerCase();

/** fields(라벨 · 앞 표시 · 검색 낱말) 어디에든 query 가 들어 있나. 앞뒤 공백을 뺀 query 가 비었으면 true */
export function matchesQuery(query: string, fields: readonly (string | undefined)[]): boolean {
  const q = normalizeQuery(query.trim());
  return !q || fields.some((f) => f !== undefined && normalizeQuery(f).includes(q));
}
