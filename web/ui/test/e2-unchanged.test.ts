// 보강 E2 가 넓힌 입력 부품은 새 속성을 안 쓰면 서버 그림이 전과 같아야 한다 — 고치기 전에 찍은 스냅숏과 비교
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Agreement } from '../src/inputs/Agreement.tsx';
import { CheckboxGroup } from '../src/inputs/CheckboxGroup.tsx';
import { Combobox } from '../src/inputs/Combobox.tsx';
import { DatePicker } from '../src/inputs/DatePicker.tsx';
import { MultiSelect } from '../src/inputs/MultiSelect.tsx';
import { OptionRow, Select } from '../src/inputs/Select.tsx';
import { TextField } from '../src/inputs/TextField.tsx';
import { TimePicker } from '../src/inputs/TimePicker.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const options = [
  { value: 'haru', label: '하루', prefix: '中1' },
  { value: 'aoi', label: '아오이', group: '다른 인물', description: '같은 반' },
  { value: 'ken', label: '켄', group: '다른 인물', disabled: true },
];

describe('보강 E2 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('Select · Combobox · MultiSelect', () => {
    expect(html(createElement(Select, { label: '인물', options, defaultValue: 'aoi', name: 'who' }))).toMatchSnapshot();
    expect(html(createElement(Combobox, { label: '인물', options, defaultValue: 'haru', name: 'who' }))).toMatchSnapshot();
    expect(html(createElement(MultiSelect, { label: '인물', options, defaultValue: ['haru', 'aoi'] }))).toMatchSnapshot();
    expect(html(createElement(MultiSelect, { label: '인물', options, defaultValue: ['haru'], searchable: true }))).toMatchSnapshot();
    expect(html(createElement(MultiSelect, { label: '인물', options, defaultValue: ['haru', 'aoi', 'ken'], maxTags: 5 }))).toMatchSnapshot();
  });
  it('목록 한 칸 (OptionRow)', () => {
    for (const [i, o] of options.entries()) expect(html(createElement(OptionRow, { id: `o${i}`, option: o, selected: i === 0, active: i === 1, onActive: noop, onChoose: noop }))).toMatchSnapshot();
  });
  it('DatePicker · TimePicker', () => {
    expect(html(createElement(DatePicker, { label: '날짜', defaultValue: '2026-11-27', name: 'day' }))).toMatchSnapshot();
    expect(html(createElement(TimePicker, { label: '알림 시간', defaultValue: '07:30', name: 'at' }))).toMatchSnapshot();
  });
  it('CheckboxGroup 세로 · 가로', () => {
    const opts = [{ value: 'a', label: '가' }, { value: 'b', label: '나', description: '설명' }];
    expect(html(createElement(CheckboxGroup, { label: '고르기', options: opts, defaultValue: ['a'] }))).toMatchSnapshot();
    expect(html(createElement(CheckboxGroup, { label: '고르기', options: opts, orientation: 'horizontal', max: 1, defaultValue: ['a'] }))).toMatchSnapshot();
  });
  it('TextField 일본어 답 (romaji)', () => {
    expect(html(createElement(TextField, { label: '답', variant: 'ja', romaji: true, defaultValue: 'うまれた' }))).toMatchSnapshot();
  });
  it('Agreement', () => {
    const items = [
      { id: 'age', label: '만 14세 이상이에요', required: true },
      { id: 'terms', label: '이용약관', required: true, detail: createElement('p', null, '본문') },
      { id: 'marketing', label: '알림 받기' },
    ];
    expect(html(createElement(Agreement, { items, defaultValue: ['age'] }))).toMatchSnapshot();
    expect(html(createElement(Agreement, { items, onView: noop, invalid: true, allDescription: '선택은 빼도 돼요' }))).toMatchSnapshot();
  });
});
