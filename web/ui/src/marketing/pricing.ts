/**
 * 요금제 데이터와 계산 — 값은 Tenseigo 서비스의 요금표다(다른 서비스는 같은 모양의 자료를 직접 넘긴다).
 * 화면(PricingCard)은 이 계산만 쓰고 숫자를 직접 적지 않는다. iOS·Android 도 같은 표·같은 반올림을 쓴다.
 */
import { formatNumber } from '../lib/format.ts';

export type Billing = 'monthly' | 'yearly';

export interface Plan {
  id: string;
  name: string;
  /** 월간 결제 시 한 달 (원) */
  monthly: number;
  /** 연간 결제 시 한 번에 (원) */
  yearly: number;
  description: string;
  features: string[];
  recommended?: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: '무료',
    monthly: 0,
    yearly: 0,
    description: '중학교 1학년 1학기까지, 하루 장면 수 제한',
    features: ['인생 초반 (아기 → 중1 1학기)', '후리가나 · 한국어 발음', '계절 이벤트 미리보기'],
  },
  {
    id: 'plus',
    name: 'Plus',
    monthly: 12900,
    yearly: 99000,
    description: '모든 인생 단계와 장면, 광고 없이',
    features: ['전체 인생 단계 · 장면 무제한', '오프라인 학습', '상세 성적표 (통지표)', '기본 말하기 채점'],
    recommended: true,
  },
  {
    id: 'plusAi',
    name: 'Plus AI',
    monthly: 24900,
    yearly: 199000,
    description: '캐릭터와 정해진 대본 밖의 대화까지',
    features: ['Plus 의 모든 기능', '사쿠라와 LINE · 선배와 전화 (AI 자유 대화)', '음절별 발음 평가', '주인공을 내 목소리로'],
  },
];

/** 12900 → "12,900" */
export function formatWon(n: number): string {
  return formatNumber(n, { locale: 'ko-KR' });
}

/** 화면에 크게 보일 월 환산값과 실제로 결제되는 값 (연간은 한 번에) */
export function planPrice(plan: Plan, billing: Billing): { perMonth: number; billed: number } {
  if (billing === 'monthly') return { perMonth: plan.monthly, billed: plan.monthly };
  return { perMonth: Math.round(plan.yearly / 12), billed: plan.yearly };
}

/** 연간으로 바꾸면 아끼는 비율 (정수 %, 내림) */
export function yearlySavings(plan: Plan): number {
  if (plan.monthly === 0) return 0;
  return Math.floor((1 - plan.yearly / (plan.monthly * 12)) * 100);
}

export function maxYearlySavings(plans: Plan[]): number {
  return Math.max(0, ...plans.map(yearlySavings));
}
