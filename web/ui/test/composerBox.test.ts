// 개선 요청 #9 — ChatComposer 에 버튼을 품는 입력 상자(variant="box")와 상황 따라 바뀌는 주 버튼.
// 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다 — 스냅숏은 넓히기 전에 찍어 두었다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChatComposer, composerAction, isCrowded, nextStacked } from '../src/learning/ChatComposer.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};
const uiTextKo = UI_TEXT.ko as unknown as Record<string, string>;
const uiTextJa = UI_TEXT.ja as unknown as Record<string, string>;

describe('#9 기본 모양 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('빈 칸 · 글 있음 · 꺼짐', () => {
    expect(html(h(ChatComposer, { onSend: noop }))).toMatchSnapshot();
    expect(html(h(ChatComposer, { onSend: noop, defaultValue: '元気だよ！' }))).toMatchSnapshot();
    expect(html(h(ChatComposer, { onSend: noop, disabled: true, placeholder: '日本語で話してみよう', suggestions: ['はい！'] }))).toMatchSnapshot();
  });
  it('마이크 · 칩 · 이름 · 한국어 칸', () => {
    expect(
      html(
        h(ChatComposer, {
          onSend: noop,
          value: 'はい',
          onValueChange: noop,
          suggestions: ['はい', 'いいえ'],
          mic: h('button', { id: 'mic' }),
          lang: 'ko',
          label: '댓글',
          sendLabel: '등록',
          maxRows: 4,
          sticky: false,
          className: 'border-t',
        }),
      ),
    ).toMatchSnapshot();
  });
});

describe('composerAction — 주 버튼이 지금 할 일', () => {
  const base = { text: '', canStop: false, canVoice: false };
  it('비어 있고 음성 모드가 없으면 꺼진 보내기 (지금과 같음)', () => expect(composerAction(base)).toEqual({ action: 'send', enabled: false }));
  it('비어 있고 음성 모드가 있으면 음성 모드 시작', () => expect(composerAction({ ...base, canVoice: true })).toEqual({ action: 'voice', enabled: true }));
  it('공백만 있어도 빈 것으로 본다', () => expect(composerAction({ ...base, text: ' \n', canVoice: true }).action).toBe('voice'));
  it('글이 있으면 보내기', () => expect(composerAction({ ...base, text: 'はい', canVoice: true })).toEqual({ action: 'send', enabled: true }));
  it('답하는 중이고 멈출 수 있으면 정지 — 글이 있어도', () => {
    expect(composerAction({ ...base, responding: true, canStop: true })).toEqual({ action: 'stop', enabled: true });
    expect(composerAction({ ...base, text: 'はい', responding: true, canStop: true, canVoice: true })).toEqual({ action: 'stop', enabled: true });
  });
  it('답하는 중인데 멈출 수 없으면 꺼진 보내기', () => expect(composerAction({ ...base, text: 'はい', responding: true, canVoice: true })).toEqual({ action: 'send', enabled: false }));
  it('disabled 면 어느 버튼이든 꺼진다', () => {
    expect(composerAction({ ...base, disabled: true, canVoice: true })).toEqual({ action: 'voice', enabled: false });
    expect(composerAction({ ...base, text: 'はい', disabled: true })).toEqual({ action: 'send', enabled: false });
    expect(composerAction({ ...base, disabled: true, responding: true, canStop: true })).toEqual({ action: 'stop', enabled: false });
  });
});

