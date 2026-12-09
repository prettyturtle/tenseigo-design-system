import { describe, expect, it } from 'vitest';
import { classifyRest, hex8, type RestCombo, type RestInput, type RestToken } from '../scripts/lib/swift-rest.ts';

// 밝기 2 × 계절 2 × 밀도 2 의 작은 조합으로 분류 규칙과 던지는 경로를 고정한다(순서는 실제 빌드처럼 밝기 → 계절 → 밀도)
const combos: RestCombo[] = ['light', 'dark'].flatMap((theme) => ['spring', 'autumn'].flatMap((season) => ['app', 'admin'].map((density) => ({ theme, season, density }))));
const tok = (key: string, type: string, extra: Partial<RestToken> = {}): RestToken => ({ path: key.split('.'), type, layer: 'component', ...extra });

function input(tokens: RestToken[], values: Record<string, (c: RestCombo) => unknown>, over: Partial<RestInput> = {}): RestInput {
  return {
    tokens,
    combos,
    densities: ['app', 'admin'],
    valueOf: (c, k) => values[k]?.(c),
    colorKeys: ['primary', 'accent'],
    dedicated: new Set(['color.primary', 'color.accent']),
    coreGroups: { state: 'TenseigoState' },
    ...over,
  };
}
const semantic = (k: string): RestToken => ({ path: k.split('.'), type: 'color', layer: 'semantic' });
const colors = {
  'color.primary': (c: RestCombo) => (c.theme === 'dark' ? '#FFFFFF' : '#111111'),
  'color.accent': (c: RestCombo) => (c.theme === 'dark' ? '#FF8800' : '#CC5500'),
};

