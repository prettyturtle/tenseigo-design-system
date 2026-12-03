// 개선 요청 #6 · #7 · #8 — AudioButton 천천히 글자는 사전을 따르고, ChatComposer 는 앱이 칸에 포커스를 줄 수 있고, Flashcard 는 밀기 전 방향 안내를 켤 수 있다
import { createElement as h, createRef, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AudioButton } from '../src/learning/AudioButton.tsx';
import { ChatComposer, shouldAutoFocus } from '../src/learning/ChatComposer.tsx';
import { Flashcard } from '../src/learning/Flashcard.tsx';
import { ThemeProvider } from '../src/theme/ThemeProvider.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const noop = () => {};
const html = (el: ReactElement) => renderToStaticMarkup(el);
const inLocale = (locale: string, el: ReactElement, messages?: Parameters<typeof UiTextProvider>[0]['messages']) => html(h(UiTextProvider, { locale, messages, children: el }));
/** 천천히 버튼(aria-pressed 가 있는 두 번째 버튼)의 여는 태그와 글자 */
const slowButton = (out: string) => {
  const m = [...out.matchAll(/<button([^>]*)>([^<]*)<\/button>/g)].find((b) => b[1]!.includes('aria-label="천천히 듣기"') || b[1]!.includes('aria-label="ゆっくり聞く"') || b[1]!.includes('aria-label="Listen slowly"'));
  if (!m) throw new Error('천천히 버튼이 없다');
  return { attrs: m[1]!, text: m[2]! };
};

describe('#6 AudioButton — 천천히 글자는 사전 언어를 따른다', () => {
  it('기본(한국어) — 「천천히」, lang="ko", 일본어 글꼴 없음', () => {
    const b = slowButton(html(h(AudioButton, {})));
    expect(b.text).toBe('천천히');
    expect(b.attrs).toContain('lang="ko"');
    expect(b.attrs).not.toMatch(/class="[^"]*\bjp\b/);
  });
  it('일본어 화면 — 「ゆっくり」, lang="ja", 일본어 글꼴', () => {
    const b = slowButton(inLocale('ja', h(AudioButton, {})));
    expect(b.text).toBe('ゆっくり');
    expect(b.attrs).toContain('lang="ja"');
    expect(b.attrs).toContain('aria-label="ゆっくり聞く"');
    expect(b.attrs).toMatch(/class="[^"]*\bjp\b/);
  });
  it('사전에 없는 언어 — 앱이 넘긴 문구와 그 언어 태그', () => {
    const b = slowButton(inLocale('en-US', h(AudioButton, {}), { learn: { audioSlow: 'Slow', listenSlow: 'Listen slowly' } }));
    expect(b.text).toBe('Slow');
    expect(b.attrs).toContain('lang="en-US"');
  });
  it('사전에 없는 언어인데 문구를 넘기지 않았으면 — 바탕 사전 글자와 그 사전 언어 (en-US 에 「천천히」 lang=en-US 가 붙지 않는다)', () => {
    const b = slowButton(inLocale('en-US', h(AudioButton, {})));
    expect(b.text).toBe('천천히');
    expect(b.attrs).toContain('lang="ko"');
  });
  it('한국어 화면에서 「ゆっくり」로 덮으면 lang="ja" · 일본어 글꼴', () => {
    const b = slowButton(inLocale('ko', h(AudioButton, {}), { learn: { audioSlow: 'ゆっくり' } }));
    expect(b.text).toBe('ゆっくり');
    expect(b.attrs).toContain('lang="ja"');
    expect(b.attrs).toMatch(/class="[^"]*\bjp\b/);
  });
  it('slow={false} 면 천천히 버튼이 없다 (그대로)', () => {
    expect(html(h(AudioButton, { slow: false }))).not.toContain('천천히');
  });
});

