// 숫자 · 돈 · 비율 — 언어(와 통화)를 꼭 받는다. 실행 환경의 기본 언어에 기대지 않는다
import { describe, expect, it } from 'vitest';
import { formatMoney, formatNumber, formatPercent } from '../src/lib/format.ts';
import { formatWon, PLANS, planPrice } from '../src/marketing/pricing.ts';

describe('formatNumber', () => {
  it('언어마다 자릿수 구분', () => {
    expect(formatNumber(12900, { locale: 'ko-KR' })).toBe('12,900');
    expect(formatNumber(12900, { locale: 'ja-JP' })).toBe('12,900');
    expect(formatNumber(12900, { locale: 'de-DE' })).toBe('12.900');
    expect(formatNumber(1234.5, { locale: 'ko-KR', maximumFractionDigits: 0 })).toBe('1,235');
  });
  it('언어를 빠뜨리면 기기 언어로 넘어가지 않고 멈춘다', () => {
    expect(() => formatNumber(1, {} as never)).toThrow();
    expect(() => formatNumber(1, { locale: '' })).toThrow();
  });
});

describe('formatMoney', () => {
  it('통화 기호와 그 통화의 소수 자리', () => {
    expect(formatMoney(12900, { locale: 'ko-KR', currency: 'KRW' })).toBe(new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(12900));
    expect(formatMoney(12900, { locale: 'ko-KR', currency: 'KRW' })).toMatch(/12,900/);
    expect(formatMoney(1290, { locale: 'ja-JP', currency: 'JPY' })).toMatch(/1,290/);
    expect(formatMoney(9.9, { locale: 'en-US', currency: 'USD' })).toBe('$9.90');
  });
  it('통화를 빠뜨리면 멈춘다', () => expect(() => formatMoney(1, { locale: 'ko-KR' } as never)).toThrow());
  it('minor — 통화의 소수 자리만큼 나눈다', () => {
    expect(formatMoney(990, { locale: 'en-US', currency: 'USD', minor: true })).toBe('$9.90');
    expect(formatMoney(12900, { locale: 'ko-KR', currency: 'KRW', minor: true })).toBe(formatMoney(12900, { locale: 'ko-KR', currency: 'KRW' }));
    expect(formatMoney(1290, { locale: 'ja-JP', currency: 'JPY', minor: true })).toBe(formatMoney(1290, { locale: 'ja-JP', currency: 'JPY' }));
  });
  it("display: 'suffix' — 숫자 뒤에 사전의 단위", () => {
    expect(formatMoney(12900, { locale: 'ko-KR', currency: 'KRW', display: 'suffix' })).toBe('12,900원');
    expect(formatMoney(1290, { locale: 'ja-JP', currency: 'JPY', display: 'suffix' })).toBe('1,290円');
    expect(formatMoney(990, { locale: 'ko-KR', currency: 'USD', display: 'suffix', minor: true })).toBe('9.90달러');
    expect(formatMoney(12900, { locale: 'ja-JP', currency: 'KRW', display: 'suffix' })).toBe('12,900ウォン');
  });
  it('사전이 없는 언어 · 통화는 기호 표기로 둔다', () => {
    expect(formatMoney(9.9, { locale: 'en-US', currency: 'USD', display: 'suffix' })).toBe('$9.90');
    expect(formatMoney(5, { locale: 'ko-KR', currency: 'EUR', display: 'suffix' })).toBe(formatMoney(5, { locale: 'ko-KR', currency: 'EUR' }));
  });
});

describe('formatPercent — 비율(0.23)을 받는다', () => {
  it('정수 % 가 기본', () => {
    expect(formatPercent(0.23, { locale: 'ko-KR' })).toBe('23%');
    expect(formatPercent(0.234, { locale: 'ko-KR', maximumFractionDigits: 1 })).toBe('23.4%');
  });
});

describe('pricing.formatWon 은 옮긴 뒤에도 글자 하나 다르지 않다', () => {
  const before = new Intl.NumberFormat('ko-KR');
  const values = [0, 1, 999, 1000, 8250, 12900, 16592, 24900, 99000, 199000, 1234567.891, -5000, ...PLANS.flatMap((p) => [planPrice(p, 'monthly').perMonth, planPrice(p, 'yearly').perMonth, p.yearly])];
  for (const n of values) it(String(n), () => expect(formatWon(n)).toBe(before.format(n)));
});
