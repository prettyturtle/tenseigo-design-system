// 한국어 · 일본어 줄바꿈 — 공통 CSS 의 규칙과 Prose 가 그 규칙을 따르는지
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Prose } from '../src/data-display/Prose.tsx';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const base = /@layer base\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';

describe('줄바꿈 규칙 (styles.css)', () => {
  it('base 층에 둔다 — 유틸리티(break-all · whitespace-nowrap …)가 이긴다', () => expect(base).not.toBe(''));
  it('한국어: lang 을 단 요소에 keep-all + 칸보다 긴 낱말만 끊기(break-word)', () => {
    expect(base).toMatch(/\[lang\|="ko"\][^{]*\{[^}]*word-break:\s*keep-all;[^}]*overflow-wrap:\s*break-word;/);
  });
  it('전역에 overflow-wrap: anywhere 를 두지 않는다 — 표 칸의 최소 폭이 무너져 글자 하나씩 줄이 바뀐다(320 에서 578곳)', () => expect(base).not.toMatch(/anywhere/));
  it('일본어(lang=ja 와 .jp): 글자 사이 줄바꿈은 그대로(normal), 금칙은 strict', () => {
    expect(base).toMatch(/\[lang\|="ja"\],\s*\.jp\s*\{[^}]*word-break:\s*normal;[^}]*line-break:\s*strict;/);
  });
  it('모든 요소(:lang())가 아니라 lang 을 단 요소에만 — 부모 유틸리티가 자식에게 물려지게', () => expect(base).not.toMatch(/:lang\(/));
});

describe('Prose 는 공통 규칙에 기댄다', () => {
  const html = renderToStaticMarkup(h(Prose, null, h('p', null, '글')));
  it('word-break · line-break 를 따로 정하지 않는다 — lang 규칙을 물려받아야 안의 lang="ja" 가 strict 로 바뀐다', () => {
    expect(html).not.toMatch(/break-(keep|all|normal)|line-break/);
  });
  it('기존 그림은 그대로 (긴 주소용 break-word 포함)', () => {
    expect(html).toContain('class="min-w-0 text-pretty wrap-break-word max-w-prose text-text ');
  });
});
