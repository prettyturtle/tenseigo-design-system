// 개선 요청 #26(일본어 표현도 쌓기)이 넓힌 WordEntry 는 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전(0.10.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { List } from '../src/data-display/List.tsx';
import { WordEntry, WordPopover, type WordEntryProps } from '../src/learning/WordEntry.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (p: WordEntryProps) => renderToStaticMarkup(h(List, { children: h(WordEntry, p) }));
const play = () => {};
const ja = { word: '{今日|きょう}', meaning: '오늘' };
const sentence = { word: 'よろしくお{願|ねが}いします', meaning: '잘 부탁합니다' };
const en = { word: 'break the ice', meaning: '어색한 분위기를 깨다', lang: 'en' };
const badge = h('i', null, 'NEW');
const footer = h('span', { className: 'block' }, '팁');

describe('#26 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('일본어 — 칸 조합', () => {
    for (const base of [ja, sentence]) {
      expect(html(base)).toMatchSnapshot();
      expect(html({ ...base, pos: '명사' })).toMatchSnapshot();
      expect(html({ ...base, audioSrc: '/a.mp3' })).toMatchSnapshot();
      expect(html({ ...base, playing: 'normal', onPlayingChange: play })).toMatchSnapshot();
      expect(html({ ...base, firstScene: '입학식' })).toMatchSnapshot();
      expect(html({ ...base, pron: '[쿄오]' })).toMatchSnapshot();
      expect(html({ ...base, badge })).toMatchSnapshot();
      expect(html({ ...base, footer })).toMatchSnapshot();
      expect(html({ ...base, firstScene: '입학식', footer })).toMatchSnapshot();
      expect(html({ ...base, pos: '문장', audioSrc: '/a.mp3', firstScene: '입학식', pron: '[요로시쿠]', badge, footer, className: 'x' })).toMatchSnapshot();
    }
  });
  it('일본어 언어 표기(ja-JP · 빈 값)', () => {
    expect(html({ ...ja, pos: '명사', audioSrc: '/a.mp3', lang: 'ja-JP' })).toMatchSnapshot();
    expect(html({ ...ja, pos: '명사', audioSrc: '/a.mp3', lang: '' })).toMatchSnapshot();
  });
  it('일본어가 아닌 표현 — 칸 조합', () => {
    expect(html(en)).toMatchSnapshot();
    expect(html({ ...en, pos: '관용구' })).toMatchSnapshot();
    expect(html({ ...en, audioSrc: '/a.mp3' })).toMatchSnapshot();
    expect(html({ ...en, playing: 'slow', onPlayingChange: play })).toMatchSnapshot();
    expect(html({ ...en, pron: '[브레이크 디 아이스]' })).toMatchSnapshot();
    expect(html({ ...en, badge, pos: '관용구' })).toMatchSnapshot();
    expect(html({ ...en, firstScene: '회의', footer })).toMatchSnapshot();
    expect(html({ ...en, pos: '관용구', audioSrc: '/a.mp3', firstScene: '회의', pron: '[브레이크]', badge, footer, className: 'x' })).toMatchSnapshot();
  });
  it('일본어 화면', () => {
    const p = { ...ja, pos: '명사', audioSrc: '/a.mp3', firstScene: '입학식' };
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(WordEntry, p) }))).toMatchSnapshot();
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(WordEntry, { ...en, audioSrc: '/a.mp3' }) }))).toMatchSnapshot();
  });
  it('WordPopover', () => {
    expect(renderToStaticMarkup(h(WordPopover, { ...ja, pos: '명사', audioSrc: '/a.mp3', firstScene: '입학식' }))).toMatchSnapshot();
  });
});
