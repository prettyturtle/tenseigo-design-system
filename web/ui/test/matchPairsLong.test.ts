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
  // 이슈 #37 — 후리가나가 붙은 한자 묶음은 줄에서 나뉘지 않으므로, 줄 바꾼 상자가 그 묶음보다 좁아지면 도장 자리로 넘친다
  it('후리가나가 붙은 가장 긴 한자 묶음의 글자 수가 --match-group 으로 실린다 — 후리가나가 없으면 0', () => {
    const group = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/\bmatch-word\b[^"]*" style="[^"]*--match-group:(\d+)/g)].map((m) => Number(m[1]));
    expect(group(['{一生懸命|いっしょうけんめい}に{頑張|がんば}ります', '{承|うけたまわ}っております', 'はじめまして', 'consonant'])).toEqual([4, 1, 0, 0]);
    // 묶음 폭에 후리가나 자간(type.ruby.tracking)까지 넣으려고 가장 긴 읽기의 글자 수도 싣는다 — 긴 읽기가 줄 끝에서 도장 자리로 넘치지 않게
    const reading = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/\bmatch-word\b[^"]*" style="[^"]*--match-group-reading:(\d+)/g)].map((m) => Number(m[1]));
    expect(reading(['{一生懸命|いっしょうけんめい}に{頑張|がんば}ります', '{承|うけたまわ}っております', 'はじめまして', 'consonant'])).toEqual([9, 5, 0, 0]);
  });
  // 이슈 #37 — 줄 폭을 한 글자(1em) 단위로 깎는 것은 글자가 모두 1em 네모일 때만. 라틴 낱말을 깎으면 들어가는 낱말이 중간에서 끊긴다
  it('글자가 모두 가나 · 한자 · 전각 부호(1em 네모)인 낱말만 --match-square 1, 라틴 · 숫자 · 반각 부호가 섞이면 0', () => {
    const square = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/\bmatch-word\b[^"]*" style="[^"]*--match-square:(\d)/g)].map((m) => Number(m[1]));
    expect(square(['ありがとうございます', '{承|うけたまわ}っております', 'コーヒー', '「はい」'])).toEqual([1, 1, 1, 1]);
    // 결합 탁점(NFD) · 반탁점 · 이체자 선택자가 붙은 글자, 확장 B 한자도 한 글자 네모
    expect(square(['\u304b\u3099', '\u304b\u309a', '\u845b\u{E0100}', '\u{20B9F}る', '㈱', '㍻'])).toEqual([1, 1, 1, 1, 1, 1]);
    expect(square(['consonant', 'Tシャツ', '100円', 'thank you'])).toEqual([0, 0, 0, 0]);
    // 반각 가나 · 라틴 · 이모지 · 반각 부호
    expect(square(['\uff76', 'a', '\u{1F600}', 'T', 'はい!'])).toEqual([0, 0, 0, 0, 0]);
  });
  // 이슈 #38 — 띄어 쓴 라틴 구는 줄을 바꿔도 상자 왼쪽에 붙지 않고 줄마다 가운데. 네모 글자 낱말은 줄 시작을 맞춘 채(#34 · #37)
  it('네모 글자 낱말만 줄 시작을 맞추고(text-start), 그 밖의 낱말은 칸의 가운데 맞춤을 그대로 이어받는다', () => {
    const start = (list: string[]) =>
      [...renderToStaticMarkup(h(MatchPairs, { pairs: list.map((word, i) => ({ id: String(i), word, meaning: '뜻' })) })).matchAll(/class="([^"]*\bmatch-word\b[^"]*)"/g)].map((m) => m[1]!.split(' ').includes('text-start'));
    expect(start(['ありがとうございます', '{承|うけたまわ}っております', 'This is a pen.', 'consonant', 'はい!'])).toEqual([true, true, false, false, false]);
  });
});