describe('nextStacked · isCrowded — 한 줄 ↔ 두 줄', () => {
  it('한 줄에서 글이 넘쳐 줄이 바뀌면 두 줄로', () => expect(nextStacked(false, { empty: false, wraps: true, crowded: false })).toBe(true));
  it('한 줄에 들어가면 한 줄 그대로', () => expect(nextStacked(false, { empty: false, wraps: false, crowded: false })).toBe(false));
  it('두 줄이 된 뒤에는 글을 다 지울 때까지 두 줄 — 폭이 넓어져 다시 한 줄에 들어가도 오가지 않는다', () => {
    expect(nextStacked(true, { empty: false, wraps: false, crowded: false })).toBe(true);
    expect(nextStacked(true, { empty: true, wraps: false, crowded: false })).toBe(false);
  });
  it('도구가 많아 넘치면 글과 상관없이 두 줄', () => {
    expect(nextStacked(false, { empty: true, wraps: false, crowded: true })).toBe(true);
    expect(nextStacked(true, { empty: true, wraps: false, crowded: true })).toBe(true);
  });
  it('도구가 상자 안쪽 폭의 2/3 를 넘으면 넘침 (칸이 1/3 보다 좁아짐)', () => {
    expect(isCrowded(360, 200)).toBe(false);
    expect(isCrowded(360, 240)).toBe(false);
    expect(isCrowded(360, 241)).toBe(true);
    expect(isCrowded(0, 100)).toBe(false);
  });
});

