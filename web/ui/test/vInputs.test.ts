// Wave 3 v-inputs — 입력 부품 변형: 선택 카드 · 형식 고정 입력(mask) · 금액 자리 구분 · Caps Lock 알림 · 직접 입력 찾기 · 월·주·연 고르기 · 삭제형 수량
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CheckboxGroup } from '../src/inputs/CheckboxGroup.tsx';
import { Combobox } from '../src/inputs/Combobox.tsx';
import { DatePicker, formatPeriod, periodMove, weekStart } from '../src/inputs/DatePicker.tsx';
import { editMasked, groupMask, thousandsMask } from '../src/inputs/mask.ts';
import { NumberStepper } from '../src/inputs/NumberStepper.tsx';
import { editKrPhone, krPhoneMask } from '../src/inputs/PhoneField.tsx';
import { RadioGroup } from '../src/inputs/Radio.tsx';
import { OptionList } from '../src/inputs/Select.tsx';
import { TextField } from '../src/inputs/TextField.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { toISODate } from '../src/inputs/Calendar.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

describe('#28 mask — 묶음 크기로 끊고 커서를 숫자 기준으로 지킨다', () => {
  const biz = groupMask([3, 2, 5]);
  it('사업자 번호 모양 · 넘치는 자리는 자른다', () => {
    expect(biz.format('1234567890')).toBe('123-45-67890');
    expect(biz.format('1234')).toBe('123-4');
    expect(biz.digits('123-45-678901234')).toBe('1234567890');
  });
  it('끝에 치면 새로 생긴 하이픈 뒤로', () => expect(editMasked(biz, '123', '1234', 4)).toEqual({ digits: '1234', formatted: '123-4', caret: 5 }));
  it('하이픈 뒤 Backspace 는 앞 숫자를 지운다', () => expect(editMasked(biz, '1234', '1234', 3)).toEqual({ digits: '124', formatted: '124', caret: 2 }));
  it('전각 숫자(일본어 입력기)도 받는다', () => expect(editMasked(biz, '', '１２３４', 4).digits).toBe('1234'));
  it('구분자를 바꿀 수 있다', () => expect(groupMask([4, 4, 4, 4], ' ').format('1234567812345678')).toBe('1234 5678 1234 5678'));
  it('다 채운 뒤 끼워 치면 받지 않고 커서도 제자리 (끝 숫자가 밀려 사라지지 않게)', () => {
    const phone = groupMask([3, 4, 4]);
    expect(editMasked(phone, '01012345678', '010-91234-5678', 5)).toEqual({ digits: '01012345678', formatted: '010-1234-5678', caret: 4 });
    expect(editMasked(phone, '01012345678', '010-1234-56789', 14)).toEqual({ digits: '01012345678', formatted: '010-1234-5678', caret: 13 });
  });
  it('다 채운 칸도 고른 숫자를 바꿔 치기 · 지우기는 된다', () => {
    const phone = groupMask([3, 4, 4]);
    expect(editMasked(phone, '01012345678', '010-9234-5678', 5).digits).toBe('01092345678');
    expect(editMasked(phone, '01012345678', '010-234-5678', 4).digits).toBe('0102345678');
  });
});

describe('#28 PhoneField 는 같은 mask 장치를 쓰고 결과 · 커서가 예전과 같다', () => {
  // 예전 editKrPhone 테스트와 같은 입력 — 결과가 한 글자도 달라지면 안 된다
  const cases: [string, string, number, boolean, { digits: string; formatted: string; caret: number }][] = [
    ['010', '0101', 4, false, { digits: '0101', formatted: '010-1', caret: 5 }],
    // 다 채운 번호에 끼워 치면 받지 않는다 (예전에는 끝 숫자 8 이 밀려 사라졌다 — 고친 버그)
    ['01012345678', '010-91234-5678', 5, false, { digits: '01012345678', formatted: '010-1234-5678', caret: 4 }],
    ['0101234', '0101234', 3, false, { digits: '011234', formatted: '011-234', caret: 2 }],
    ['0101234', '0101234', 3, true, { digits: '010234', formatted: '010-234', caret: 3 }],
    ['0101', '010--1', 5, false, { digits: '0101', formatted: '010-1', caret: 4 }],
    ['0101234', '010-12394', 8, false, { digits: '01012394', formatted: '010-1239-4', caret: 9 }],
    ['', '+82 10-1234-5678', 16, false, { digits: '01012345678', formatted: '010-1234-5678', caret: 13 }],
  ];
  for (const [prev, raw, at, fwd, want] of cases) {
    it(`${raw} @${at}${fwd ? ' Delete' : ''}`, () => {
      expect(editMasked(krPhoneMask, prev, raw, at, fwd)).toEqual(want);
      expect(editKrPhone(prev, raw, at, fwd)).toEqual(want);
    });
  }
});

