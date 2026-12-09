import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { allCombos, buildBlocks, comboKey, simulate, verifyCascade, type Combo, type Entries } from '../scripts/lib/cascade.ts';
import { contrastRatio } from '../scripts/lib/contrast.ts';
import { checkTokenValue, docLine, nativeIdent, nativeTypeName, plainString, radiusSteps, spaceSteps, strictInt, strictNumber } from '../scripts/lib/native.ts';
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

describe('native — Swift · Kotlin 소스에 박기 전 값 확인', () => {
  it('숫자 · 숫자+단위만 받는다', () => {
    expect(strictNumber('32px', 'x')).toBe(32);
    expect(strictNumber('-0.02em', 'x')).toBe(-0.02);
    expect(strictNumber(0.38, 'x')).toBe(0.38);
    for (const bad of ['1) }; public func x() {', '1e999', 'calc(1px)', '', NaN, Infinity, null, `${'9'.repeat(400)}px`]) expect(() => strictNumber(bad, 'x')).toThrow();
    expect(() => checkTokenValue('dimension', `${'9'.repeat(400)}px`, 'x')).toThrow();
    expect(() => checkTokenValue('duration', `${'9'.repeat(400)}ms`, 'x')).toThrow();
  });
  it('식별자는 영문자로 시작하는 영숫자만, 예약어는 막는다', () => {
    expect(nativeIdent('season.spring')).toBe('seasonSpring');
    for (const bad of ['a b', 'a;b', '1abc', 'a.$x', 'Ünicode', 'default', 'switch', 'in', 'val']) expect(() => nativeIdent(bad)).toThrow();
    expect(nativeTypeName('switch')).toBe('Switch');
    for (const bad of ['type', 'self', 'a-b']) expect(() => nativeTypeName(bad)).toThrow();
  });
  it('허용한 단위만 받는다', () => {
    expect(strictNumber('2px', 'x', ['px'])).toBe(2);
    expect(() => strictNumber('0.02em', 'x', ['px'])).toThrow();
    expect(() => strictNumber('150ms', 'x', ['px'])).toThrow();
    expect(strictNumber('150ms', 'x', ['ms'])).toBe(150);
  });
  it('문자열은 짧은 ASCII 이름만', () => {
    expect(plainString('SF Mono', 'x')).toBe('"SF Mono"');
    for (const bad of ['a"b', 'a\\b', 'a\nb', '\u200b', 'x'.repeat(81)]) expect(() => plainString(bad, 'x')).toThrow();
  });
});

describe('checkTokenValue — 읽는 자리에서 종류별 모양 확인', () => {
  it('지금 쓰는 모양은 통과한다', () => {
    const ok: [string, unknown][] = [
      ['color', '#1E2433'], ['color', 'rgba(0, 0, 0, 0.85)'], ['dimension', '32px'], ['dimension', '-0.01em'], ['dimension', 0],
      ['number', 0.38], ['fontWeight', 600], ['duration', '150ms'], ['cubicBezier', [0.2, 0, 0, 1]],
      ['spring', { response: 0.3, dampingFraction: 0.85 }], ['shadow', { color: 'rgba(0, 0, 0, 0.1)', offsetX: '0px', offsetY: '2px', blur: '8px', spread: '0px' }],
      ['fontFamily', ['Pretendard Variable', '-apple-system']], ['haptic', { ios: 'UISelectionFeedbackGenerator', android: 'HapticFeedbackConstants.CONFIRM', web: [12] }],
    ];
    for (const [type, v] of ok) expect(() => checkTokenValue(type, v, 'x')).not.toThrow();
  });
  it('소스에 코드를 끼워 넣을 수 있는 값은 막는다', () => {
    const bad: [string | undefined, unknown][] = [
      ['spring', { response: 0.3, dampingFraction: '0.85 + Double(String(describing: print("x")).count * 0)' }],
      ['spring', { response: 0.3, dampingFraction: 0.85, extra: 1 }], ['spring', { response: 0, dampingFraction: 1 }],
      ['number', '1) }; x() {'], ['cubicBezier', [0.2, 0, 0, '1)']], ['dimension', '1px; x'], ['duration', '1s'],
      ['color', 'red'], ['color', 'rgba(0,0,0,.)'], ['color', 'rgb(1.2.3,0,0)'], ['color', 'rgb(50%,0%,0%)'], ['duration', -10], ['fontWeight', 450.5], ['fontFamily', ['a"b']], ['haptic', { ios: 'A()', android: 'B', web: null }],
      ['shadow', { color: '#000000', offsetY: '2px', x: 1 }], [undefined, 1], ['typography', {}],
    ];
    for (const [type, v] of bad) expect(() => checkTokenValue(type, v, 'x'), `${type} ${JSON.stringify(v)}`).toThrow();
  });
  it('문서 주석 설명은 제어 · 방향 문자를 지운 한 줄', () => {
    expect(docLine('a\nb\u202Ec\u0085d')).toBe('a b c d');
    // 한 줄 주석(//)에 실리므로 줄을 끝내는 글자는 모두 지운다 — 남으면 그 뒤가 코드가 된다
    expect(docLine('a\rb\u2028c\u2029d\u000Be\u000Cf')).toBe('a b c d e f');
    expect(docLine('x'.repeat(300))).toHaveLength(200);
    // 블록 주석에 실려도 닫히거나 새로 열리지 않는다
    expect(docLine('a */ b /* c /*/ d')).not.toMatch(/\*\/|\/\*/);
    // 띄운 뒤에 자른다 — 잘린 끝에도 짝이 남지 않고 200자를 넘지 않는다
    const long = docLine('*/'.repeat(150));
    expect(long.length).toBeLessThanOrEqual(200);
    expect(long).not.toMatch(/\*\/|\/\*|\s$/);
    expect(docLine(`${'x'.repeat(199)}\u{1F600}y`)).toBe(`${'x'.repeat(199)}\u{1F600}`);
  });

  it('간격 단계는 숫자만 작은 순으로, 모서리 단계는 식별자만', () => {
    expect(spaceSteps(['10', '2', '1'])).toEqual(['1', '2', '10']);
    expect(() => spaceSteps(['4', 'half'])).toThrow(/숫자여야/);
    expect(radiusSteps(['sm', 'full'])).toEqual(['sm', 'full']);
    expect(() => radiusSteps(['2xl'])).toThrow(/식별자/);
    expect(() => radiusSteps(['default'])).toThrow(/식별자/);
  });

  it('Kotlin Int 자리는 0 이상 Int 범위의 정수만', () => {
    expect(strictInt(150, 'd')).toBe(150);
    for (const bad of [150.5, -1, 1e21, 3000000000]) expect(() => strictInt(bad, 'd')).toThrow(/정수여야/);
    expect(() => strictInt('150ms', 'd')).toThrow(/단위 없는 숫자/);
  });
});