describe('#9 variant="box" — 서버 그림', () => {
  const box = (p: Record<string, unknown> = {}) => html(h(ChatComposer, { onSend: noop, variant: 'box', ...p }));
  const action = (out: string) => out.match(/<button[^>]*data-composer-action="[^"]*"[^>]*>/)?.[0] ?? '';
  it('첫 그림은 한 줄 모양 — 양 끝이 둥근 상자 하나가 칸과 버튼을 품는다', () => {
    const out = box();
    expect(out).toContain('data-layout="row"');
    expect(out).toMatch(/<form[^>]*rounded-full/);
    expect(out).toContain('<textarea');
    expect(out).toContain('aria-label="보낼 말"');
    expect(out).toContain('rows="1"');
    expect(out).toContain('enterKeyHint="send"');
    expect(out).not.toMatch(/autofocus/i);
  });
  it('자리 순서 — 앞 도구 · 칸 · 마이크 · 뒤 도구 · 주 버튼', () => {
    const out = box({ leading: h('i', { id: 'lead' }), mic: h('i', { id: 'mic' }), trailing: [h('i', { key: 1, id: 't1' }), h('i', { key: 2, id: 't2' })] });
    const at = (s: string) => out.indexOf(s);
    expect(at('id="lead"')).toBeGreaterThan(-1);
    expect(at('id="lead"')).toBeLessThan(at('<textarea'));
    expect(at('<textarea')).toBeLessThan(at('id="mic"'));
    expect(at('id="mic"')).toBeLessThan(at('id="t1"'));
    expect(at('id="t2"')).toBeLessThan(at('data-composer-action'));
  });
  it('주 버튼 — 비어 있고 음성 모드가 없으면 꺼진 보내기', () => {
    const b = action(box());
    expect(b).toContain('aria-label="보내기"');
    expect(b).toContain('disabled=""');
    expect(b).toContain('type="submit"');
  });
  it('주 버튼 — 비어 있으면 음성 모드 시작 · 글이 있으면 보내기 · 답하는 중이면 답변 정지', () => {
    const voice = action(box({ onVoiceMode: noop }));
    expect(voice).toContain('aria-label="음성 모드 시작"');
    expect(voice).toContain('type="button"');
    expect(voice).not.toContain('disabled=""');
    const send = action(box({ onVoiceMode: noop, defaultValue: 'はい' }));
    expect(send).toContain('aria-label="보내기"');
    expect(send).toContain('type="submit"');
    expect(send).not.toContain('disabled=""');
    const stop = action(box({ onVoiceMode: noop, onStop: noop, responding: true }));
    expect(stop).toContain('aria-label="답변 정지"');
    expect(stop).toContain('type="button"');
  });
  it('넘긴 이름이 이긴다 · 일본어 화면', () => {
    expect(action(box({ onVoiceMode: noop, voiceModeLabel: '하루와 통화' }))).toContain('aria-label="하루와 통화"');
    expect(action(box({ onStop: noop, responding: true, stopLabel: '그만' }))).toContain('aria-label="그만"');
    const ja = (p: Record<string, unknown>) => action(html(h(UiTextProvider, { locale: 'ja', children: h(ChatComposer, { onSend: noop, variant: 'box', ...p }) })));
    expect(ja({ onVoiceMode: noop })).toContain('aria-label="音声モードを開始"');
    expect(ja({ onStop: noop, responding: true })).toContain('aria-label="返答を停止"');
  });
  it('세 아이콘을 겹쳐 두고 지금 것만 보인다 (아이콘이 바뀌어도 같은 버튼)', () => {
    const b = box({ onVoiceMode: noop, onStop: noop });
    expect(b.match(/data-composer-icon="/g)?.length).toBe(3);
    expect(b).toMatch(/data-composer-icon="voice"[^>]*opacity-100|opacity-100[^>]*data-composer-icon="voice"/);
  });
  it('답변 예시 칩은 상자 위에 그대로', () => {
    const out = box({ suggestions: ['はい'] });
    expect(out.indexOf('aria-label="답변 예시"')).toBeLessThan(out.indexOf('<form'));
  });
});

describe('#9 기본 모양에서도 주 버튼 상태를 쓸 수 있다', () => {
  it('음성 모드 · 정지', () => {
    expect(html(h(ChatComposer, { onSend: noop, onVoiceMode: noop }))).toContain('aria-label="음성 모드 시작"');
    expect(html(h(ChatComposer, { onSend: noop, onStop: noop, responding: true }))).toContain('aria-label="답변 정지"');
  });
});

describe('문구 사전 — 한국어 · 일본어 둘 다', () => {
  it('composerVoiceMode · composerStop', () => {
    expect(uiTextKo.composerVoiceMode).toBe('음성 모드 시작');
    expect(uiTextKo.composerStop).toBe('답변 정지');
    expect(uiTextJa.composerVoiceMode).toBe('音声モードを開始');
    expect(uiTextJa.composerStop).toBe('返答を停止');
  });
});

describe('#9 리뷰 반영 — 서버 그림', () => {
  it('답하는 중에는 바로 보내는 칩이 꺼진다 (채우기 칩은 그대로)', () => {
    const send = html(h(ChatComposer, { onSend: noop, variant: 'box', pickMode: 'send', suggestions: ['はい'], responding: true, onStop: noop }));
    const chip = (out: string) => out.match(/<div role="group"[^]*?<\/div>/)?.[0] ?? '';
    expect(chip(send)).toContain('disabled=""');
    expect(chip(html(h(ChatComposer, { onSend: noop, variant: 'box', pickMode: 'send', suggestions: ['はい'] })))).not.toContain('disabled=""');
    const fill = html(h(ChatComposer, { onSend: noop, variant: 'box', suggestions: ['はい'], responding: true, onStop: noop }));
    expect(fill.match(/<button[^>]*aria-pressed[^>]*>/)?.[0]).not.toContain('disabled=""');
  });
  it('정지를 쓰면 상태 알림 칸이 있고 처음에는 비어 있다 — 안 쓰면 없다', () => {
    expect(html(h(ChatComposer, { onSend: noop, variant: 'box', onStop: noop }))).toContain('<p role="status" aria-live="polite" class="sr-only"></p>');
    expect(html(h(ChatComposer, { onSend: noop, variant: 'box', onVoiceMode: noop }))).not.toContain('role="status"');
  });
  it('동작 줄이기에서 숨은 아이콘은 작아지지 않는다 (투명도만)', () => {
    const out = html(h(ChatComposer, { onSend: noop, variant: 'box', onVoiceMode: noop }));
    expect(out).toMatch(/data-composer-icon="send"[^>]*reduced:scale-100|reduced:scale-100[^>]*data-composer-icon="send"/);
  });
});