describe('#7 ChatComposer — 입력칸 ref · autoFocus', () => {
  const body = { tagName: 'BODY' } as unknown as Element;
  const field = { tagName: 'TEXTAREA' } as unknown as Element;
  const other = { tagName: 'BUTTON' } as unknown as Element;
  it('포커스가 아무 데도 없거나 칸에 있을 때만 칸으로 — 처음 뜰 때도, 칸이 다시 켜질 때도 (꺼지며 잃은 것)', () => {
    expect(shouldAutoFocus(false, body, body, field)).toBe(true);
    expect(shouldAutoFocus(false, null, body, field)).toBe(true);
    expect(shouldAutoFocus(false, field, body, field)).toBe(true);
  });
  it('꺼져 있으면 주지 않는다', () => {
    expect(shouldAutoFocus(true, body, body, field)).toBe(false);
  });
  it('이미 다른 칸 · 버튼에 있는 포커스는 처음에도 가져오지 않는다 (브라우저 기본 autofocus 와 같음)', () => {
    expect(shouldAutoFocus(false, other, body, field)).toBe(false);
  });
  it('꺼진 채 뜬 뒤 켜질 때 — 사용자가 옮긴 포커스는 그대로, 아무 데도 없으면 칸으로', () => {
    expect(shouldAutoFocus(true, body, body, field)).toBe(false);
    expect(shouldAutoFocus(false, other, body, field)).toBe(false);
    expect(shouldAutoFocus(false, body, body, field)).toBe(true);
  });
  it('서버 그림에 autofocus 속성이 없다 (포커스는 화면이 뜬 뒤 effect 에서) · 기본 모양 그대로', () => {
    const plain = html(h(ChatComposer, { onSend: noop }));
    const auto = html(h(ChatComposer, { onSend: noop, autoFocus: true, ref: createRef<HTMLTextAreaElement>() }));
    expect(auto).not.toMatch(/autofocus/i);
    expect(auto).toBe(plain);
  });
});

describe('#8 Flashcard — 밀기 전 방향 안내 swipeHint', () => {
  const card = { word: '{先輩|せんぱい}', meaning: '선배', flipped: false, onFlippedChange: noop, onAnswer: noop };
  const hintRow = (out: string) => out.match(/<div aria-hidden="true" data-swipe-hint="true"[^>]*>.*?<\/div>/)?.[0];
  it('기본은 꺼짐 — 지금 모양 그대로', () => {
    expect(html(h(Flashcard, card))).not.toContain('data-swipe-hint');
  });
  it('켜면 쉬는 상태에서 왼쪽 「다시」 · 오른쪽 「알아요」, 화살표와 함께 · 장식이라 읽지 않는다', () => {
    const row = hintRow(html(h(Flashcard, { ...card, swipeHint: true })));
    expect(row).toBeDefined();
    const again = row!.indexOf('다시');
    const known = row!.indexOf('알아요');
    expect(again).toBeGreaterThan(-1);
    expect(known).toBeGreaterThan(again);
    expect(row).toContain('lucide-arrow-left');
    expect(row).toContain('lucide-arrow-right');
  });
  it('오른쪽→왼쪽 화면에서도 밀기 방향(물리적 좌우)과 맞춘다', () => {
    expect(hintRow(html(h(Flashcard, { ...card, swipeHint: true })))).toContain('rtl:flex-row-reverse');
  });
  it('일본어 화면은 사전 문구', () => {
    const row = hintRow(inLocale('ja', h(Flashcard, { ...card, swipeHint: true })));
    expect(row).toContain('もう一度');
    expect(row).toContain('覚えた');
  });
  it('밀 수 없으면 안내도 없다 — onAnswer 없음 · 동작 줄이기', () => {
    expect(html(h(Flashcard, { ...card, onAnswer: undefined, swipeHint: true }))).not.toContain('data-swipe-hint');
    const reduced = html(h(ThemeProvider, { initial: { reducedMotion: true }, persist: false, children: h(Flashcard, { ...card, swipeHint: true }) }));
    expect(reduced).not.toContain('data-swipe-hint');
  });
});
