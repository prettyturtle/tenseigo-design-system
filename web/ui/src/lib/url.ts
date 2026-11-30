// 링크 주소 — 사람이 넣은 주소를 링크로 열 때의 규칙 (RichTextEditor · Card · Link)

/** 링크로 열어도 되는 주소만 — http · https · mailto. 나머지(javascript: · data: · 상대 주소)는 null 이라 글자로 남긴다 */
export function safeHref(url: string): string | null {
  const u = url.trim();
  return /^(https?:\/\/[^\s]+|mailto:[^\s]+)$/i.test(u) ? u : null;
}

// 지금 창 안에서 여는 target — 그 밖(_blank · 이름 붙인 창)은 다른 창이다. 브라우저는 대소문자를 가리지 않는다
const SAME_WINDOW = new Set(['', '_self', '_parent', '_top']);

/** 이 target 이 다른 창(_blank · 이름 붙인 창)을 여는가 — 「새 창」 을 읽어 줄지, rel 을 더할지 */
export const opensNewWindow = (target: string | undefined) => !SAME_WINDOW.has((target ?? '').toLowerCase());

/** 다른 창으로 여는 링크의 rel — 준 rel 에 noopener · noreferrer 를 더한다 (연 쪽 창을 새 창이 건드리지 못하게). 같은 창이면 준 그대로 */
export function linkRel(rel: string | undefined, target: string | undefined): string | undefined {
  if (!opensNewWindow(target)) return rel;
  return [...new Set([...(rel?.split(/\s+/).filter(Boolean) ?? []), 'noopener', 'noreferrer'])].join(' ');
}
