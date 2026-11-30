// 중복 정리(2026-11-27) — 같은 껍데기로 합친 학습·도장 부품은 서버 그림이 합치기 전과 같아야 한다.
// 스냅숏은 합치기 전에 찍어 두었다. 클래스는 순서만 바뀌어도 같은 모양이라 정렬해서 견준다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CharacterCard } from '../src/learning/CharacterCard.tsx';
import { ChoiceCard } from '../src/learning/ChoiceCard.tsx';
import { DailySchedule } from '../src/learning/DailySchedule.tsx';
import { KanaCard } from '../src/learning/KanaCard.tsx';
import { MatchPairs } from '../src/learning/MatchPairs.tsx';
import { SpeakerBubble } from '../src/learning/SpeakerBubble.tsx';
import { SpeechResult } from '../src/learning/SpeechResult.tsx';
import { StickerSlot } from '../src/learning/StickerBook.tsx';
import { WordEntry, WordPopover } from '../src/learning/WordEntry.tsx';
import { WordTile } from '../src/learning/WordTile.tsx';
import { RadioTaisoCard } from '../src/stamps/RadioTaisoCard.tsx';

const sortClasses = (s: string) => s.replace(/class="([^"]*)"/g, (_, c: string) => `class="${c.split(/\s+/).filter(Boolean).sort().join(' ')}"`);
const html = (node: ReactNode) => sortClasses(renderToStaticMarkup(node as never));
const noop = () => {};

describe('중복 정리 — 합친 껍데기는 그림이 그대로다 (서버 그림)', () => {
  it('ChoiceCard 상태 다섯 · 소리 먼저 · 얼굴', () => {
    for (const state of ['idle', 'selected', 'correct', 'wrong', 'dim'] as const) expect(html(h(ChoiceCard, { index: 2, text: '{猫|ねこ}', pron: '네코', meaning: '고양이', state, onSelect: noop }))).toMatchSnapshot();
    expect(html(h(ChoiceCard, { index: 1, text: 'はい', pron: '하이', emphasis: 'sound', avatar: h('i', null, 'A'), className: 'x' }))).toMatchSnapshot();
    expect(html(h(ChoiceCard, { meaning: '네', disabled: true }))).toMatchSnapshot();
  });
  it('KanaCard 버튼 · 그림 카드 · 긴 낱말', () => {
    for (const state of ['idle', 'selected', 'correct', 'wrong', 'dim'] as const) expect(html(h(KanaCard, { kana: 'か', index: 1, state, onSelect: noop }))).toMatchSnapshot();
    expect(html(h(KanaCard, { kana: 'きゃ', readonly: true, label: '문제' }))).toMatchSnapshot();
    expect(html(h(KanaCard, { kana: 'ありがとうございます', index: 3 }))).toMatchSnapshot();
  });
  it('MatchPairs 처음 · 일부 맞힘', () => {
    const pairs = [
      { id: 'a', word: '{猫|ねこ}', pron: '네코', meaning: '고양이' },
      { id: 'b', word: '{犬|いぬ}', meaning: '개' },
      { id: 'c', word: 'はな', meaning: '꽃' },
    ];
    expect(html(h(MatchPairs, { pairs }))).toMatchSnapshot();
    expect(html(h(MatchPairs, { pairs, seed: 3, defaultMatched: ['b'], disabled: true }))).toMatchSnapshot();
  });
  it('DailySchedule · RadioTaisoCard 머리 칸', () => {
    const slots = [
      { id: 'morning', done: true },
      { id: 'class', done: false, hint: '장면 1/2' },
      { id: 'after', done: false },
    ];
    expect(html(h(DailySchedule, { slots }))).toMatchSnapshot();
    expect(html(h(DailySchedule, { slots: slots.map((s) => ({ ...s, done: true })), latest: 'after', onSelect: noop, title: '오늘', className: 'x' }))).toMatchSnapshot();
    const days = [1, 2, 3].map((d) => ({ label: String(d), date: `7월 ${d}일`, stamped: d < 3, weekend: d === 2 }));
    expect(html(h(RadioTaisoCard, { days, owner: '하루' }))).toMatchSnapshot();
    expect(html(h(RadioTaisoCard, { days: days.map((d) => ({ ...d, stamped: true })), latest: 2, stamp: 'shusseki' }))).toMatchSnapshot();
  });
  it('CharacterCard · StickerSlot 잠김 · 해금 (새 표시 없이)', () => {
    expect(html(h(CharacterCard, { name: '하루', image: '/h.png', unlocked: false, hint: '4월에 만나요' }))).toMatchSnapshot();
    expect(html(h(CharacterCard, { name: '하루', nameJa: '晴', role: '배구부', image: '/h.png', unlocked: true, bond: 3, onPress: noop }))).toMatchSnapshot();
    expect(html(h(CharacterCard, { name: '하루', image: '/h.png', unlocked: true, selected: true, selectedAs: 'current', tabIndex: -1 }))).toMatchSnapshot();
    expect(html(h(CharacterCard, { name: '하루', image: '/h.png', unlocked: true, loading: true, selected: false }))).toMatchSnapshot();
    expect(html(h(StickerSlot, { name: '첫 반말', art: '/s.png', earned: false, hint: '7일 연속' }))).toMatchSnapshot();
    expect(html(h(StickerSlot, { name: '첫 반말', art: '/s.png', earned: true, year: 2026, season: 'spring' }))).toMatchSnapshot();
    expect(html(h(StickerSlot, { name: '그림', art: h('b', null, '★'), earned: false }))).toMatchSnapshot();
    expect(html(h(StickerSlot, { name: '그림', art: h('b', null, '★'), earned: true, onPress: noop, className: 'x' }))).toMatchSnapshot();
  });
  it('WordTile · SpeechResult 채점 칠', () => {
    for (const state of ['idle', 'correct', 'wrong'] as const) expect(html(h(WordTile, { text: '{私|わたし}は', pron: '와타시와', state }))).toMatchSnapshot();
    expect(html(h(SpeechResult, { words: [{ text: '{私|わたし}', judge: 'correct' }, { text: 'は', judge: 'close' }, { text: 'ねこ', judge: 'wrong' }, { text: 'です' }] }))).toMatchSnapshot();
  });
  it('SpeakerBubble — plain · quote 없이 그리면 그대로 (2026-11-27 덧붙이기 전 기준)', () => {
    expect(html(h(SpeakerBubble, { name: '다나카 선생님', role: '담임', avatarText: '田', tone: 'neutral', line: '{今日|きょう}はどう？', pron: '[쿄-와 도-?]', meaning: '오늘은 어때?' }))).toMatchSnapshot();
    expect(html(h(SpeakerBubble, { name: '나', side: 'me', line: 'はい', pron: '[하이]', emphasis: 'sound', revealable: false, progress: 0.5 }))).toMatchSnapshot();
  });
  it('WordEntry · WordPopover — 새 속성 없이 그리면 그대로 (2026-11-27 덧붙이기 전 기준)', () => {
    const word = { word: '{今日|きょう}', meaning: '오늘', pos: '명사', audioSrc: '/kyou.mp3', firstScene: '입학식' };
    expect(html(h(WordEntry, word))).toMatchSnapshot();
    expect(html(h(WordEntry, { word: 'はい', meaning: '네' }))).toMatchSnapshot();
    expect(html(h(WordPopover, { ...word, defaultOpen: true }))).toMatchSnapshot();
  });
});