describe('#29 금액 자리 구분 — 치는 동안 쉼표', () => {
  it('세 자리마다 쉼표', () => {
    expect(thousandsMask.format('1234567')).toBe('1,234,567');
    expect(thousandsMask.format('999')).toBe('999');
    expect(thousandsMask.format('')).toBe('');
  });
  it('앞의 0 은 하나만 남긴다', () => {
    expect(thousandsMask.digits('00123')).toBe('123');
    expect(thousandsMask.digits('0')).toBe('0');
  });
  it('쉼표 뒤 Backspace 는 앞 숫자를 지운다', () => expect(editMasked(thousandsMask, '1234', '1234', 1)).toEqual({ digits: '234', formatted: '234', caret: 0 }));
  it('가운데 치면 친 숫자 바로 뒤 (쉼표가 생겨도)', () => expect(editMasked(thousandsMask, '999', '9199', 2)).toEqual({ digits: '9199', formatted: '9,199', caret: 3 }));
  it('15자리를 다 채우면 더 받지 않는다', () => {
    const full = '123456789012345';
    expect(editMasked(thousandsMask, full, `9${thousandsMask.format(full)}`, 1)).toEqual({ digits: full, formatted: thousandsMask.format(full), caret: 0 });
  });
});

describe('TextField mask 서버 그림', () => {
  it('[3,2,5] — 모양을 입혀 보이고 폼에는 숫자만', () => {
    const out = html(createElement(TextField, { label: '사업자 번호', mask: [3, 2, 5], defaultValue: '1234567890', name: 'biz' }));
    expect(out).toContain('value="123-45-67890"');
    expect(out).toContain('inputMode="numeric"');
    expect(out).toMatch(/<input type="hidden" name="biz" value="1234567890"\/>/);
    expect(/<input[^>]*type="text"[^>]*>/.exec(out)?.[0]).not.toContain('name=');
  });
  it('thousands + unit — 1,234,567 원', () => {
    const out = html(createElement(TextField, { label: '금액', mask: 'thousands', unit: '원', defaultValue: '1234567' }));
    expect(out).toContain('value="1,234,567"');
    expect(out).toContain('>원</span>');
  });
});

describe('#38 capsLockHint — 첫 그림은 켜지 않은 것과 같다 (Caps Lock 은 키를 눌러야 안다)', () => {
  it('같은 그림', () => {
    const base = { label: '비밀번호', variant: 'password' as const, help: '8자 이상' };
    expect(html(createElement(TextField, { ...base, capsLockHint: true }))).toBe(html(createElement(TextField, base)));
  });
  it('사전에 알림 문구가 있다', () => {
    expect(UI_TEXT.ko.capsLockOn).toBeTruthy();
    expect(UI_TEXT.ja.capsLockOn).toBeTruthy();
  });
});

