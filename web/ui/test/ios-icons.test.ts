import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { elementPath, generateIosIcons, normalize, OUTPUTS, PATH_GRAMMAR } from '../scripts/ios-icons.ts';

// SwiftUI 아이콘 자료는 웹이 쓰는 lucide-react 판에서 만든다 — lucide 를 올리고 스크립트를 안 돌리면 두 플랫폼 아이콘이 갈라진다
const repo = new URL('../../../', import.meta.url);

describe('SwiftUI 아이콘 자료(ios-icons)', () => {
  it('커밋된 파일이 지금 lucide-react 로 다시 만든 결과와 같다 — 다르면 pnpm --filter @tenseigo/ui ios-icons', async () => {
    const out = await generateIosIcons();
    expect(Object.keys(out).sort()).toEqual(Object.values(OUTPUTS).sort());
    for (const [path, text] of Object.entries(out)) expect(readFileSync(new URL(path, repo), 'utf8') === text, path).toBe(true);
  }, 60_000);

  // Swift 해석기(TIconGlyph.parse)가 읽는 문법 — CI 는 Swift 테스트를 돌리지 않으므로 여기서 지킨다. 어긋나면 앱에서 아이콘이 비어 보인다.
  // 커밋된 JSON 을 본다 — 생성 결과와 같다는 것은 위 테스트가 보장한다
  it('lucide.json 의 모든 경로가 Swift 해석기 문법(명령마다 정해진 수의 숫자)이다', () => {
    const grammar = PATH_GRAMMAR;
    const { icons } = JSON.parse(readFileSync(new URL(OUTPUTS.json, repo), 'utf8')) as { icons: Record<string, [string, string]> };
    const bad = Object.entries(icons).filter(([, [stroke, fill]]) => !stroke || !grammar.test(stroke) || !grammar.test(fill)).map(([k]) => k);
    expect(Object.keys(icons).length).toBeGreaterThan(1500);
    expect(bad).toEqual([]);
  });

  it('SVG 요소를 경로로 — 원 · 타원 · 사각형(모서리 반지름 규칙) · 선 · 다각형', () => {
    const p = (tag: string, a: Record<string, string>) => normalize(elementPath([tag, a], 'test'));
    expect(p('line', { x1: '1', y1: '2', x2: '3', y2: '4' })).toBe('M1 2L3 4');
    expect(p('polygon', { points: '0,0 4,0 4,4' })).toBe('M0 0L4 0L4 4Z');
    expect(p('polyline', { points: '0 0 4 0' })).toBe('M0 0L4 0');
    expect(p('rect', { x: '2', y: '4', width: '4', height: '6' })).toBe('M2 4L6 4L6 10L2 10Z');
    // 원은 지름 끝에서 시작해 곡선으로 한 바퀴
    expect(p('circle', { cx: '12', cy: '12', r: '10' })).toMatch(/^M2 12(C[\d. -]+)+Z$/);
    // rx 만 있으면 ry 는 자르기 전 rx(3) — 폭 4 라 rx 는 2, 높이 16 이라 ry 는 3 그대로
    const rounded = p('rect', { x: '2', y: '4', width: '4', height: '16', rx: '3' });
    expect(rounded.startsWith('M4 4L4 4C')).toBe(true);
    expect(rounded).toContain('L6 17');
    expect(() => p('rect', { x: '0', y: '0', width: '0', height: '4' })).toThrow(/0 이하/);
    expect(() => p('circle', { cx: '1', cy: '1' })).toThrow(/숫자가 아닙니다/);
    expect(() => p('path', { d: 'M0 0L1 1', transform: 'rotate(45)' })).toThrow(/모르는 속성/);
    expect(() => p('text', {})).toThrow(/모르는 SVG 요소/);
    expect(() => normalize('M1 1L2 2 X 9 9')).toThrow(/읽지 못했습니다/);
    expect(() => normalize('M1e400 0L1 1')).toThrow(/유한하지 않은/);
    expect(() => normalize('M0 0L1.7e308 0')).toThrow(/너무 큽니다/);
    expect(() => p('rect', { x: '0', y: '0', width: '4', height: '4', rx: '-2' })).toThrow(/음수/);
    expect(() => p('line', { x1: '0x10', y1: '0', x2: '1', y2: '1' })).toThrow(/숫자가 아닙니다/);
    expect(PATH_GRAMMAR.test('M1 2L3 4Z') && !PATH_GRAMMAR.test('M1e+21 0') && !PATH_GRAMMAR.test('MInfinity 0')).toBe(true);
  });

  it('경로는 절대 좌표 M · L · C · Q · Z 만 남긴다(호 · 짧은 곡선 · H · V 를 바꾼다)', () => {
    expect(normalize('M2 2h4v4H2z')).toBe('M2 2L6 2L6 6L2 6Z');
    expect(normalize('m1 1l1 1')).toBe('M1 1L2 2');
    expect(normalize('M0 0s1 1 2 0')).toMatch(/^M0 0C[\d. -]+$/);
    expect(normalize('M0 12a12 12 0 0 1 24 0')).toMatch(/^M0 12(C[\d. -]+)+$/);
  });
});
