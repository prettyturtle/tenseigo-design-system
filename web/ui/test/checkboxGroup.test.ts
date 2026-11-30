// CheckboxGroup — 질문 하나에 체크 상자 여러 개. 값은 고른 것들의 목록 (보기 순서대로)
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CheckboxGroup, checkboxGroupLimit, toggleValue } from '../src/inputs/CheckboxGroup.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (el: ReactElement) => renderToStaticMarkup(el);
const options = [
  { value: 'listen', label: '듣기' },
  { value: 'speak', label: '말하기' },
  { value: 'read', label: '읽기' },
];
const order = options.map((o) => o.value);

describe('toggleValue', () => {
  it('켜면 보기 순서 자리에 넣는다', () => expect(toggleValue(['read'], 'listen', true, order)).toEqual(['listen', 'read']));
  it('끄면 뺀다', () => expect(toggleValue(['listen', 'read'], 'listen', false, order)).toEqual(['read']));
  it('겹치지 않는다', () => expect(toggleValue(['listen'], 'listen', true, order)).toEqual(['listen']));
});

describe('checkboxGroupLimit', () => {
  it('모자람 · 꽉 참 · 넘침 · 괜찮음', () => {
    expect(checkboxGroupLimit(1, 2, undefined)).toBe('under');
    expect(checkboxGroupLimit(2, 2, 3)).toBeNull();
    expect(checkboxGroupLimit(3, undefined, 3)).toBe('full');
    expect(checkboxGroupLimit(4, undefined, 3)).toBe('over');
    expect(checkboxGroupLimit(0, undefined, undefined)).toBeNull();
  });
});

describe('CheckboxGroup 그림', () => {
  it('fieldset + legend, 처음 값이 켜져 있다', () => {
    const out = html(h(CheckboxGroup, { label: '연습할 것', options, defaultValue: ['speak'] }));
    expect(out).toMatch(/<fieldset[^>]*><legend[^>]*>연습할 것/);
    expect(out.match(/checked=""/g)?.length).toBe(1);
    expect(out).toMatch(/<input[^>]*checked=""[^>]*value="speak"/);
  });
  it('max 에 닿으면 안 고른 것은 비활성 + 안내', () => {
    const out = html(h(CheckboxGroup, { label: '연습할 것', options, value: ['listen', 'speak'], max: 2 }));
    expect(out).toMatch(/<input[^>]*disabled=""[^>]*value="read"/);
    expect(out).not.toMatch(/<input[^>]*disabled=""[^>]*value="listen"/);
    expect(out).toContain('최대 2개까지 선택할 수 있어요');
    expect(out).not.toContain('aria-invalid');
  });
  it('max 를 넘긴 값은 오류', () => {
    const out = html(h(CheckboxGroup, { label: '연습할 것', options, value: ['listen', 'speak', 'read'], max: 2 }));
    expect(out).toContain('aria-invalid="true"');
    expect(out).toContain('text-danger');
  });
  it('넘긴 help · invalid 가 이긴다', () => {
    const out = html(h(CheckboxGroup, { label: '연습할 것', options, value: ['listen', 'speak'], max: 2, help: '두 개까지', invalid: true }));
    expect(out).toContain('두 개까지');
    expect(out).not.toContain('최대 2개');
    expect(out).toContain('aria-invalid="true"');
  });
  it('일본어 안내', () => {
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(CheckboxGroup, { label: 'x', options, value: ['listen'], max: 1 }) }))).toContain('最大1件まで選択できます');
  });
});
