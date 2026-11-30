import { describe, expect, it } from 'vitest';
import { armDelayMs, whenArmed } from '../src/learning/FeedbackSheet.tsx';

// 정답 시트가 올라오는 동안은 주요 버튼·바깥 누름을 받지 않는다 (두 번 누름으로 결과를 건너뛰지 않게)
describe('FeedbackSheet 누름 받기', () => {
  it('움직임이 있으면 motion.duration.slow 만큼 기다린다', () => expect(armDelayMs(false, 0.4)).toBe(400));
  it('동작 줄이기면 바로 받는다', () => expect(armDelayMs(true, 0.4)).toBe(0));
  it('받기 전에는 부르지 않는다', () => {
    const calls: string[] = [];
    whenArmed(false, (r: string) => calls.push(r))('outside');
    expect(calls).toEqual([]);
  });
  it('받은 뒤에는 인자 그대로 부른다', () => {
    const calls: string[] = [];
    whenArmed(true, (r: string) => calls.push(r))('outside');
    expect(calls).toEqual(['outside']);
  });
});
