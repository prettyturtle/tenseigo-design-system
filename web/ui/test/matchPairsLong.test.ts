// MatchPairs 긴 낱말(이슈 #34) — 글자 수 · 후리가나 여유는 렌더할 때 정해 서버 그림에 실린다.
// 크기 · 줄 바꿈 셈(styles.css match-word)은 브라우저에서만 풀리므로 스모크(「긴 낱말」 예제, 세 밀도 × 열 폭, Chromium · WebKit)가 본다
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MatchPairs } from '../src/learning/MatchPairs.tsx';

const semantic = JSON.parse(readFileSync(new URL('../../../tokens/tokens/semantic.json', import.meta.url), 'utf8'));
const rubyScale = Number(semantic.type.ruby.scale.$value);

const words = ['はじめまして', '{一緒|いっしょ}に{行|い}きましょう', '{猫|ねこ}', '{承|うけたまわ}っております'];
const styles = () =>
  [...renderToStaticMarkup(h(MatchPairs, { pairs: words.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/class="[^"]*\bmatch-word\b[^"]*" style="([^"]*)"/g)].map((m) =>
    Object.fromEntries(m[1]!.split(';').map((d) => [d.slice(0, d.indexOf(':')), d.slice(d.indexOf(':') + 1)])),
  );
// CSS 식을 토큰 값으로 풀어 수로 — max(0, …) 와 사칙연산만 나온다
const evalRuby = (expr: string) => Function(`return ${expr.replaceAll('var(--type-ruby-scale)', String(rubyScale)).replaceAll('max(', 'Math.max(')}`)() as number;

describe('MatchPairs 긴 낱말', () => {
  it('낱말 상자에 후리가나를 뺀 글자 수가 서버 그림부터 실린다', () => {
    expect(styles().map((s) => Number(s['--match-chars']))).toEqual([6, 9, 1, 7]);
  });
  it('후리가나 여유 = 한자보다 넓은 읽기가 한쪽에 나가는 폭(글자 수 단위) — 읽기가 한자 폭 이하면 0', () => {
    // 承(1) 위 うけたまわ(5 × 0.5) → (2.5 - 1) / 2 = 0.75 · 一緒(2) 위 いっしょ(4 × 0.5) → 0 · 猫 위 ねこ → 0
    expect(styles().map((s) => evalRuby(s['--match-ruby']!))).toEqual([0, 0, 0, 0.75]);
  });
});
