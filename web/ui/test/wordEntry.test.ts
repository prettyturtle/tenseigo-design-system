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

describe('WordEntry lang — 일본어가 아닌 표현 (이슈 #14)', () => {
  const sentence = "I'd have to check with my team before I could commit to that.";
  const en = { word: sentence, meaning: '팀과 확인해 봐야 약속할 수 있을 것 같아요.', pos: '문장', audioSrc: '/s.mp3', lang: 'en' };
  const out = renderToStaticMarkup(h(List, { children: h(WordEntry, en) }));
  it('표현 칸에 그 언어를 단다 — 일본어 글꼴 · 줄 높이를 쓰지 않는다', () => {
    expect(out).toContain('lang="en"');
    expect(out).not.toContain('lang="ja"');
    expect(out).not.toMatch(/class="[^"]*\bjp\b/);
    expect(out).not.toContain('text-ja-line');
  });
  it('쌓인 모양 — 표현이 앞 칸이 아니라 글 칸 맨 위, 그 아래 뜻', () => {
    expect(out).not.toContain('shrink-0 items-center py-3 pl-4');
    const at = out.indexOf('lang="en"');
    expect(at).toBeGreaterThan(-1);
    expect(out.indexOf('팀과 확인해')).toBeGreaterThan(at);
  });
  it('좁은 폰에서 글 칸 폭을 지킨다 — 표시 · 품사는 표현 위 한 줄, 뒤 칸에는 듣기만', () => {
    const b = renderToStaticMarkup(h(WordEntry, { ...en, badge: h('i', null, 'NEW') }));
    const marks = b.indexOf('NEW');
    expect(marks).toBeGreaterThan(-1);
    expect(b.indexOf('문장')).toBeGreaterThan(marks);
    expect(b.indexOf('lang="en"')).toBeGreaterThan(b.indexOf('문장'));
    const trailing = b.slice(b.indexOf('flex shrink-0 items-center text-body text-text-muted'));
    expect(trailing).toContain('<button');
    expect(trailing).not.toContain('NEW');
    expect(trailing).not.toContain('문장');
  });
  it('듣기가 없으면 뒤 칸을 그리지 않는다', () => {
    const bare = renderToStaticMarkup(h(WordEntry, { word: 'hello', meaning: '안녕', pos: '감탄사', lang: 'en' }));
    expect(bare).not.toContain('flex shrink-0 items-center text-body text-text-muted');
  });
  it('긴 낱말은 칸 안에서 끊는다', () => expect(out).toMatch(/lang="en" class="[^"]*wrap-break-word/));
  it('후리가나 표기를 읽지 않는다 — { | } 도 글자 그대로', () => {
    const braces = renderToStaticMarkup(h(WordEntry, { word: 'use {a|b} here', meaning: '중괄호', lang: 'en', onPlayingChange: () => {} }));
    expect(braces).toContain('use {a|b} here');
    expect(braces).not.toContain('furi-r');
  });
  it('듣기 버튼 이름은 일본어 줄과 같은 aria-label 문구 — 표현은 글자 그대로', () => {
    expect(out).toContain(`aria-label="${sentence.replace("'", '&#x27;')} 듣기"`);
    expect(out).not.toContain('aria-labelledby');
    const braces = renderToStaticMarkup(h(WordEntry, { word: 'use {a|b} here', meaning: '중괄호', lang: 'en', onPlayingChange: () => {} }));
    expect(braces).toContain('aria-label="use {a|b} here 듣기"');
  });
  it('일본어 화면이면 「…を聞く」', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(WordEntry, en) }));
    expect(ja).toContain('commit to that.を聞く"');
  });
  it('발음 줄은 표현 아래', () => {
    const p = renderToStaticMarkup(h(WordEntry, { word: 'break the ice', meaning: '어색함을 깨다', pron: '[브레이크 디 아이스]', lang: 'en' }));
    expect(p.indexOf('[브레이크 디 아이스]')).toBeGreaterThan(p.indexOf('break the ice'));
    expect(p.indexOf('[브레이크 디 아이스]')).toBeLessThan(p.indexOf('어색함을 깨다'));
    expect(p).toContain('class="pron"');
  });
  it('일본어(ja · ja-JP · JA)와 빈 값은 기본과 같다', () => {
    const base = renderToStaticMarkup(h(WordEntry, word));
    for (const lang of ['ja', 'ja-JP', 'JA', '']) expect(renderToStaticMarkup(h(WordEntry, { ...word, lang }))).toBe(base);
  });
});
