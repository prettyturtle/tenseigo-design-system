/* 장면 두 버전 비교 — 줄 단위 최장 공통 부분(LCS)으로 맞추고, 연달아 빠지고 더해진 줄은 "바뀐 줄"로 짝짓는다. */

export type DiffKind = 'same' | 'changed' | 'added' | 'removed';

export interface DiffRow<T> {
  kind: DiffKind;
  before?: T;
  after?: T;
}

export function diffLines<T>(before: T[], after: T[], same: (a: T, b: T) => boolean): DiffRow<T>[] {
  const n = before.length;
  const m = after.length;
  // lcs[i][j] = before[i..] 와 after[j..] 의 공통 길이
  const lcs = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i]![j] = same(before[i]!, after[j]!) ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);

  const out: DiffRow<T>[] = [];
  let removed: T[] = [];
  let added: T[] = [];
  const flush = () => {
    const pairs = Math.min(removed.length, added.length);
    for (let k = 0; k < pairs; k++) out.push({ kind: 'changed', before: removed[k], after: added[k] });
    for (const b of removed.slice(pairs)) out.push({ kind: 'removed', before: b });
    for (const a of added.slice(pairs)) out.push({ kind: 'added', after: a });
    removed = [];
    added = [];
  };
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && same(before[i]!, after[j]!)) {
      flush();
      out.push({ kind: 'same', before: before[i], after: after[j] });
      i++;
      j++;
    } else if (j < m && (i >= n || lcs[i]![j + 1]! >= lcs[i + 1]![j]!)) added.push(after[j++]!);
    else removed.push(before[i++]!);
  }
  flush();
  return out;
}

export interface TextPart {
  text: string;
  changed: boolean;
}

/** 한 줄 안에서 바뀐 범위 — 앞뒤 공통 부분을 떼고 남은 가운데를 표시한다 (대사 한 줄은 짧아서 이 정도로 충분하다) */
export function diffText(a: string, b: string): [TextPart[], TextPart[]] {
  const ca = [...a];
  const cb = [...b];
  let pre = 0;
  while (pre < ca.length && pre < cb.length && ca[pre] === cb[pre]) pre++;
  let suf = 0;
  while (suf < ca.length - pre && suf < cb.length - pre && ca[ca.length - 1 - suf] === cb[cb.length - 1 - suf]) suf++;
  const parts = (cs: string[]): TextPart[] =>
    [
      { text: cs.slice(0, pre).join(''), changed: false },
      { text: cs.slice(pre, cs.length - suf).join(''), changed: true },
      { text: cs.slice(cs.length - suf).join(''), changed: false },
    ].filter((p) => p.text);
  return [parts(ca), parts(cb)];
}