describe('#2 선택 카드 — variant="card"', () => {
  const options = [
    { value: 'a', label: '일반 배송', description: '2~3일', media: createElement('i', { 'data-media': 'a' }), trailing: '3,000원' },
    { value: 'b', label: '새벽 배송', trailing: '5,000원' },
  ];
  it('RadioGroup — 라디오는 그대로, 고른 카드는 옅은 강조 바탕', () => {
    const out = html(createElement(RadioGroup, { label: '배송', variant: 'card', options, defaultValue: 'a' }));
    expect(out.match(/type="radio"/g)).toHaveLength(2);
    expect(out).toContain('data-media="a"');
    expect(out).toContain('3,000원');
    const cards = [...out.matchAll(/<label[^>]*>/g)].map((m) => m[0]);
    expect(cards[0]).toContain('bg-accent-soft');
    expect(cards[1]).not.toContain('bg-accent-soft');
    // 왼쪽 막대로 고른 것을 보이지 않는다
    expect(out).not.toMatch(/border-l|inset_[0-9]+px_0_0/);
  });
  it('CheckboxGroup — 체크 상자 그대로, 고른 카드만 강조', () => {
    const out = html(createElement(CheckboxGroup, { label: '추가', variant: 'card', options, defaultValue: ['b'] }));
    expect(out.match(/type="checkbox"/g)).toHaveLength(2);
    const cards = [...out.matchAll(/<label[^>]*>/g)].map((m) => m[0]);
    expect(cards[0]).not.toContain('bg-accent-soft');
    expect(cards[1]).toContain('bg-accent-soft');
  });
  it('가로(horizontal) 카드는 칸 격자로 놓는다', () => {
    expect(html(createElement(RadioGroup, { label: '테마', variant: 'card', orientation: 'horizontal', options }))).toContain('grid');
  });
});

describe('#7 #30 Combobox freeText · 지울 수 있는 항목', () => {
  it('freeText — 목록에 없는 글자가 그대로 값으로 보인다', () => {
    const out = html(createElement(Combobox, { label: '이메일', freeText: true, options: [{ value: 'kim@naver.com', label: 'kim@naver.com' }], defaultValue: 'kim@' }));
    expect(out).toContain('value="kim@"');
  });
  it('removable 항목에는 지우기 단추 (누르는 곳은 목록 밖으로 포커스를 옮기지 않는다)', () => {
    const out = html(
      createElement(OptionList, {
        id: 'l',
        labelId: 'lb',
        open: true,
        inline: true,
        options: [
          { value: '강남역', label: '강남역', group: '최근 검색어', removable: true },
          { value: '홍대', label: '홍대', group: '인기 검색어' },
        ],
        active: -1,
        onChoose: noop,
        onActive: noop,
        onRemove: noop,
      }),
    );
    expect(out).toContain('aria-label="강남역 삭제"');
    expect(out).not.toContain('aria-label="홍대 삭제"');
    expect(out.match(/tabindex="-1"/g)?.length).toBe(1);
  });
});

