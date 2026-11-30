// WordEntry · WordPopover — 같은 어휘 자료를 목록 한 줄로, 문장 속 낱말에 붙은 팝오버로
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { List } from '../src/data-display/List.tsx';
import { plainWord, WordEntry, WordPopover } from '../src/learning/WordEntry.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const word = { word: '{今日|きょう}', meaning: '오늘', pos: '명사', audioSrc: '/kyou.mp3', firstScene: '입학식' };

describe('plainWord — 후리가나를 뺀 글자', () => {
  it('표기를 벗긴다', () => expect(plainWord('{今日|きょう}は')).toBe('今日は'));
  it('표기가 없으면 그대로', () => expect(plainWord('です')).toBe('です'));
});

describe('WordEntry — 목록 한 줄 (List 안에)', () => {
  const out = renderToStaticMarkup(h(List, { children: h(WordEntry, word) }));
  it('ListItem 한 줄', () => {
    expect(out).toContain('<li');
    expect(out).toContain('min-h-(--list-min-height)');
  });
  it('글자 · 후리가나 · 뜻 · 품사 · 처음 만난 장면', () => {
    expect(out).toContain('今日');
    expect(out).toContain('きょう');
    expect(out).toContain('오늘');
    expect(out).toContain('명사');
    expect(out).toContain('처음 만난 장면: 입학식');
  });
  it('발음 듣기 버튼의 이름', () => expect(out).toContain('aria-label="今日 듣기"'));
  it('없는 칸은 그리지 않는다', () => {
    const bare = renderToStaticMarkup(h(List, { children: h(WordEntry, { word: 'はい', meaning: '네' }) }));
    expect(bare).not.toContain('처음 만난 장면');
    expect(bare).not.toContain('<button');
  });
});

describe('WordPopover — 문장 속 낱말에 붙는다', () => {
  const out = renderToStaticMarkup(h(WordPopover, word));
  it('닫힌 낱말 버튼 — 대화상자를 여는 버튼', () => {
    expect(out).toContain('aria-haspopup="dialog"');
    expect(out).toContain('aria-expanded="false"');
    expect(out).toContain('aria-label="今日 뜻 보기"');
    expect(out).toContain('きょう');
  });
  it('닫혀 있을 때는 뜻을 그리지 않는다', () => expect(out).not.toContain('오늘'));
  it('일본어 화면', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(WordPopover, word) }));
    expect(ja).toContain('aria-label="今日の意味を見る"');
  });
});
