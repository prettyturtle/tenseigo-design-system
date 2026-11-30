// 움직임 · 몸짓 상수 — 흔들림(DESIGN.md 4장 「오답」 · 「입력 오류」)과 밀기 판정 거리(space.2)를 한 곳에서
import { describe, expect, it } from 'vitest';
import { SLOP } from '../src/lib/gesture.ts';
import { shakeKeyframes } from '../src/lib/motion.ts';

describe('shakeKeyframes', () => {
  it('오답 — 좌우로 4px 두 번 (TextField · KanaCard · AnswerLine · MatchPairs · ChoiceCard 의 옛 값)', () => expect(shakeKeyframes.wrong).toEqual([0, -4, 4, -4, 4, 0]));
  it('입력 오류 — 6 → 5 → 3 → 2px 잦아드는 한 번 (TextField 의 옛 값)', () => expect(shakeKeyframes.inputError).toEqual([0, -6, 5, -3, 2, 0]));
});

describe('SLOP', () => {
  it('PullToRefresh · SwipeActions 의 옛 값 8 (space.2)', () => expect(SLOP).toBe(8));
});
