// 넓힌 부품 — TextField variant="ja" 의 romaji, RubyText 의 노래방 강조. 새 속성을 안 쓰면 그림이 예전과 글자 하나까지 같다
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TextField } from '../src/inputs/TextField.tsx';
import { RubyText, spokenCount } from '../src/learning/RubyText.tsx';
import { graphemes as libGraphemes } from '../src/lib/graphemes.ts';

const graphemes = (s: string) => libGraphemes(s, 'ja');

const html = (node: ReactNode) => renderToStaticMarkup(node as never);

describe('TextField romaji', () => {
  it('켜도 끄도 그림(마크업)은 같다 — 바꾸는 것은 입력 처리뿐', () => {
    const base = { label: '답', variant: 'ja' as const, defaultValue: 'うまれた', help: '도움말' };
    const off = html(createElement(TextField, base));
    expect(html(createElement(TextField, { ...base, romaji: false }))).toBe(off);
    expect(html(createElement(TextField, { ...base, romaji: true }))).toBe(off);
    expect(html(createElement(TextField, { ...base, romaji: 'katakana' }))).toBe(off);
  });
});

describe('RubyText 노래방 강조', () => {
  it('graphemes — 합친 글자(결합 문자·이모지)를 한 글자로', () => {
    expect(graphemes('がな')).toEqual(['が', 'な']);
    expect(graphemes('👍🏽です')).toHaveLength(3);
  });
  it('spokenCount — progress(0..1) 는 글자 수에 비례, 범위 밖은 자른다', () => {
    expect(spokenCount(10, { progress: 0 })).toBe(0);
    expect(spokenCount(10, { progress: 0.34 })).toBe(3);
    expect(spokenCount(10, { progress: 1 })).toBe(10);
    expect(spokenCount(10, { progress: 2 })).toBe(10);
    expect(spokenCount(10, { progress: -1 })).toBe(0);
  });
  it('spokenCount — timings(글자마다 시작 초) 와 currentTime', () => {
    const timings = [0, 0.2, 0.5, 0.9];
    expect(spokenCount(4, { timings, currentTime: 0 })).toBe(1);
    expect(spokenCount(4, { timings, currentTime: 0.6 })).toBe(3);
    expect(spokenCount(4, { timings, currentTime: 5 })).toBe(4);
    expect(spokenCount(4, { timings, currentTime: -1 })).toBe(0);
    expect(spokenCount(4, { timings })).toBe(0);
    expect(spokenCount(4, {})).toBeNull();
  });
  it('progress 를 주면 말한 글자에 data-spoken, 후리가나 낱말도 글자 단위로', () => {
    const out = html(createElement(RubyText, { progress: 0.5 }, '{今日|きょう}もね'));
    expect(out.match(/data-spoken=""/g)).toHaveLength(2);
    expect(out).toContain('きょう');
    // 낱말 상자(furi-w)는 그대로 하나 — 읽기가 글자마다 갈라지지 않는다
    expect(out.match(/furi-w/g)).toHaveLength(1);
  });
  it('timings 를 주면 currentTime 까지 말한 글자', () => {
    const out = html(createElement(RubyText, { timings: [0, 0.3, 0.6], currentTime: 0.4 }, 'あいう'));
    expect(out.match(/data-spoken=""/g)).toHaveLength(2);
  });
  it('안 쓰면 글자를 쪼개지 않는다', () => {
    const out = html(createElement(RubyText, null, '{今日|きょう}もね'));
    expect(out).not.toContain('data-spoken');
    expect(out).toContain('もね</span>');
  });
});
