// 보이는 글자 하나씩 나누기 — 언어를 꼭 정한다. 기기 언어에 기대면 서버와 브라우저의 나눔이 달라질 수 있다
const segmenters = new Map<string, Intl.Segmenter>();

/** か + ゛ 처럼 합친 글자 · 피부색 이모지를 쪼개지 않는다. Intl.Segmenter 가 없으면 코드 포인트 단위 */
export function graphemes(text: string, locale: string): string[] {
  if (typeof Intl === 'undefined' || !('Segmenter' in Intl)) return Array.from(text);
  let seg = segmenters.get(locale);
  if (!seg) {
    seg = new Intl.Segmenter(locale, { granularity: 'grapheme' });
    segmenters.set(locale, seg);
  }
  return Array.from(seg.segment(text), (g) => g.segment);
}
