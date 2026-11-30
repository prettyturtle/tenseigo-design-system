// 보강 E2 — 입력 부품에 더한 속성 (id 넘기기 · 칸의 lang · 묶음 간격 · 약관 설명/제자리 펼침 · 태그 색) 의 서버 그림
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Agreement } from '../src/inputs/Agreement.tsx';
import { CheckboxGroup } from '../src/inputs/CheckboxGroup.tsx';
import { Combobox } from '../src/inputs/Combobox.tsx';
import { DatePicker } from '../src/inputs/DatePicker.tsx';
import { MultiSelect } from '../src/inputs/MultiSelect.tsx';
import { OptionRow, Select } from '../src/inputs/Select.tsx';
import { TimePicker } from '../src/inputs/TimePicker.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const options = [
  { value: 'haru', label: '하루' },
  { value: 'ja', label: '日本語', lang: 'ja' },
];

describe('id — 포커스 받는 칸에 붙는다 (ErrorSummary 링크 · <label for>)', () => {
  it('Select · DatePicker · TimePicker 는 버튼에', () => {
    expect(html(createElement(Select, { id: 'who', label: '인물', options }))).toMatch(/<button[^>]*id="who"[^>]*role="combobox"/);
    expect(html(createElement(DatePicker, { id: 'day', label: '날짜' }))).toMatch(/<button[^>]*id="day"/);
    expect(html(createElement(TimePicker, { id: 'at', label: '시각' }))).toMatch(/<button[^>]*id="at"/);
  });
  it('Combobox 는 입력에, 라벨도 그 id 를 가리킨다', () => {
    const out = html(createElement(Combobox, { id: 'who', label: '인물', options }));
    expect(out).toMatch(/<input[^>]*id="who"/);
    expect(out).toContain('for="who"');
  });
  it('MultiSelect — 버튼 칸 · 찾기 칸', () => {
    expect(html(createElement(MultiSelect, { id: 'who', label: '인물', options }))).toMatch(/<button[^>]*id="who"/);
    const s = html(createElement(MultiSelect, { id: 'who', label: '인물', options, searchable: true }));
    expect(s).toMatch(/<input[^>]*id="who"/);
    expect(s).toContain('for="who"');
  });
});

describe('칸의 lang — 라벨 글자에 lang 속성', () => {
  it('OptionRow', () => {
    expect(html(createElement(OptionRow, { id: 'o1', option: options[1]!, selected: false, active: false, onActive: noop, onChoose: noop }))).toMatch(/<span lang="ja"[^>]*>日本語<\/span>/);
    expect(html(createElement(OptionRow, { id: 'o0', option: options[0]!, selected: false, active: false, onActive: noop, onChoose: noop }))).not.toContain('lang=');
  });
  it('고른 값 (Select 칸)', () => {
    expect(html(createElement(Select, { label: '말', options, defaultValue: 'ja' }))).toMatch(/lang="ja"[^>]*>日本語</);
  });
});

describe('CheckboxGroup gap', () => {
  const opts = [{ value: 'a', label: '가' }, { value: 'b', label: '나' }];
  it('sm 은 칸 사이 space.1, md 는 space.2', () => {
    expect(html(createElement(CheckboxGroup, { label: '고르기', options: opts, gap: 'sm' }))).toContain('flex flex-col gap-y-1');
    expect(html(createElement(CheckboxGroup, { label: '고르기', options: opts, gap: 'md' }))).toContain('flex flex-col gap-y-2');
    expect(html(createElement(CheckboxGroup, { label: '고르기', options: opts, orientation: 'horizontal', gap: 'sm' }))).toContain('flex flex-row flex-wrap gap-x-6 gap-y-1');
  });
});

describe('MultiSelect tagTone', () => {
  it('accent 태그', () => {
    const out = html(createElement(MultiSelect, { label: '인물', options, defaultValue: ['haru'], tagTone: 'accent' }));
    expect(out).toContain('bg-accent-soft text-accent-strong');
  });
});

describe('Agreement 보강', () => {
  const detail = createElement('p', null, '약관 본문');
  it('항목 설명 · 항목별 「보기」 숨기기', () => {
    const out = html(createElement(Agreement, { items: [{ id: 'a', label: '이용약관', description: '꼭 읽어 주세요', viewable: false, detail }], onView: noop }));
    expect(out).toContain('꼭 읽어 주세요');
    expect(out).not.toContain('이용약관 보기');
  });
  it('expand="inline" — 「보기」는 펼침 버튼, 내용은 그 자리 아래에 접혀 있다', () => {
    const out = html(createElement(Agreement, { expand: 'inline', items: [{ id: 'a', label: '이용약관', detail }, { id: 'b', label: '알림' }], onView: noop }));
    expect(out).toMatch(/<button[^>]*aria-expanded="false"[^>]*aria-controls="[^"]+"/);
    expect(out).toContain('약관 본문');
    expect(out).toMatch(/inert=""/);
    expect(out).not.toContain('aria-haspopup="dialog"');
    // detail 없는 항목은 예전처럼 onView 로 넘긴다
    expect(out).toContain('알림 보기');
  });
});