describe('classifyRest — Swift 나머지 토큰 분류', () => {
  it('모든 조합에서 같으면 상수, 밀도에만 달리면 밀도 함수, 모드마다 다른 부품 색은 의미 색 별칭', () => {
    const { members, aliases } = classifyRest(
      input(
        [semantic('color.primary'), semantic('color.accent'), tok('button.height.md', 'dimension'), tok('textField.paddingX', 'dimension', { description: '안쪽 여백\n*/ evil() /*\u2028끝' }), tok('button.primary.bg', 'color', { ref: '{color.primary}' }), { path: ['state', 'disabled'], type: 'number', layer: 'semantic' }],
        {
          ...colors,
          'button.height.md': () => '40px',
          'textField.paddingX': (c) => (c.density === 'admin' ? '10px' : '14px'),
          'button.primary.bg': colors['color.primary'],
          'state.disabled': () => 0.38,
        },
      ),
    );
    expect(members).toContainEqual(expect.objectContaining({ owner: 'TenseigoComponent.Button', name: 'heightMd', swiftType: 'CGFloat', constant: '40' }));
    expect(members).toContainEqual(expect.objectContaining({ owner: 'TenseigoComponent.TextField', name: 'paddingX', byDensity: [['app', '14'], ['admin', '10']] }));
    expect(members).toContainEqual(expect.objectContaining({ owner: 'TenseigoState', name: 'disabled', swiftType: 'Double', constant: '0.38' }));
    expect(aliases).toEqual([{ name: 'buttonPrimaryBg', target: 'primary', doc: '' }]);
    // 설명은 한 줄로 접히고 블록 주석을 닫지 못한다
    expect(members.find((m) => m.name === 'paddingX')!.doc).toBe('안쪽 여백 * / evil() / * 끝');
  });

  it('별칭이 가리키는 이름이 의미 색에 없으면 던진다', () => {
    expect(() => classifyRest(input([semantic('color.primary'), semantic('color.accent'), tok('button.primary.bg', 'color', { ref: '{color.nope}' })], { ...colors, 'button.primary.bg': colors['color.primary'] }))).toThrow(/의미 색\(color\.\*\)을 가리키지 않습니다/);
  });

  it('부품 색 별칭끼리 이름이 겹치면 던진다', () => {
    const ref = { ref: '{color.primary}' };
    expect(() =>
      classifyRest(input([semantic('color.primary'), semantic('color.accent'), tok('button.primary.bg', 'color', ref), tok('button.primaryBg', 'color', ref)], { ...colors, 'button.primary.bg': colors['color.primary'], 'button.primaryBg': colors['color.primary'] })),
    ).toThrow(/별칭 이름 buttonPrimaryBg/);
  });

  it('식별자로 쓸 수 없는 이름은 던진다', () => {
    expect(() => classifyRest(input([tok('button.x}', 'dimension')], { 'button.x}': () => '1px' }))).toThrow(/식별자로 쓸 수 없는 이름/);
    expect(() => classifyRest(input([tok('button.in', 'dimension')], { 'button.in': () => '1px' }))).toThrow(/식별자로 쓸 수 없는 이름/);
  });

  it('조합이 비었거나 밀도마다 기준 조합이 없으면 던진다', () => {
    expect(() => classifyRest(input([], {}, { combos: [] }))).toThrow(/조합이 없습니다/);
    const partial = [combos[0]!, { theme: 'dark', season: 'spring', density: 'admin' }];
    expect(() => classifyRest(input([tok('chip.height', 'dimension')], { 'chip.height': (c) => (c.theme === 'dark' ? '30px' : '34px') }, { combos: partial }))).toThrow(/기준 조합 light\/spring\/admin/);
    expect(() => classifyRest(input([], {}, { combos: [...combos, { theme: 'light', season: 'spring', density: 'tv' }] }))).toThrow(/밀도 목록에 없습니다/);
  });

  it('어떤 모드가 부품 색을 덮어 별칭 대상과 달라지면 던진다', () => {
    const vals = { ...colors, 'button.primary.bg': (c: RestCombo) => (c.theme === 'dark' ? '#FF8800' : '#111111') };
    expect(() => classifyRest(input([semantic('color.primary'), semantic('color.accent'), tok('button.primary.bg', 'color', { ref: '{color.primary}' })], vals))).toThrow(/별칭으로 낼 수 없습니다/);
  });

  it('모드마다 다른 부품 색이 의미 색을 가리키지 않으면 던진다', () => {
    expect(() => classifyRest(input([semantic('color.primary'), semantic('color.accent'), tok('toast.bg', 'color')], { ...colors, 'toast.bg': colors['color.accent'] }))).toThrow(/의미 색\(color\.\*\)을 가리키지 않습니다/);
  });

  it('둘 타입이 없는 의미 층 묶음은 던진다', () => {
    expect(() => classifyRest(input([{ path: ['opacity', 'low'], type: 'number', layer: 'semantic' }], { 'opacity.low': () => 0.2 }))).toThrow(/CORE_GROUPS/);
  });

  it('전용 타입이 맡는 묶음의 새 키는 전용 출력부로 보낸다', () => {
    expect(() => classifyRest(input([{ path: ['space', '7'], type: 'dimension', layer: 'semantic' }], { 'space.7': () => '28px' }))).toThrow(/전용 출력부/);
    expect(() => classifyRest(input([{ path: ['motion', 'spring', 'lazy'], type: 'spring', layer: 'semantic' }], {}))).toThrow(/전용 출력부/);
  });

  it('camelCase 로 접어 이름이 겹치면 던진다', () => {
    expect(() => classifyRest(input([tok('button.height.md', 'dimension'), tok('button.heightMd', 'dimension')], { 'button.height.md': () => '40px', 'button.heightMd': () => '41px' }))).toThrow(/이름이 두 토큰에서 겹칩니다/);
  });

  it('부품 색 별칭이 의미 색 이름과 겹치면 던진다', () => {
    // 묶음 이름이 없는 부품 색 「accent」 는 별칭 이름이 의미 색 accent 와 같다
    expect(() => classifyRest(input([semantic('color.primary'), semantic('color.accent'), tok('accent', 'color', { ref: '{color.primary}' })], { ...colors, accent: colors['color.primary'] }))).toThrow(/별칭 이름/);
  });

  it('밝기 · 계절에 따라 달라지는 색 아닌 토큰은 던진다', () => {
    expect(() => classifyRest(input([tok('chip.height', 'dimension')], { 'chip.height': (c) => (c.theme === 'dark' ? '30px' : '34px') }))).toThrow(/밝기 · 계절/);
    expect(() => classifyRest(input([tok('chip.height', 'dimension')], { 'chip.height': (c) => (c.season === 'autumn' ? '30px' : '34px') }))).toThrow(/밝기 · 계절/);
  });

  it('낼 수 없는 종류 · 허용하지 않는 단위는 던진다', () => {
    expect(() => classifyRest(input([tok('card.shadow', 'shadow')], { 'card.shadow': () => ({}) }))).toThrow(/낼 방법이 없습니다/);
    expect(() => classifyRest(input([tok('card.gap', 'dimension')], { 'card.gap': () => '1.5rem' }))).toThrow(/숫자\(px\)/);
  });

  it('hex8 은 채널 · 알파 범위 밖을 막고 소수 채널은 반올림한다', () => {
    expect(hex8('rgb(10.6, 0, 0)').rgb).toBe('0B0000');
    expect(() => hex8('rgb(300, 0, 0)')).toThrow(/범위 밖/);
    expect(() => hex8('rgba(0, 0, 0, 1.5)')).toThrow(/범위 밖/);
  });
});
