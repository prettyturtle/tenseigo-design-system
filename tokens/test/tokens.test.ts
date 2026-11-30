import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { allCombos, buildBlocks, comboKey, simulate, verifyCascade, type Combo, type Entries } from '../scripts/lib/cascade.ts';
import { contrastRatio } from '../scripts/lib/contrast.ts';
import { deriveSpring, springPosition } from '../scripts/lib/spring.ts';

describe('spring — SwiftUI 정본에서 Compose·Motion·CSS 값', () => {
  it('DESIGN.md 4장 변환표와 같은 값을 낸다', () => {
    expect(deriveSpring({ response: 0.3, dampingFraction: 0.85 })).toMatchObject({ stiffness: 439, damping: 35.6 });
    expect(deriveSpring({ response: 0.5, dampingFraction: 1 })).toMatchObject({ stiffness: 158, damping: 25.1 });
    expect(deriveSpring({ response: 0.45, dampingFraction: 0.6 })).toMatchObject({ stiffness: 195, damping: 16.8 });
  });
  it('linear() 곡선은 0 에서 시작해 1 로 끝나고, 감쇠가 작으면 넘쳤다 돌아온다', () => {
    const bouncy = deriveSpring({ response: 0.45, dampingFraction: 0.6 }).css;
    const pts = bouncy.easing.slice(7, -1).split(', ').map(Number);
    expect(pts[0]).toBe(0);
    expect(pts.at(-1)).toBe(1);
    expect(Math.max(...pts)).toBeGreaterThan(1.05);
    const gentle = deriveSpring({ response: 0.5, dampingFraction: 1 }).css.easing.slice(7, -1).split(', ').map(Number);
    expect(Math.max(...gentle)).toBeLessThanOrEqual(1);
  });
  it('위치 함수는 충분히 지나면 1 에 머문다', () => {
    expect(springPosition({ response: 0.3, dampingFraction: 0.85 })(2)).toBeCloseTo(1, 4);
  });
});

describe('contrast — WCAG 대비', () => {
  it('흑백은 21:1', () => expect(contrastRatio('#000000', '#FFFFFF')).toBeCloseTo(21, 5));
  it('반투명 글자는 바탕에 합성해서 잰다', () => {
    expect(contrastRatio('rgba(0, 0, 0, 0)', '#FFFFFF')).toBeCloseTo(1, 5);
  });
  it('시안 C 의 감사 값: 봄 accentStrong 은 흰 면 위 4.5 이상', () => {
    expect(contrastRatio('#B3365F', '#FFFFFF')).toBeGreaterThanOrEqual(4.5);
  });
});

describe('cascade — 모드 블록이 모든 조합에서 맞는 값을 내는가', () => {
  const fake = (c: Combo): Entries =>
    new Map([
      ['--a', { emit: c.theme === 'dark' ? '#000' : '#fff', resolved: c.theme === 'dark' ? '#000' : '#fff' }],
      ['--b', { emit: c.density === 'admin' ? 'blue' : c.season, resolved: c.density === 'admin' ? 'blue' : c.season }],
      ['--c', { emit: 'var(--b)', resolved: c.density === 'admin' ? 'blue' : c.season }],
    ]);
  it('정상 블록은 24 조합 모두 일치', () => {
    const blocks = buildBlocks(fake);
    expect(verifyCascade(blocks, fake)).toEqual([]);
    expect(simulate(blocks, { theme: 'dark', season: 'summer', density: 'admin' }).get('--c')).toBe('blue');
  });
  it('블록 하나가 빠지면 어긋난 조합을 알려 준다', () => {
    const blocks = buildBlocks(fake).filter((b) => !b.selector.includes('admin'));
    const errors = verifyCascade(blocks, fake);
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]).toContain('admin');
  });
  it('조합은 2 × 4 × 3 = 24 개', () => {
    expect(new Set(allCombos().map(comboKey)).size).toBe(24);
  });
});

describe('dist — 빌드 결과', () => {
  const read = (f: string) => readFile(new URL(`../dist/${f}`, import.meta.url), 'utf8');
  it('CSS 변수, @theme, Swift, Kotlin 이 모두 나온다', async () => {
    const [css, theme, swift, kt] = await Promise.all([read('tokens.css'), read('theme.css'), read('Tokens.swift'), read('Tokens.kt')]);
    expect(css).toContain('--color-text-muted:');
    expect(css).toContain(':root[data-theme="dark"][data-season="winter"]');
    expect(theme).toContain('@theme static');
    expect(theme).toContain('--text-ja-line: var(--type-ja-line-size)');
    expect(swift).toContain('.spring(response: 0.45, dampingFraction: 0.6)');
    expect(kt).toContain('TenseigoSpring(0.85f, 439f)');
  });
  it('모든 조합의 대비 검사 결과가 통과로 기록돼 있다', async () => {
    const data = JSON.parse(await read('tokens.json')) as { contrast: { pass: boolean }[] };
    expect(data.contrast.length).toBeGreaterThan(24 * 30);
    expect(data.contrast.every((r) => r.pass)).toBe(true);
  });
});
