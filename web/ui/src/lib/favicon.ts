import { readFileSync } from 'node:fs';

/**
 * 저장소 공용 파비콘 — 원본은 web/ui/brand/favicon.svg 한 장이다(DESIGN.md 3장 "파비콘").
 * 빌드 설정(vite.config 등 Node)에서만 쓴다. 화면 코드에서 가져오지 않는다.
 */
export const FAVICON_FILE = new URL('../../brand/favicon.svg', import.meta.url);

export const faviconSvg = readFileSync(FAVICON_FILE, 'utf8').trim();

/** <link rel="icon"> 에 바로 넣는 주소 — 파일 경로를 맞출 필요 없이 개발 서버·빌드 모두 같은 그림 */
export const faviconHref = `data:image/svg+xml,${encodeURIComponent(faviconSvg)}`;

/** Vite 플러그인 — index.html <head> 에 공용 파비콘을 넣는다. index.html 에는 따로 적지 않는다 */
export function tenseigoFavicon() {
  return {
    name: 'tenseigo-favicon',
    transformIndexHtml: () => [{ tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: faviconHref }, injectTo: 'head' as const }],
  };
}
