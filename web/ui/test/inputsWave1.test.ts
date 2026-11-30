// 입력 부품 중복 정리(2026-11-27) — 새로 생긴 변형 · 속성과 공용 뼈대가 그리는 것
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CalendarMonth } from '../src/inputs/Calendar.tsx';
import { Chip } from '../src/inputs/Chip.tsx';
import { toggleInOrder, toggleValue as checkboxToggle } from '../src/inputs/CheckboxGroup.tsx';
import { toggleValue as multiToggle, toggleWithMax } from '../src/inputs/MultiSelect.tsx';
import { NumberStepper } from '../src/inputs/NumberStepper.tsx';
import { LanguageSelect } from '../src/inputs/LanguageSelect.tsx';
import { FieldAccessory } from '../src/inputs/TextField.tsx';
import { Collapsible } from '../src/data-display/Accordion.tsx';
import { FilterBar } from '../src/backoffice/FilterBar.tsx';
import { DateRangePicker } from '../src/backoffice/DateRangePicker.tsx';
import { transferFilter } from '../src/backoffice/TransferList.tsx';
import { FileDropzone } from '../src/backoffice/FileDropzone.tsx';
import { Minus } from 'lucide-react';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const noop = () => {};

describe('Chip size — sm 은 28 · caption, 기본은 그대로', () => {
  it('sm', () => {
    const out = html(h(Chip, { variant: 'filter', size: 'sm', selected: true, count: '1,234', children: '전체' }));
    expect(out).toContain('[--chip-height:calc(var(--spacing)*7)]');
    expect(out).toContain('text-caption');
    expect(out).toContain('[--chip-padding-x:calc(var(--spacing)*2.5)]');
    expect(out).toContain('bg-text text-bg');
    expect(out).toContain('1,234');
  });
  it('기본 md 는 칩 높이 토큰', () => {
    const out = html(h(Chip, { children: 'a' }));
    expect(out).toContain('h-(--chip-height)');
    expect(out).not.toContain('--chip-height:');
  });
});

