/**
 * public/ 의 예제 자산(audio · characters · video) 주소. 사이트가 하위 경로(GitHub Pages 의 /tenseigo-design-system/)에 올라가도 깨지지 않게 앞에 base 를 붙인다.
 * 화면에 보여 주는 예제 코드(템플릿 문자열) 안의 경로는 그대로 '/characters/…' 로 둔다 — 쓰는 앱에서의 모양이라서.
 */
export const asset = (path: `/${string}`): string => `${import.meta.env.BASE_URL}${path.slice(1)}`;
