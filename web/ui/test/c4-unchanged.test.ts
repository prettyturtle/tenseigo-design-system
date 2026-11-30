// C4 가 넓힌 부품(Menu · Select · Combobox · MultiSelect · Sheet)은 새 속성을 안 쓰면 서버 그림이 전과 같아야 한다 — 고치기 전에 찍은 스냅숏과 비교
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Combobox } from '../src/inputs/Combobox.tsx';
import { MultiSelect } from '../src/inputs/MultiSelect.tsx';
import { OptionRow, Select } from '../src/inputs/Select.tsx';
import { Menu } from '../src/overlays/Menu.tsx';
import { Sheet } from '../src/overlays/Sheet.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const options = [
  { value: 'haru', label: '하루', prefix: '中1' },
  { value: 'aoi', label: '아오이', group: '다른 인물' },
  { value: 'ken', label: '켄', group: '다른 인물', disabled: true },
];
const items = [{ value: 'replay', label: '다시 듣기' }, 'separator' as const, { value: 'delete', label: '지우기', danger: true }, { value: 'off', label: '끄기', disabled: true }];
const trigger = (p: object) => createElement('button', p, '더 보기');

describe('C4 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('Menu 닫힘 · 열림 · 고르기 메뉴', () => {
    expect(html(createElement(Menu, { label: '더 보기', items, onSelect: noop, trigger }))).toMatchSnapshot();
    expect(html(createElement(Menu, { label: '더 보기', items, onSelect: noop, trigger, defaultOpen: true }))).toMatchSnapshot();
    expect(html(createElement(Menu, { label: '정렬', items, onSelect: noop, trigger, defaultOpen: true, selectedValue: 'replay', align: 'start', placement: 'top' }))).toMatchSnapshot();
  });
  it('Select · Combobox · MultiSelect', () => {
    expect(html(createElement(Select, { label: '인물', options, defaultValue: 'aoi', name: 'who' }))).toMatchSnapshot();
    expect(html(createElement(Select, { label: '인물', options, defaultOpen: true, status: 'error', help: '골라 주세요' }))).toMatchSnapshot();
    expect(html(createElement(Combobox, { label: '인물', options, defaultValue: 'haru' }))).toMatchSnapshot();
    expect(html(createElement(Combobox, { label: '인물', options, defaultOpen: true, disabled: true }))).toMatchSnapshot();
    expect(html(createElement(MultiSelect, { label: '인물', options, defaultValue: ['haru', 'aoi'] }))).toMatchSnapshot();
    expect(html(createElement(MultiSelect, { label: '인물', options, defaultValue: ['haru'], searchable: true, defaultOpen: true, max: 1 }))).toMatchSnapshot();
  });
  it('목록 한 칸 (OptionRow) — 앞 표시 · 고름 · 활성 · 비활성', () => {
    for (const [i, o] of options.entries()) {
      for (const selected of [false, true]) expect(html(createElement(OptionRow, { id: `o${i}`, option: o, selected, active: i === 0, onActive: noop, onChoose: noop }))).toMatchSnapshot();
    }
  });
  it('Sheet 는 서버 그림이 비어 있다', () => {
    expect(html(createElement(Sheet, { defaultOpen: true, title: '설정' }))).toBe('');
  });
});
