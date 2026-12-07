// MatchPairs 긴 낱말(이슈 #34) — 글자 수는 렌더할 때 정해 서버 그림에 실리고, 글 자리 셈은 칸의 실제 여백 · 간격과 같다
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MatchPairs } from '../src/learning/MatchPairs.tsx';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const shell = readFileSync(new URL('../src/learning/ChoiceCard.tsx', import.meta.url), 'utf8');

describe('MatchPairs 긴 낱말', () => {
  it('낱말 상자에 후리가나를 뺀 글자 수가 서버 그림부터 실린다', () => {
    const out = renderToStaticMarkup(
      h(MatchPairs, {
        pairs: [
          { id: 'a', word: 'はじめまして', meaning: '처음 뵙겠습니다' },
          { id: 'b', word: '{一緒|いっしょ}に{行|い}きましょう', meaning: '같이 가요' },
          { id: 'c', word: '{猫|ねこ}', meaning: '고양이' },
        ],
      }),
    );
    const counts = [...out.matchAll(/class="[^"]*\bmatch-word\b[^"]*" style="--match-chars:(\d+)"/g)].map((m) => Number(m[1]));
    expect(counts).toEqual([6, 9, 1]);
  });
  it('글 자리 셈 = (뿌리 폭 - 두 줄 사이 space.3) ÷ 2 - 도장 자리 choice.keySize - 왼쪽 space.1 — 부품의 실제 간격 · 여백과 같다', () => {
    const rule = /@utility match-word \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
    expect(rule).toContain('--match-room: calc((100cqi - var(--spacing) * 3) / 2 - var(--choice-key-size) - var(--spacing));');
    const root = renderToStaticMarkup(h(MatchPairs, { pairs: [{ id: 'a', word: 'ねこ', meaning: '고양이' }] }));
    expect(root).toMatch(/^<div role="group"[^>]*class="[^"]*\bgrid-cols-2 gap-3\b/);
    expect(shell).toMatch(/tile: \{[\s\S]*?face: '[^']*\bpr-\(--choice-key-size\) pl-1\b/);
  });
  it('긴 낱말만 body 로 줄이고, 그래도 넘치면 줄을 같은 시작에 맞춘 덩이로 둔다', () => {
    const rule = /@utility match-word \{([\s\S]*?)\n\}/.exec(css)?.[1] ?? '';
    expect(rule).toMatch(/font-size: calc\(var\(--type-body-size\) \+ clamp\(0px, var\(--match-fit\) \* 1000/);
    expect(rule).toMatch(/line-height: calc\(var\(--type-body-line-height\) \+ clamp\(0px, var\(--match-fit\) \* 1000/);
    expect(rule).toContain('text-align: start;');
    expect(rule).toContain('max-width: max(round(down, 100%, 1em),');
  });
});
