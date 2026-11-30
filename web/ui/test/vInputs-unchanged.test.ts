// Wave 3 v-inputs 가 넓힌 입력 부품은 새 속성을 안 쓰면 서버 그림이 전과 같아야 한다 — 고치기 전에 찍은 스냅숏과 비교
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CheckboxGroup } from '../src/inputs/CheckboxGroup.tsx';
import { Combobox } from '../src/inputs/Combobox.tsx';
import { DatePicker } from '../src/inputs/DatePicker.tsx';
import { NumberStepper } from '../src/inputs/NumberStepper.tsx';
import { PhoneField } from '../src/inputs/PhoneField.tsx';
import { RadioGroup } from '../src/inputs/Radio.tsx';
import { OptionList } from '../src/inputs/Select.tsx';
import { TextField } from '../src/inputs/TextField.tsx';

// 옮기기 전 PhoneField 서버 그림 (감싸던 <div class="contents"> 안쪽) — 2026-11-27 고치기 전에 찍은 스냅숏에서 옮겨 적음
const PHONE_BEFORE = "<div class=\"flex min-w-0 flex-col gap-2 group/tf\"><label id=\"_R_1_-label\" for=\"_R_1_-input\" class=\"text-caption font-semibold text-text\">전화번호</label><div class=\"relative flex min-w-0 items-center text-text w-full gap-2 px-(--text-field-padding-x) transition-[box-shadow,background-color] duration-fast ease-standard h-(--text-field-height) rounded-md admin:rounded-sm bg-surface inset-ring inset-ring-border-input focus-within:inset-ring-accent-strong focus-within:ring-4 focus-within:ring-accent-soft\" style=\"cursor:text\"><input type=\"tel\" inputMode=\"tel\" id=\"_R_1_-input\" autoComplete=\"tel-national\" aria-describedby=\"_R_1_-help\" class=\"min-w-0 flex-1 bg-transparent outline-none disabled:cursor-not-allowed placeholder:text-text-subtle text-body h-full [&amp;::-webkit-search-cancel-button]:appearance-none [&amp;::-webkit-search-decoration]:appearance-none\" value=\"010-1234-5678\"/><span class=\"grid transition-[opacity,scale,visibility] duration-fast ease-standard visible scale-100 opacity-100\"><button type=\"button\" aria-label=\"전화번호 지우기\" tabindex=\"0\" class=\"hit-area pressable -mr-2 grid size-(--text-field-accessory-size) shrink-0 cursor-pointer place-items-center rounded-full [--press-scale:var(--motion-press-scale-icon)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed text-text-muted hover:bg-surface-2 hover:text-text\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" class=\"lucide lucide-x shrink-0 [stroke-width:var(--icon-stroke)] size-(--icon-size-md)\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M18 6 6 18\"></path><path d=\"m6 6 12 12\"></path></svg></button></span></div><div id=\"_R_1_-help\" aria-live=\"polite\" class=\"flex items-start gap-1 text-caption transition-colors duration-fast ease-standard min-h-(--text-field-help-min-height) text-text-muted\"><span class=\"min-w-0 flex-1\"></span></div></div><input type=\"hidden\" name=\"phone\" value=\"01012345678\"/>";
const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const options = [
  { value: 'a', label: '가', description: '첫째' },
  { value: 'b', label: '나', disabled: true },
  { value: 'c', label: '다' },
];
const listOptions = [
  { value: 'haru', label: '하루', group: '최근' },
  { value: 'aoi', label: '아오이', group: '최근' },
  { value: 'ken', label: '켄' },
];

describe('v-inputs — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('RadioGroup · CheckboxGroup', () => {
    expect(html(createElement(RadioGroup, { label: '고르기', options, defaultValue: 'a', help: '도움말' }))).toMatchSnapshot();
    expect(html(createElement(RadioGroup, { label: '고르기', options, orientation: 'horizontal', invalid: true }))).toMatchSnapshot();
    expect(html(createElement(CheckboxGroup, { label: '고르기', options, defaultValue: ['a'], gap: 'md' }))).toMatchSnapshot();
  });
  it('Combobox · OptionList', () => {
    expect(html(createElement(Combobox, { label: '찾기', options: listOptions, defaultValue: 'aoi', name: 'q', placeholder: '찾을 말' }))).toMatchSnapshot();
    expect(html(createElement(OptionList, { id: 'l', labelId: 'lb', open: true, inline: true, options: listOptions, selected: 'haru', active: 1, onChoose: noop, onActive: noop }))).toMatchSnapshot();
  });
  it('TextField 기본 · 단위 · 비밀번호 · PhoneField', () => {
    expect(html(createElement(TextField, { label: '이름', defaultValue: '하루', clearable: true }))).toMatchSnapshot();
    expect(html(createElement(TextField, { label: '시간', defaultValue: '1200', unit: '분', inputMode: 'numeric', name: 'min' }))).toMatchSnapshot();
    expect(html(createElement(TextField, { label: '비밀번호', variant: 'password', defaultValue: 'abc', help: '8자 이상' }))).toMatchSnapshot();
  });
  it('PhoneField — mask 로 옮긴 뒤에도 같은 그림 (감싸던 display:contents div 만 빠지고, 자동 id 번호는 트리 모양을 따른다)', () => {
    const ids = (x: string) => x.replace(/_R_[0-9a-z]+_/g, '_R_');
    expect(ids(html(createElement(PhoneField, { label: '전화번호', defaultValue: '01012345678', name: 'phone', clearable: true })))).toBe(ids(PHONE_BEFORE));
  });
  it('DatePicker · NumberStepper', () => {
    expect(html(createElement(DatePicker, { label: '날짜', defaultValue: '2026-11-27', name: 'day' }))).toMatchSnapshot();
    expect(html(createElement(DatePicker, { label: '날짜' }))).toMatchSnapshot();
    expect(html(createElement(NumberStepper, { label: '수량', defaultValue: 1, min: 1, max: 9, unit: '개', name: 'n' }))).toMatchSnapshot();
    expect(html(createElement(NumberStepper, { label: '수량', defaultValue: 3, disabled: true }))).toMatchSnapshot();
  });
});
