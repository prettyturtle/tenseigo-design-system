// TypewriterText — 대사가 한 글자씩 나타난다. 글자 단위(그림 글자·합친 가나)를 깨지 않고, 서버 그림은 전부, 화면 읽기는 처음부터 전부
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { graphemes as splitGraphemes } from '../src/lib/graphemes.ts';
import { revealSegments, TYPEWRITER_SPEED, TypewriterText, typewriterUnits } from '../src/learning/TypewriterText.tsx';

describe('splitGraphemes — 보이는 글자 하나가 한 칸', () => {
  it('가나는 한 글자씩', () => expect(splitGraphemes('がっこう', 'ja')).toEqual(['が', 'っ', 'こ', 'う']));
  it('합친 탁점(か + ゛)은 한 칸', () => expect(splitGraphemes('がい', 'ja')).toEqual(['が', 'い']));
  it('서로게이트 한자(𠮷)와 이은 그림 글자는 한 칸', () => {
    expect(splitGraphemes('𠮷野', 'ja')).toEqual(['𠮷', '野']);
    expect(splitGraphemes('👨‍👩‍👧!', 'ko')).toHaveLength(2);
  });
  it('빈 글은 빈 배열', () => expect(splitGraphemes('', 'ko')).toEqual([]));
});

describe('typewriterUnits · revealSegments — 후리가나 조각은 통째로 한 칸', () => {
  const segs = [{ text: '今日', reading: 'きょう' }, { text: 'はいい' }];
  it('칸 수', () => expect(typewriterUnits(segs, 'ja')).toBe(4));
  it('0 칸이면 모두 숨김', () =>
    expect(revealSegments(segs, 0, 'ja')).toEqual([
      { text: '今日', reading: 'きょう', visible: '', hidden: '今日' },
      { text: 'はいい', visible: '', hidden: 'はいい' },
    ]));
  it('1 칸이면 후리가나 조각 전체', () => expect(revealSegments(segs, 1, 'ja')[0]).toMatchObject({ visible: '今日', hidden: '' }));
  it('보통 글 조각은 중간에서 나뉜다', () => expect(revealSegments(segs, 3, 'ja')[1]).toEqual({ text: 'はいい', visible: 'はい', hidden: 'い' }));
  it('넘치면 전부', () => expect(revealSegments(segs, 99, 'ja').every((s) => s.hidden === '')).toBe(true));
});

describe('기본 속도는 움직임 토큰에서 — 한 칸에 motion.duration.instant', () => {
  it('80ms 한 칸 = 초당 12.5칸', () => expect(TYPEWRITER_SPEED).toBe(12.5));
});

describe('서버 그림', () => {
  const out = renderToStaticMarkup(h(TypewriterText, { children: '{今日|きょう}はいい{天気|てんき}' }));
  it('처음 그림은 전부 보인다 (화면이 뜬 뒤에 지우고 시작한다)', () => {
    expect(out).not.toContain('invisible');
    expect(out).toContain('きょう');
  });
  it('화면 읽기에는 전부를 한 번에 — 움직이는 사본은 숨긴다', () => {
    expect(out).toContain('<span class="sr-only">今日はいい天気</span>');
    expect(out).toContain('aria-hidden="true"');
    expect(out).not.toContain('aria-live');
  });
  it('움직일 때만 키보드로 닿는다 (Enter · Space 로 끝까지)', () => {
    expect(out).toContain('tabindex="0"');
    expect(renderToStaticMarkup(h(TypewriterText, { children: 'こんにちは', animate: false }))).not.toContain('tabindex');
  });
  it('한국어 해설은 lang="ko"', () => expect(renderToStaticMarkup(h(TypewriterText, { children: '다음 날 아침', lang: 'ko' }))).toContain('lang="ko"'));
});
