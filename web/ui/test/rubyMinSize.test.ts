// 후리가나 바닥 크기 — 본문의 0.5배가 type.ruby.minSize 보다 작아지면 바닥 크기로 그린다(작은 본문 위 후리가나가 읽히지 않던 결함)
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const semantic = JSON.parse(readFileSync(new URL('../../../tokens/tokens/semantic.json', import.meta.url), 'utf8'));
const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const tokensCss = readFileSync(new URL('../../../tokens/dist/tokens.css', import.meta.url), 'utf8');

describe('후리가나 바닥 크기', () => {
  it('type.ruby.minSize 는 10px 치수 토큰이고 설명이 있다 — CSS 는 다른 글자 크기처럼 rem(브라우저 글자 크기 설정을 따름)', () => {
    const t = semantic.type.ruby.minSize;
    expect(t?.$type).toBe('dimension');
    expect(t?.$value).toBe('10px');
    expect(t?.$description).toBeTruthy();
    expect(tokensCss).toContain('--type-ruby-min-size: 0.625rem;');
  });
  it('furi-r 글자 크기 = max(바닥, 본문 × 배율) — MatchPairs 낱말 칸만 --furi-size 로 바꾼다', () => {
    const rule = /@utility furi-r \{[^}]*\}/.exec(styles)![0];
    // 토큰 판이 어긋나 최소 크기 변수가 없으면 예전 크기(0.5배)
    expect(rule).toContain('font-size: var(--furi-size, max(var(--type-ruby-min-size, 0px), var(--type-ruby-scale) * 1em));');
    expect(styles.match(/--furi-size:/g)).toHaveLength(1);
    expect(/@utility match-word \{[^}]*--furi-size: var\(--match-ruby-size\);/.test(styles)).toBe(true);
    // 낱말 칸의 중간 값은 길이로 등록해 px 하나로 계산된다(펼친 식이 엔진의 변수 길이 한도를 넘지 않게) — --furi-size 는 등록하지 않아 계산된 px 를 후리가나까지 물려준다
    for (const name of ['--match-ruby-size', '--match-ruby', '--match-room', '--match-r-line', '--match-r-wrap']) expect(styles).toMatch(new RegExp(`@property ${name} \\{ syntax: '<length>'; inherits: false;`));
    expect(styles).not.toContain('@property --furi-size');
  });
});