describe('FilterBar — 칩은 Chip(filter · sm), 개수는 ko-KR 자리 구분', () => {
  const out = html(h(FilterBar, { filters: [{ value: 'all', label: '전체', count: 12345 }, { value: 'draft', label: '초안' }], filter: 'all', onFilterChange: noop }));
  it('고른 칩 · 안 고른 칩', () => {
    expect(out.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(out.match(/aria-pressed="false"/g)).toHaveLength(1);
    expect(out).toContain('[--chip-height:calc(var(--spacing)*7)]');
  });
  it('12,345', () => expect(out).toContain('12,345'));
});

describe('FieldAccessory tone', () => {
  it('muted(기본)는 칸 끝 여백에 걸친다', () => expect(html(h(FieldAccessory, { label: 'x', icon: Minus, onPress: noop }))).toContain('-mr-2'));
  it('text 는 여백을 먹지 않고 진한 글자 · 못 누르면 흐림', () => {
    const out = html(h(FieldAccessory, { label: 'x', icon: Minus, onPress: noop, tone: 'text' }));
    expect(out).not.toContain('-mr-2');
    expect(out).toContain('text-text hover:bg-surface-2');
    expect(out).toContain('disabled-state');
  });
  it('NumberStepper 의 − + 는 text 톤, Tab 을 받지 않는다', () => {
    const out = html(h(NumberStepper, { label: '분', defaultValue: 0 }));
    expect(out.match(/tabindex="-1"/g)).toHaveLength(2);
    expect(out).toContain('disabled-state');
    expect(out).not.toContain('-mr-2');
  });
});

describe('CalendarMonth range · density', () => {
  const base = { focusDate: new Date(2026, 10, 10), today: null, isDisabled: () => false, onPick: noop, onMonth: noop, onGridKeyDown: noop } as const;
  const button = (out: string, day: string) => out.match(new RegExp(`<button[^>]*data-date="${day}"[^>]*>`))![0];
  it('compact 는 칸 32', () => expect(html(h(CalendarMonth, { ...base, density: 'compact' }))).toContain('size-8'));
  it('시작 · 끝은 고른 칸, 사이는 띠 + aria-pressed', () => {
    const out = html(h(CalendarMonth, { ...base, density: 'compact', range: { start: '2026-11-03', end: '2026-11-05' } }));
    expect(button(out, '2026-11-03')).toContain('bg-accent-strong');
    expect(button(out, '2026-11-05')).toContain('bg-accent-strong');
    expect(button(out, '2026-11-04')).toContain('aria-pressed="true"');
    expect(button(out, '2026-11-04')).not.toContain('bg-accent-strong');
    expect(button(out, '2026-11-06')).toContain('aria-pressed="false"');
    expect(out).toMatch(/class="grid py-\[calc\(var\(--spacing\)\*0\.5\)\] bg-accent-soft"><button[^>]*data-date="2026-11-04"/);
  });
  it('끝을 안 골랐으면 hover 까지 미리 보여 준다 (앞이면 둘을 바꾼다)', () => {
    const out = html(h(CalendarMonth, { ...base, range: { start: '2026-11-10', end: null, hover: '2026-11-08' } }));
    expect(button(out, '2026-11-08')).toContain('bg-accent-strong');
    expect(button(out, '2026-11-09')).toContain('aria-pressed="true"');
  });
  it('autoFocusTab 이면 Tab 칸에만 data-autofocus', () => {
    const out = html(h(CalendarMonth, { ...base, tabDate: new Date(2026, 10, 10), autoFocusTab: true }));
    expect(out.match(/data-autofocus/g)).toHaveLength(1);
    expect(button(out, '2026-11-10')).toContain('data-autofocus');
  });
  it('range 없이는 칸을 감싸지 않는다', () => expect(html(h(CalendarMonth, base))).not.toContain('--spacing)*0.5'));
});

describe('DateRangePicker — 트리거는 입력칸 상자', () => {
  const out = html(h(DateRangePicker, { value: { start: '2026-11-01', end: '2026-11-05' }, onChange: noop }));
  it('fieldBoxClass', () => {
    expect(out).toContain('inset-ring-border-input');
    expect(out).toContain('w-60');
    expect(out).toContain('2026.11.01 – 11.05');
  });
});

describe('toggleValue 이름 겹침 — 새 이름 + 예전 이름', () => {
  it('CheckboxGroup → toggleInOrder', () => expect(checkboxToggle).toBe(toggleInOrder));
  it('MultiSelect → toggleWithMax', () => expect(multiToggle).toBe(toggleWithMax));
});

describe('transferFilter — 다른 찾기 칸처럼 전각반각도 같게 본다 (C:H20)', () => {
  const options = [{ value: 'o', label: 'ＯＳＡＫＡ' }, { value: 't', label: 'Tokyo' }];
  it('osaka 로 ＯＳＡＫＡ', () => expect(transferFilter(options, 'osaka').map((o) => o.value)).toEqual(['o']));
});

describe('Collapsible', () => {
  it('닫히면 inert · 0fr, 열리면 1fr', () => {
    expect(html(h(Collapsible, { open: false, children: 'x' }))).toMatch(/inert="".*grid-rows-\[0fr\]/);
    const open = html(h(Collapsible, { open: true, contentClassName: 'px-4', children: 'x' }));
    expect(open).toContain('grid-rows-[1fr]');
    expect(open).toContain('px-4');
    expect(open).not.toContain('inert');
  });
});

describe('LanguageSelect — 언어 이름을 그 언어로 읽게 lang', () => {
  it('field', () => expect(html(h(LanguageSelect, { value: 'ja', onValueChange: noop, variant: 'field' }))).toContain('<span lang="ja">日本語</span>'));
});

describe('FileDropzone — 숨은 파일 입력은 FileTrigger 것', () => {
  it('Tab 을 받지 않는 숨은 입력 하나', () => {
    const out = html(h(FileDropzone, { onFiles: noop, accept: ['.csv'] }));
    expect(out.match(/type="file"/g)).toHaveLength(1);
    expect(out).toMatch(/<input[^>]*type="file"[^>]*accept=".csv"[^>]*hidden=""[^>]*tabindex="-1"/);
  });
});
