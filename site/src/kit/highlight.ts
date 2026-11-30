import type { CodeLines, Highlighter } from '@tenseigo/ui/lib/highlight';
import type { HighlighterCore } from 'shiki/core';

// 문서 사이트에서 실제로 쓰는 언어만 — 나머지 문법은 번들에 넣지 않는다
const LANGS = {
  tsx: 'tsx',
  ts: 'typescript',
  css: 'css',
  swift: 'swift',
  kotlin: 'kotlin',
  kt: 'kotlin',
  json: 'json',
  sh: 'bash',
  bash: 'bash',
  html: 'html',
  svg: 'xml',
  xml: 'xml',
} as const;

export type CodeLang = keyof typeof LANGS;

let highlighter: Promise<HighlighterCore> | undefined;

function load(): Promise<HighlighterCore> {
  highlighter ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }, { bundledLanguages }, { bundledThemes }] =
      await Promise.all([
        import('shiki/core'),
        import('shiki/engine/javascript'),
        import('shiki/langs'),
        import('shiki/themes'),
      ]);
    const ids = [...new Set(Object.values(LANGS))];
    return createHighlighterCore({
      engine: createJavaScriptRegexEngine(),
      themes: [bundledThemes['github-light'](), bundledThemes['github-dark-default']()],
      langs: ids.map((id) => bundledLanguages[id]()),
    });
  })();
  return highlighter;
}

/** 줄마다 토큰 배열. 각 토큰의 htmlStyle 에 --shiki-light / --shiki-dark 색이 들어 있어 CSS 가 테마에 맞춰 고른다. 공유 CodeBlock 의 highlight 로 넘긴다 */
export const highlight: Highlighter = async (code, lang): Promise<CodeLines | null> => {
  const id = LANGS[lang as CodeLang];
  if (!id) return null;
  const h = await load();
  return h.codeToTokens(code, {
    lang: id,
    themes: { light: 'github-light', dark: 'github-dark-default' },
    defaultColor: false,
  }).tokens;
};
