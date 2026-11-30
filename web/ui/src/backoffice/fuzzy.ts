/* 명령 팔레트용 흐린 검색 — 질의 글자가 순서대로 다 들어 있으면 맞는다. 붙어 있을수록, 낱말 첫 글자일수록 점수가 높다. */

export interface FuzzyMatch {
  score: number;
  /** 맞은 글자의 위치 (강조 표시용) — 코드포인트 단위라 `[...text]` 의 번호와 같다 (이모지 같은 두 칸 글자가 있어도 어긋나지 않는다) */
  indices: number[];
}

const isWordStart = (chars: string[], i: number) => i === 0 || /[\s/·\-_]/.test(chars[i - 1]!);

export function fuzzyMatch(query: string, text: string): FuzzyMatch | null {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, indices: [] };
  const t = [...text].map((c) => c.toLowerCase());
  const indices: number[] = [];
  let score = 0;
  let from = 0;
  for (const ch of q) {
    if (ch === ' ') continue;
    const i = t.indexOf(ch, from);
    if (i < 0) return null;
    score += 1;
    if (indices.length && i === indices[indices.length - 1]! + 1) score += 5;
    if (isWordStart(t, i)) score += 3;
    indices.push(i);
    from = i + 1;
  }
  // 앞쪽에서 맞을수록 조금 더
  return { score: score - (indices[0] ?? 0) * 0.01, indices };
}
