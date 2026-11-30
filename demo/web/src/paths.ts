/** 사이트의 주소 — 라우터와 빌드(주소마다 index.html 복사)가 같이 쓴다 */
export const ROUTES = ['', 'features', 'pricing', 'about', 'contact'] as const;
export type Route = (typeof ROUTES)[number];

/** base(하위 경로) 를 붙인 실제 주소 — <a href> · SiteHeader · Footer 에 넘긴다 */
export const href = (route: Route) => `${import.meta.env.BASE_URL}${route}`;
