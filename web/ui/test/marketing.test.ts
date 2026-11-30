import { describe, expect, it } from 'vitest';
import { formatWon, maxYearlySavings, PLANS, planPrice, yearlySavings } from '../src/marketing/pricing.ts';

describe('요금 (Tenseigo 요금표)', () => {
  it('요금표 값', () => {
    expect(PLANS.map((p) => [p.id, p.monthly, p.yearly])).toEqual([
      ['free', 0, 0],
      ['plus', 12900, 99000],
      ['plusAi', 24900, 199000],
    ]);
  });
  it('원 단위 쉼표', () => {
    expect(formatWon(0)).toBe('0');
    expect(formatWon(12900)).toBe('12,900');
    expect(formatWon(199000)).toBe('199,000');
  });
  it('월간은 월 가격 그대로', () => expect(planPrice(PLANS[1]!, 'monthly')).toEqual({ perMonth: 12900, billed: 12900 }));
  it('연간은 한 번에 내는 값과 월 환산값 (반올림)', () => {
    expect(planPrice(PLANS[1]!, 'yearly')).toEqual({ perMonth: 8250, billed: 99000 });
    expect(planPrice(PLANS[2]!, 'yearly')).toEqual({ perMonth: 16583, billed: 199000 });
    expect(planPrice(PLANS[0]!, 'yearly')).toEqual({ perMonth: 0, billed: 0 });
  });
  it('연간 할인율 (정수 %)', () => {
    expect(yearlySavings(PLANS[1]!)).toBe(36);
    expect(yearlySavings(PLANS[2]!)).toBe(33);
    expect(yearlySavings(PLANS[0]!)).toBe(0);
    expect(maxYearlySavings(PLANS)).toBe(36);
  });
});
