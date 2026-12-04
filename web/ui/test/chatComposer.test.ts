// ChatComposer — AI 회화 연습의 입력 줄. 입력기 조합 중 Enter 는 보내지 않고, 빈 글은 보낼 수 없다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { canSend, ChatComposer, focusAfterSend, isSendKey, resolveRefocus, sendOrigin, shouldAutoFocus } from '../src/learning/ChatComposer.tsx';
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

// 개선 요청 #15 — 보낸 뒤 칸에 커서를 다시 둘지 (refocusOnSend). 기본은 전과 같이 칸으로
describe('#15 refocusOnSend — 보낸 뒤 포커스', () => {
  it('기본(true)은 어디서 보냈든 칸으로 — 전과 같다', () => {
    for (const from of ['field', 'keyboard', 'pointer'] as const) expect(focusAfterSend(true, from)).toBe('field');
  });
  it('돌려주지 않으면 칸에 있던 커서를 빼 화면 키보드를 내린다 (Enter · 손가락으로 보내기)', () => expect(focusAfterSend(false, 'field')).toBe('blur'));
  it('돌려주지 않아도 키보드로 주 버튼 · 칩을 눌렀으면 칸으로 — 꺼지는 버튼에 포커스를 두지 않는다', () => expect(focusAfterSend(false, 'keyboard')).toBe('field'));
  it('손가락 · 마우스로 칩을 눌렀으면 그대로 둔다 (칸으로 오면 키보드가 다시 뜬다)', () => expect(focusAfterSend(false, 'pointer')).toBe('keep'));

  const withPointer = (fine: boolean | undefined, fn: () => void) => {
    const g = globalThis as { matchMedia?: unknown };
    const was = g.matchMedia;
    g.matchMedia = fine === undefined ? undefined : (q: string) => ({ matches: q === '(pointer: fine)' && fine });
    try {
      fn();
    } finally {
      g.matchMedia = was;
    }
  };
  it("'auto' 는 보내는 순간 (pointer: fine) 일 때만 돌려준다", () => {
    withPointer(true, () => expect(resolveRefocus('auto')).toBe(true));
    withPointer(false, () => expect(resolveRefocus('auto')).toBe(false));
  });
  it("matchMedia 가 없는 곳의 'auto' 는 기본처럼 돌려준다", () => withPointer(undefined, () => expect(resolveRefocus('auto')).toBe(true)));
  it('true · false 는 그대로', () => {
    expect(resolveRefocus(true)).toBe(true);
    expect(resolveRefocus(false)).toBe(false);
  });
  it('서버 그림은 어느 값이든 기본과 글자 하나까지 같다 (판별은 보내는 순간에만)', () => {
    const base = { onSend: noop, suggestions: ['はい'], variant: 'box' as const, onVoiceMode: noop };
    const plain = renderToStaticMarkup(h(ChatComposer, base));
    for (const refocusOnSend of [true, false, 'auto'] as const) expect(renderToStaticMarkup(h(ChatComposer, { ...base, refocusOnSend }))).toBe(plain);
    expect(renderToStaticMarkup(h(ChatComposer, { onSend: noop, refocusOnSend: 'auto' }))).toBe(renderToStaticMarkup(h(ChatComposer, { onSend: noop })));
  });
});

// 리뷰 — 답하는 동안 꺼졌다 풀릴 때(autoFocus) · 앱이 onSend 에서 옮긴 포커스
describe('#15 refocusOnSend — 다시 켜질 때 · 앱이 옮긴 포커스', () => {
  const body = {} as Element;
  const field = {} as Element;
  it('처음 뜰 때의 autoFocus 는 refocusOnSend 와 상관없다', () => {
    expect(shouldAutoFocus(false, body, body, field, false, false)).toBe(true);
  });
  it('꺼졌다 풀릴 때는 refocusOnSend 가 참일 때만 칸으로 — 아니면 휴대폰 키보드가 다시 뜬다', () => {
    expect(shouldAutoFocus(false, body, body, field, true, false)).toBe(false);
    expect(shouldAutoFocus(false, body, body, field, true, true)).toBe(true);
  });

  const el = (inside: Element[] = []) => {
    const self = { contains: (x: Element | null) => x === self || inside.includes(x!) } as unknown as Element;
    return self;
  };
  const action = el();
  const chip = el();
  const other = el();
  it('칸에 있던 포커스는 field, 키보드로 누른 주 버튼은 keyboard', () => {
    expect(sendOrigin(field, field, field, action)).toBe('field');
    expect(sendOrigin(action, action, field, action)).toBe('keyboard');
  });
  it('칩 — 키보드로 눌렀으면 keyboard, 손가락 · 마우스면 pointer', () => {
    expect(sendOrigin(chip, chip, field, action, { el: chip, keyboard: true })).toBe('keyboard');
    expect(sendOrigin(chip, chip, field, action, { el: chip, keyboard: false })).toBe('pointer');
  });
  it('앱이 onSend 에서 포커스를 옮겼으면 other — 키보드로 누른 칩 · 버튼이어도', () => {
    expect(sendOrigin(chip, other, field, action, { el: chip, keyboard: true })).toBe('other');
    expect(sendOrigin(action, other, field, action)).toBe('other');
    expect(sendOrigin(field, other, field, action)).toBe('other');
    expect(sendOrigin(chip, field, field, action, { el: chip, keyboard: false })).toBe('other');
  });
  it('other 는 돌려주지 않을 때 그대로, 기본(true)은 전처럼 칸으로', () => {
    expect(focusAfterSend(false, 'other')).toBe('keep');
    expect(focusAfterSend(true, 'other')).toBe('field');
  });
});
