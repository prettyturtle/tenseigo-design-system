// 후리가나 표기 `{글자|읽기}` 다루기 — RubyText 가 그리고, 읽어 주는 이름 · 소리 · 채점은 글자만 꺼내 쓴다

export interface RubySegment {
  text: string;
  /** 후리가나. 없으면 그냥 글자 */
  reading?: string;
}

/** `{今日|きょう}もお{疲|つか}れ。` 처럼 `{글자|읽기}` 로 적은 문자열을 조각으로 나눈다. */
export function parseRuby(source: string): RubySegment[] {
  const out: RubySegment[] = [];
  const re = /\{([^|{}]+)\|([^{}]+)\}/g;
  let last = 0;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    if (m.index > last) out.push({ text: source.slice(last, m.index) });
    out.push({ text: m[1]!, reading: m[2]! });
    last = m.index + m[0].length;
  }
  if (last < source.length) out.push({ text: source.slice(last) });
  return out;
}

/** 후리가나를 뺀 글자 — `{今日|きょう}も` → 今日も (읽어 주는 이름 · 비교용) */
export const rubyPlain = (source: string): string =>
  parseRuby(source)
    .map((s) => s.text)
    .join('');

/** 한자 자리를 읽기로 바꾼 글자 — `{今日|きょう}も` → きょうも (소리 · 가나 답 비교용) */
export const rubyReading = (source: string): string =>
  parseRuby(source)
    .map((s) => s.reading ?? s.text)
    .join('');

/** 후리가나가 하나라도 있는지 — `{私|わたし}は` → true, `です` → false */
export const hasRuby = (source: string): boolean => parseRuby(source).some((s) => s.reading !== undefined);

/** 후리가나 표기를 읽는 일본어인지 — 빈 값(공백만 포함) · ja · ja-JP 처럼 ja 로 시작하는 언어 태그. SpeechResult · MatchPairs 의 wordLang 이 쓴다 */
export const isJaLang = (lang?: string): boolean => !lang?.trim() || /^ja(-|$)/i.test(lang.trim());
