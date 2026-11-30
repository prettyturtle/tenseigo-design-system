/* 받침에 따라 바뀌는 조사(이/가 · 을/를 · 은/는 · 와/과 · (으)로) — 변수 뒤에 조사를 붙여야 할 때만 쓴다 (docs/writing-guide.md 6장). */

type Final = 'none' | 'rieul' | 'other';

// 숫자를 읽은 끝소리 — 영 일 이 삼 사 오 육 칠 팔 구 (10 · 100 · 1000 도 끝자리 0 처럼 받침이 있다: 십 · 백 · 천)
const DIGIT: readonly Final[] = ['other', 'rieul', 'none', 'other', 'none', 'none', 'other', 'rieul', 'rieul', 'none'];
// 대문자 약어는 글자 이름으로 읽는다 — 엘(L) · 엠(M) · 엔(N)만 받침이 있다 (API → 에이피아이)
const LETTER: Partial<Record<string, Final>> = { L: 'rieul', M: 'other', N: 'other' };

/** 끝소리. 모르면 null — 소문자 영어(file · cache)는 발음을 알 수 없고, 가나 · 한자 · 기호도 그렇다 */
function finalOf(word: string): Final | null {
  // 닫는 따옴표 · 괄호 · 공백은 건너뛰고 그 앞 글자를 본다 (「인사」 → 사)
  const s = word.replace(/[」』"'’”)\]）\s]+$/u, '');
  const ch = s.at(-1) ?? '';
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    const j = (code - 0xac00) % 28;
    return j === 0 ? 'none' : j === 8 ? 'rieul' : 'other';
  }
  if (/[0-9]/.test(ch)) return DIGIT[Number(ch)]!;
  // 대문자로만 끝나는 낱말(API · SNS)만 약어로 본다. 소문자가 섞이면(iPhone · Excel) 발음을 모른다
  if (/[A-Z]/.test(ch) && /(?:^|[^A-Za-z])[A-Z]+$/.test(s)) return LETTER[ch] ?? 'none';
  return null;
}

/**
 * word 뒤에 붙일 조사. withFinal 은 받침 뒤 꼴(이 · 을 · 은 · 과 · 으로), without 은 받침 없을 때 꼴(가 · 를 · 는 · 와 · 로).
 * 으로/로 는 ㄹ 받침 뒤에도 「로」(서울로). 끝소리를 모르면 둘 다 적는다 — 「이(가)」 「(으)로」.
 */
export function josa(word: string, withFinal: string, without: string): string {
  const fin = finalOf(word);
  const roLike = withFinal === `으${without}`;
  if (fin === null) return roLike ? `(으)${without}` : `${withFinal}(${without})`;
  if (fin === 'none' || (roLike && fin === 'rieul')) return without;
  return withFinal;
}

/** 「{name:이/가}」처럼 조사 표시가 붙은 자리를 값 + 맞는 조사로 채운다. 표시 없는 「{name}」은 값만, 없는 키는 그대로 둔다 */
export function fillJosa(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)(?::([^/{}]+)\/([^/{}]+))?\}/g, (m, k: string, a?: string, b?: string) => {
    if (!(k in vars)) return m;
    const v = vars[k]!;
    return a && b ? v + josa(v, a, b) : v;
  });
}
