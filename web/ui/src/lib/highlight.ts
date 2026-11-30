// 코드 문법 색 — 부품(CodeBlock)은 색칠 엔진을 싣지 않고, 부르는 쪽이 엔진(문서 사이트는 shiki)을 넘긴다.
// 공유 부품에 새 의존성을 들이지 않으려고 엔진은 밖에 두고 줄·토큰 모양만 여기서 정한다

/** 한 조각. htmlStyle 에 --shiki-light · --shiki-dark 색 변수가 들어 있으면 `.code-hl` CSS 가 테마에 맞춰 고른다 */
export interface CodeToken {
  content: string;
  htmlStyle?: Record<string, string>;
}

/** 줄마다 조각 배열 */
export type CodeLines = CodeToken[][];

/** 코드와 언어를 받아 줄마다 조각을 돌려준다. 모르는 언어면 null — 색 없이 그린다 */
export type Highlighter = (code: string, lang: string) => Promise<CodeLines | null>;

/** 색이 없을 때의 줄 — 줄 번호를 붙일 때도 같은 줄 나눔을 쓴다 */
export function plainLines(code: string): CodeLines {
  return code.split('\n').map((line) => (line ? [{ content: line }] : []));
}

/** 줄 수 — 탭 여러 개의 높이를 가장 긴 탭에 맞출 때 */
export const lineCount = (code: string): number => code.split('\n').length;
