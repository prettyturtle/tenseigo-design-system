// 입력 부품 — 서버 그림(첫 화면)과 순수 계산으로 볼 수 있는 규칙
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { filterOptions } from '../src/inputs/Combobox.tsx';
import { DatePicker, parseISODate } from '../src/inputs/DatePicker.tsx';
import { NumberStepper } from '../src/inputs/NumberStepper.tsx';
import { RadioGroup } from '../src/inputs/Radio.tsx';
import { SegmentedControl } from '../src/inputs/SegmentedControl.tsx';
import { stepOption } from '../src/inputs/Select.tsx';
import { fieldBoxClass } from '../src/inputs/TextField.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);

describe('parseISODate — 없는 날은 받지 않는다', () => {
  it('있는 날은 그대로', () => {
    expect(parseISODate('2026-02-28')?.getDate()).toBe(28);
    expect(parseISODate('2028-02-29')?.getMonth()).toBe(1);
  });
  it('2월 30일·13월·0일은 다음 달로 넘기지 않고 버린다', () => {
    expect(parseISODate('2026-02-30')).toBeUndefined();
    expect(parseISODate('2026-02-29')).toBeUndefined();
    expect(parseISODate('2026-13-01')).toBeUndefined();
    expect(parseISODate('2026-04-00')).toBeUndefined();
  });
  it('모양이 틀리거나 비면 undefined', () => {
    expect(parseISODate('2026-2-3')).toBeUndefined();
    expect(parseISODate('')).toBeUndefined();
    expect(parseISODate(undefined)).toBeUndefined();
  });
});

describe('DatePicker — 서버 그림에 지금 시각을 쓰지 않는다', () => {
  const RealDate = Date;
  afterEach(() => {
    globalThis.Date = RealDate;
  });
  it('값이 없어도 new Date() 없이 그린다', () => {
    globalThis.Date = class extends RealDate {
      constructor(...a: unknown[]) {
        if (a.length === 0) throw new Error('render-time new Date()');
        super(...(a as [number]));
      }
    } as DateConstructor;
    expect(() => html(createElement(DatePicker, { label: '시작일' }))).not.toThrow();
  });
});

describe('fieldBoxClass — 오류 상태에도 포커스 표시', () => {
  it('오류 칸은 붉은 고리를 두고 포커스 윤곽(color.focus)을 더한다', () => {
    const c = fieldBoxClass({ status: 'error' });
    expect(c).toContain('inset-ring-danger');
    expect(c).toContain('ring-danger/14');
    expect(c).toContain('focus-within:outline-focus');
    expect(c).toContain('focus-within:outline-solid');
  });
  it('갤러리 고정 포커스(focusVisual)도 오류 칸에 윤곽을 보인다', () => {
    expect(fieldBoxClass({ status: 'error', focusVisual: true }).split(' ')).toContain('outline-focus');
  });
});

describe('Combobox — 좁힌 목록의 첫 활성 칸', () => {
  const options = [
    { value: 'a', label: '사과', disabled: true },
    { value: 'b', label: '사자' },
    { value: 'c', label: '바다' },
  ];
  it('검색어로 좁히고 비활성 칸을 건너뛴 첫 칸을 고른다', () => {
    const list = filterOptions(options, '사');
    expect(list.map((o) => o.value)).toEqual(['a', 'b']);
    expect(stepOption(list, -1, 1)).toBe(1);
  });
  it('맞는 칸이 없거나 모두 비활성이면 -1', () => {
    expect(stepOption(filterOptions(options, '없음'), -1, 1)).toBe(-1);
    expect(stepOption(filterOptions(options, '사과'), -1, 1)).toBe(-1);
  });
  it('빈 검색어는 전체', () => expect(filterOptions(options, '  ')).toBe(options));
});

describe('입력 부품 서버 그림 — 접근성 속성', () => {
  it('RadioGroup 묶음은 radiogroup', () => {
    expect(html(createElement(RadioGroup, { label: '학년', options: [{ value: '1', label: '1학년' }], invalid: true }))).toMatch(/<fieldset[^>]*role="radiogroup"/);
  });
  it('NumberStepper 오류면 spinbutton 에 aria-invalid', () => {
    expect(html(createElement(NumberStepper, { label: '분', status: 'error' }))).toMatch(/role="spinbutton"[^>]*aria-invalid="true"|aria-invalid="true"[^>]*role="spinbutton"/);
    expect(html(createElement(NumberStepper, { label: '분' }))).not.toContain('aria-invalid');
  });
  it('SegmentedControl 첫 칸이 비활성이면 기본값·Tab 자리는 첫 활성 칸', () => {
    const out = html(
      createElement(SegmentedControl, {
        label: '보기',
        options: [
          { value: 'a', label: '가', disabled: true },
          { value: 'b', label: '나' },
          { value: 'c', label: '다' },
        ],
      }),
    );
    const buttons = [...out.matchAll(/<button[^>]*>/g)].map((m) => m[0]);
    expect(buttons[0]).toContain('aria-checked="false"');
    expect(buttons[1]).toContain('aria-checked="true"');
    expect(buttons[1]).toContain('tabindex="0"');
    expect(buttons[0]).toContain('tabindex="-1"');
  });
  it('SegmentedControl 고른 칸이 비활성이면 Tab 자리는 첫 활성 칸', () => {
    const out = html(
      createElement(SegmentedControl, {
        label: '보기',
        value: 'c',
        options: [
          { value: 'a', label: '가' },
          { value: 'b', label: '나' },
          { value: 'c', label: '다', disabled: true },
        ],
      }),
    );
    const buttons = [...out.matchAll(/<button[^>]*>/g)].map((m) => m[0]);
    expect(buttons[2]).toContain('aria-checked="true"');
    expect(buttons[0]).toContain('tabindex="0"');
    expect(buttons[2]).toContain('tabindex="-1"');
  });
});
