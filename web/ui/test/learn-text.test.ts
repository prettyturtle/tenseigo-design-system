// 학습 부품 리뷰 반영(2026-11-16): 진행 점의 「채점 안 함」, △ 는 정답 색, 기본 문구는 화면 언어, 시간표 칸의 요일 생략·label
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AnswerLine } from '../src/learning/AnswerLine.tsx';
import { ChoiceCard } from '../src/learning/ChoiceCard.tsx';
import { ProgressDots } from '../src/learning/ProgressDots.tsx';
import { TimelineSlot } from '../src/learning/TimelineSlot.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (n: ReactNode) => renderToStaticMarkup(n as never);
const ja = (n: ReturnType<typeof h>) => html(h(UiTextProvider, { locale: 'ja', children: n }));

describe('ProgressDots', () => {
  it('neutral(건너뜀·채점 없음)은 맞힘으로 세지 않고 속이 빈 점', () => {
    const out = html(h(ProgressDots, { total: 4, current: 3, results: ['correct', 'neutral', 'wrong'] }));
    expect(out).toContain('맞힘 1 · 틀림 1 · 채점 안 함 1');
    expect(out).toMatch(/data-result="neutral"[^>]*class="[^"]*inset_0_0_0_1.5px_var\(--color-border-strong\)/);
  });
  it('△ 점은 정답 색(朱)', () => {
    expect(html(h(ProgressDots, { total: 2, current: 1, results: ['partial'] }))).toMatch(/data-result="partial"[^>]*class="[^"]*bg-correct/);
  });
  it('일본어 화면이면 일본어로', () => {
    expect(ja(h(ProgressDots, { total: 3, current: 2, results: ['correct', 'wrong'] }))).toContain('3問中3問目 · 正解 1 · 不正解 1');
  });
});

describe('기본 문구가 화면 언어를 따른다', () => {
  it('AnswerLine · ChoiceCard', () => {
    const line = ja(h(AnswerLine, { tiles: [{ id: 'a', text: 'わあ' }], value: [], onChange: () => {} }));
    expect(line).toContain('aria-label="答えの列"');
    expect(line).not.toMatch(/[가-힣]/);
    expect(ja(h(ChoiceCard, { index: 1, meaning: 'x', state: 'correct' }))).toContain('選択肢 1');
  });
});

describe('TimelineSlot', () => {
  it('요일이 없으면 날짜 두 줄, label 이 읽어 주는 이름을 이긴다', () => {
    const out = html(h(TimelineSlot, { state: 'open', month: '4月', day: 2, title: '태어난 날', label: 'Apr 2, Born' }));
    expect(out).toContain('aria-label="Apr 2, Born"');
    expect(out.match(/<small/g)?.length).toBe(1);
  });
  it('기본 이름은 화면 언어의 날짜', () => {
    expect(ja(h(TimelineSlot, { state: 'locked', month: '4月', day: 20, title: 'お花見' }))).toContain('aria-label="4月20日, お花見, ロック中"');
  });
});
