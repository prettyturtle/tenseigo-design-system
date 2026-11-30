/* 글자로 바로 가기(APG typeahead) — 목록 · 나무 · 고르기에서 친 글자로 시작하는 칸을 찾는다. */

export interface TypeaheadItem {
  readonly label: string;
  /** 앞 표시(국가 번호 · 기호) — 친 글자 그대로(대소문자 구분) 앞부분이 맞아도 찾는다 */
  readonly prefix?: string;
  readonly disabled?: boolean;
}

/** 이 안에 이어 친 글자는 한 낱말로 본다 */
export const TYPEAHEAD_MS = 500;

/** 친 글자를 버퍼에 더한다 — TYPEAHEAD_MS 안이면 잇고, 아니면 새로 시작. now 는 이벤트의 timeStamp */
export function typeaheadBuffer(prev: { text: string; at: number }, key: string, now: number, ms = TYPEAHEAD_MS): { text: string; at: number } {
  return { text: now - prev.at < ms ? prev.text + key : key, at: now };
}

/**
 * 한 글자(또는 같은 글자를 거듭)면 지금 칸 다음부터, 여러 글자면 지금 칸부터 앞부분이 맞는 칸. 끝에서 처음으로 돈다.
 * 라벨은 대소문자를 가리지 않는다. 꺼진 칸은 건너뛴다. 없으면 -1. current 가 -1 이면 처음부터
 */
export function typeaheadIndex(items: readonly (string | TypeaheadItem)[], current: number, query: string): number {
  const chars = [...query.toLowerCase()];
  if (chars.length === 0 || items.length === 0) return -1;
  const same = chars.every((c) => c === chars[0]);
  const needle = same ? chars[0]! : chars.join('');
  const raw = [...query];
  const rawNeedle = same ? raw[0]! : query;
  const start = Math.max(0, same ? current + 1 : current);
  for (let k = 0; k < items.length; k++) {
    const j = (start + k) % items.length;
    const it = items[j]!;
    if (typeof it === 'string') {
      if (it.toLowerCase().startsWith(needle)) return j;
    } else if (!it.disabled && (it.label.toLowerCase().startsWith(needle) || it.prefix?.startsWith(rawNeedle))) return j;
  }
  return -1;
}
