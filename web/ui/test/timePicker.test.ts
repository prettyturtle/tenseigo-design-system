// TimePicker · WheelPicker — 시각 계산 · 바퀴 키보드 · 서버 그림
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { formatTimeLabel, parseTime, TimePicker, timeFromWheel, timeToWheel } from '../src/inputs/TimePicker.tsx';
import { WheelPicker, wheelIndexAt, wheelKeyTarget, wheelStep } from '../src/inputs/WheelPicker.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';

const html = (node: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(node);

describe('parseTime — HH:mm 만 받는다', () => {
  it('있는 시각', () => {
    expect(parseTime('07:05')).toEqual({ h: 7, m: 5 });
    expect(parseTime('23:59')).toEqual({ h: 23, m: 59 });
  });
  it('없는 시각 · 틀린 모양은 undefined', () => {
    for (const v of ['24:00', '12:60', '7:05', '0705', '', undefined]) expect(parseTime(v), String(v)).toBeUndefined();
  });
});

describe('formatTimeLabel — 사전의 틀로, 시간대 · Intl 없이', () => {
  it('12시간: 오전 12시는 자정, 오후 12시는 정오', () => {
    expect(formatTimeLabel('00:05', UI_TEXT.ko, 12)).toBe('오전 12:05');
    expect(formatTimeLabel('07:30', UI_TEXT.ko, 12)).toBe('오전 7:30');
    expect(formatTimeLabel('12:00', UI_TEXT.ko, 12)).toBe('오후 12:00');
    expect(formatTimeLabel('19:30', UI_TEXT.ko, 12)).toBe('오후 7:30');
  });
  it('24시간은 두 자리씩', () => expect(formatTimeLabel('07:05', UI_TEXT.ko, 24)).toBe('07:05'));
  it('일본어', () => expect(formatTimeLabel('19:30', UI_TEXT.ja, 12)).toBe('午後7:30'));
  it('모양이 틀리면 빈 글자', () => expect(formatTimeLabel('7:5', UI_TEXT.ko, 12)).toBe(''));
});

describe('timeToWheel · timeFromWheel — 바퀴 칸 값과 HH:mm', () => {
  it('12시간: 오전·오후 · 시 · 분', () => {
    expect(timeToWheel('19:30', 12, 5)).toEqual(['pm', '7', '30']);
    expect(timeToWheel('00:00', 12, 5)).toEqual(['am', '12', '0']);
    expect(timeToWheel('12:10', 12, 5)).toEqual(['pm', '12', '10']);
  });
  it('분 간격에 맞지 않는 분은 아래 칸으로', () => expect(timeToWheel('07:03', 12, 5)).toEqual(['am', '7', '0']));
  it('24시간: 시 · 분', () => expect(timeToWheel('07:05', 24, 1)).toEqual(['7', '5']));
  it('되돌리기', () => {
    expect(timeFromWheel(['pm', '12', '5'], 12)).toBe('12:05');
    expect(timeFromWheel(['am', '12', '0'], 12)).toBe('00:00');
    expect(timeFromWheel(['pm', '7', '30'], 12)).toBe('19:30');
    expect(timeFromWheel(['23', '55'], 24)).toBe('23:55');
  });
});

describe('WheelPicker 계산', () => {
  const opts = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B', disabled: true }, { value: 'c', label: 'C' }, { value: 'd', label: 'D' }];
  it('wheelKeyTarget — ↑ 다음 값 · ↓ 이전 값 (스핀 버튼 규칙), PageUp · PageDown 다섯 칸, Home · End', () => {
    expect(wheelKeyTarget('ArrowUp', 3, 60)).toBe(4);
    expect(wheelKeyTarget('ArrowDown', 3, 60)).toBe(2);
    expect(wheelKeyTarget('PageUp', 3, 60)).toBe(8);
    expect(wheelKeyTarget('PageDown', 3, 60)).toBe(0);
    expect(wheelKeyTarget('Home', 30, 60)).toBe(0);
    expect(wheelKeyTarget('End', 3, 60)).toBe(59);
    expect(wheelKeyTarget('ArrowUp', 59, 60)).toBe(59);
    expect(wheelKeyTarget('Tab', 3, 60)).toBeUndefined();
  });
  it('wheelStep — 비활성 칸은 건너뛰고, 그쪽에 없으면 반대쪽 가까운 칸', () => {
    expect(wheelStep(opts, 1, 1)).toBe(2);
    expect(wheelStep(opts, 1, -1)).toBe(0);
    expect(wheelStep([{ value: 'a', label: 'A' }, { value: 'b', label: 'B', disabled: true }], 1, 1)).toBe(0);
    expect(wheelStep(opts, 3, 1)).toBe(3);
  });
  it('wheelIndexAt — 굴린 거리를 가까운 칸 번호로', () => {
    expect(wheelIndexAt(0, 44, 10)).toBe(0);
    expect(wheelIndexAt(65, 44, 10)).toBe(1);
    expect(wheelIndexAt(67, 44, 10)).toBe(2);
    expect(wheelIndexAt(9999, 44, 10)).toBe(9);
    expect(wheelIndexAt(-20, 44, 10)).toBe(0);
  });
});

describe('WheelPicker 서버 그림', () => {
  it('열마다 spinbutton — 고른 칸의 글자를 valuetext 로 읽는다', () => {
    const out = html(
      createElement(WheelPicker, {
        label: '알림 시간',
        columns: [
          { id: 'h', label: '시', options: ['1', '2', '3'].map((v) => ({ value: v, label: v })) },
          { id: 'm', label: '분', options: ['00', '30'].map((v) => ({ value: v, label: v })) },
        ],
        defaultValue: ['2', '30'],
      }),
    );
    expect(out).toMatch(/role="group"[^>]*aria-label="알림 시간"/);
    const spins = [...out.matchAll(/<div[^>]*role="spinbutton"[^>]*>/g)].map((m) => m[0]);
    expect(spins).toHaveLength(2);
    expect(spins[0]).toContain('aria-label="시"');
    expect(spins[0]).toContain('aria-valuenow="1"');
    expect(spins[0]).toContain('aria-valuetext="2"');
    expect(spins[0]).toContain('aria-valuemax="2"');
    expect(spins[1]).toContain('aria-valuetext="30"');
    expect(spins[0]).toContain('tabindex="0"');
  });
});

describe('TimePicker 서버 그림', () => {
  const RealDate = Date;
  afterEach(() => {
    globalThis.Date = RealDate;
  });
  it('값이 없으면 안내 글자, 지금 시각을 읽지 않는다', () => {
    globalThis.Date = class extends RealDate {
      constructor(...a: unknown[]) {
        if (a.length === 0) throw new Error('render-time new Date()');
        super(...(a as [number]));
      }
      static now(): number {
        throw new Error('render-time Date.now()');
      }
    } as DateConstructor;
    const out = html(createElement(TimePicker, { label: '알림 시간' }));
    expect(out).toContain('시간을 선택해 주세요');
    expect(out).toMatch(/aria-haspopup="dialog"/);
  });
  it('값은 화면 언어의 시각 글자로, 폼에는 HH:mm', () => {
    expect(html(createElement(TimePicker, { label: '알림 시간', defaultValue: '19:30', name: 'at' }))).toContain('오후 7:30');
    expect(html(createElement(TimePicker, { label: '알림 시간', defaultValue: '19:30', name: 'at' }))).toContain('<input type="hidden" name="at" value="19:30"/>');
    expect(html(createElement(UiTextProvider, { locale: 'ja', children: createElement(TimePicker, { label: '通知', defaultValue: '07:05' }) }))).toContain('午前7:05');
    expect(html(createElement(TimePicker, { label: '알림 시간', defaultValue: '07:05', hourCycle: 24 }))).toContain('07:05');
  });
});