describe('#31 DatePicker granularity', () => {
  const t = UI_TEXT.ko;
  it('weekStart — 그 주 일요일', () => expect(toISODate(weekStart(new Date(2026, 10, 27)))).toBe('2026-11-22'));
  it('formatPeriod — 단위마다 글자', () => {
    expect(formatPeriod('2026-11', 'month', t)).toBe('2026년 11월');
    expect(formatPeriod('2026', 'year', t)).toBe('2026년');
    expect(formatPeriod('2026-11-22', 'week', t)).toBe('2026년 11월 22일 ~ 11월 28일');
    expect(formatPeriod('2026-11-29', 'week', t)).toBe('2026년 11월 29일 ~ 12월 5일');
    expect(formatPeriod('2026-11-27', 'day', t)).toBe('2026년 11월 27일 (금)');
    expect(formatPeriod('', 'month', t)).toBe('');
  });
  it('periodMove — 월 칸 3열: ←→ 한 달, ↑↓ 석 달, PageUp·PageDown 한 해, Home·End 줄 처음·끝', () => {
    const d = new Date(2026, 4, 1); // 5월 (둘째 줄 가운데)
    const m = (k: string) => toISODate(periodMove(k, d, 'month')!).slice(0, 7);
    expect(m('ArrowLeft')).toBe('2026-04');
    expect(m('ArrowRight')).toBe('2026-06');
    expect(m('ArrowUp')).toBe('2026-02');
    expect(m('ArrowDown')).toBe('2026-08');
    expect(m('PageUp')).toBe('2025-05');
    expect(m('PageDown')).toBe('2027-05');
    expect(m('Home')).toBe('2026-04');
    expect(m('End')).toBe('2026-06');
    expect(periodMove('Enter', d, 'month')).toBeUndefined();
  });
  it('periodMove — 연 칸 3열 · 한 쪽 12해', () => {
    const d = new Date(2026, 0, 1); // 2016~2027 쪽의 2026 (넷째 줄 가운데)
    const y = (k: string) => periodMove(k, d, 'year')!.getFullYear();
    expect([y('ArrowLeft'), y('ArrowRight'), y('ArrowUp'), y('ArrowDown'), y('PageUp'), y('PageDown'), y('Home'), y('End')]).toEqual([2025, 2027, 2023, 2029, 2014, 2038, 2025, 2027]);
  });
  it('서버 그림 — 고른 값 · 빈 안내가 단위를 따른다', () => {
    expect(html(createElement(DatePicker, { label: '월', granularity: 'month', defaultValue: '2026-11' }))).toContain('2026년 11월');
    expect(html(createElement(DatePicker, { label: '연도', granularity: 'year', defaultValue: '2026', name: 'y' }))).toMatch(/2026년[\s\S]*<input type="hidden" name="y" value="2026"\/>/);
    expect(html(createElement(DatePicker, { label: '주', granularity: 'week', defaultValue: '2026-11-22' }))).toContain('2026년 11월 22일 ~ 11월 28일');
    expect(html(createElement(DatePicker, { label: '월', granularity: 'month' }))).toContain(t.monthPlaceholder);
  });
});

describe('#40 NumberStepper onRemove · loading', () => {
  it('가장 작을 때 − 대신 삭제 단추 (누를 수 있다)', () => {
    const out = html(createElement(NumberStepper, { label: '수량', defaultValue: 1, min: 1, onRemove: noop }));
    expect(out).toContain('lucide-trash');
    const btn = /<button[^>]*aria-label="삭제"[^>]*>/.exec(out)?.[0] ?? '';
    expect(btn).not.toBe('');
    expect(btn).not.toContain('disabled=""');
  });
  it('더 크면 − 그대로', () => {
    const out = html(createElement(NumberStepper, { label: '수량', defaultValue: 2, min: 1, onRemove: noop }));
    expect(out).not.toContain('lucide-trash');
    expect(out).toContain('lucide-minus');
  });
  it('loading — 값 자리에 기다림 표시, 단추는 잠근다', () => {
    const out = html(createElement(NumberStepper, { label: '수량', defaultValue: 2, loading: true }));
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('role="status"');
    expect(out.match(/<button[^>]*disabled=""/g)).toHaveLength(2);
  });
});

describe('Chip sm choice — 여백 18 로 체크 자리를 늘 잡아 두어 고르든 안 고르든 폭이 같다 (v-data 제보 · 리드 결정 B)', () => {
  it('sm 선택 칩은 여백 18(space 4.5), sm 필터 칩은 10 그대로, 고를 때 폭을 바꾸는 클래스가 없다', async () => {
    const { Chip } = await import('../src/inputs/Chip.tsx');
    const btn = (p: Record<string, unknown>) => /<button[^>]*>/.exec(html(createElement(Chip, p as never, '웹')))![0];
    const on = btn({ size: 'sm', selected: true });
    const off = btn({ size: 'sm' });
    expect(on).toContain('[--chip-padding-x:calc(var(--spacing)*4.5)]');
    expect(on.replace('aria-pressed="true"', '').replace(/bg-accent-soft[^"]*/, '')).not.toContain('pr-[');
    expect(off).toContain('[--chip-padding-x:calc(var(--spacing)*4.5)]');
    expect(btn({ size: 'sm', variant: 'filter' })).toContain('[--chip-padding-x:calc(var(--spacing)*2.5)]');
    expect(btn({ selected: true })).not.toContain('--chip-padding-x:');
  });
});
