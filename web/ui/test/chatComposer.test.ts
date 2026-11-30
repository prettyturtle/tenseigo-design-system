// ChatComposer — AI 회화 연습의 입력 줄. 입력기 조합 중 Enter 는 보내지 않고, 빈 글은 보낼 수 없다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { canSend, ChatComposer, isSendKey } from '../src/learning/ChatComposer.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const key = (o: Partial<{ key: string; shiftKey: boolean; keyCode: number; isComposing: boolean }>) => {
  const { key = 'Enter', shiftKey = false, keyCode = 13, isComposing = false } = o;
  return { key, shiftKey, keyCode, nativeEvent: { isComposing } as KeyboardEvent };
};
const noop = () => {};

describe('canSend — 공백만 있으면 보낼 수 없다', () => {
  it('빈 글 · 공백', () => {
    expect(canSend('')).toBe(false);
    expect(canSend(' \n ')).toBe(false);
  });
  it('글자가 있으면', () => expect(canSend(' はい ')).toBe(true));
});

describe('isSendKey — Enter 는 보내기, Shift+Enter 는 줄바꿈, 조합 중은 아무것도', () => {
  it('Enter', () => expect(isSendKey(key({}))).toBe(true));
  it('Shift+Enter', () => expect(isSendKey(key({ shiftKey: true }))).toBe(false));
  it('입력기 조합 중 Enter (변환 확정)', () => expect(isSendKey(key({ isComposing: true }))).toBe(false));
  it('Safari 가 보내는 keyCode 229', () => expect(isSendKey(key({ keyCode: 229 }))).toBe(false));
  it('다른 키', () => expect(isSendKey(key({ key: 'a', keyCode: 65 }))).toBe(false));
});

describe('서버 그림', () => {
  const empty = renderToStaticMarkup(h(ChatComposer, { onSend: noop }));
  it('여러 줄 칸 — 이름 · 한 줄에서 시작 · 보내기 키', () => {
    expect(empty).toContain('<textarea');
    expect(empty).toContain('aria-label="보낼 말"');
    expect(empty).toContain('rows="1"');
    expect(empty).toContain('enterKeyHint="send"');
  });
  it('입력칸 상자 모양은 TextField 와 같다 (테두리 · 포커스 고리)', () => {
    expect(empty).toContain('inset-ring-border-input');
    expect(empty).toContain('focus-within:ring-accent-soft');
  });
  it('비어 있으면 보내기가 꺼져 있다', () => expect(empty).toMatch(/<button[^>]*type="submit"[^>]*disabled=""[^>]*aria-label="보내기"|<button[^>]*aria-label="보내기"[^>]*disabled=""/));
  it('글이 있으면 켜진다', () => {
    const out = renderToStaticMarkup(h(ChatComposer, { onSend: noop, defaultValue: 'こんにちは' }));
    expect(out).not.toMatch(/disabled=""/);
  });
  it('아래에 붙고 안전 영역만큼 띄운다', () => {
    expect(empty).toContain('sticky');
    expect(empty).toContain('safe-area-inset-bottom');
  });
  it('답변 예시 칩 — 묶음 이름, 채우기 모드면 칸 글과 같은 칩이 골라진다', () => {
    const out = renderToStaticMarkup(h(ChatComposer, { onSend: noop, value: 'はい', onValueChange: noop, suggestions: ['はい', 'いいえ'] }));
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="답변 예시"');
    expect(out.match(/aria-pressed="true"/g)?.length).toBe(1);
    expect(out.match(/aria-pressed="false"/g)?.length).toBe(1);
  });
  it('마이크 자리', () => expect(renderToStaticMarkup(h(ChatComposer, { onSend: noop, mic: h('span', { id: 'mic' }) }))).toContain('id="mic"'));
  it('일본어 화면 · 넘긴 이름이 이긴다', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(ChatComposer, { onSend: noop, suggestions: ['はい'] }) }));
    expect(ja).toContain('aria-label="送信"');
    expect(ja).not.toMatch(/[가-힣]/);
    expect(renderToStaticMarkup(h(ChatComposer, { onSend: noop, label: '하루에게 보낼 말' }))).toContain('aria-label="하루에게 보낼 말"');
  });
});
