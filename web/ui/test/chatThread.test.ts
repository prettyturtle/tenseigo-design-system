// ChatThread — 맨 아래 붙어 있는지 · 서버 그림
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { canAskOlder, ChatThread, isNearBottom, isNearTop, listChange, nextLiveFrom } from '../src/learning/ChatThread.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

describe('isNearBottom — 맨 아래 근처면 새 메시지에 따라 내려간다', () => {
  it('끝이면 true', () => expect(isNearBottom({ scrollTop: 600, scrollHeight: 1000, clientHeight: 400 })).toBe(true));
  it('조금 위(48 안)면 true', () => expect(isNearBottom({ scrollTop: 560, scrollHeight: 1000, clientHeight: 400 })).toBe(true));
  it('그보다 위로 올렸으면 false', () => expect(isNearBottom({ scrollTop: 300, scrollHeight: 1000, clientHeight: 400 })).toBe(false));
  it('굴릴 것이 없으면 true', () => expect(isNearBottom({ scrollTop: 0, scrollHeight: 300, clientHeight: 400 })).toBe(true));
});

describe('서버 그림', () => {
  const messages = [
    { id: '1', side: 'other' as const, name: '다나카 선생님', line: '{今日|きょう}はどう？', meaning: '오늘은 어때?', time: '오후 3:02' },
    { id: '2', side: 'me' as const, line: '元気です！' },
  ];
  const out = renderToStaticMarkup(h(ChatThread, { messages, typing: '다나카 선생님', composer: h('div', { id: 'composer' }) }));
  it('대화 기록 — role="log" · polite', () => {
    expect(out).toContain('role="log"');
    expect(out).toContain('aria-live="polite"');
    expect(out).toContain('aria-label="대화"');
  });
  it('양쪽 말풍선 · 내 이름 기본값 · 넘긴 시각 글자 그대로', () => {
    expect(out).toContain('다나카 선생님');
    expect(out).toContain('나');
    expect(out).toContain('오후 3:02');
  });
  it('입력 중 표시와 입력칸 자리', () => {
    expect(out).toContain('다나카 선생님 입력 중');
    expect(out).toContain('id="composer"');
  });
  it('첫 그림에는 「새 메시지 보기」가 없다', () => expect(out).not.toContain('새 메시지 보기'));
});

describe('내 말풍선은 SpeakerBubble 의 side="me" 로 그린다', () => {
  const out = renderToStaticMarkup(h(ChatThread, { messages: [{ id: '1', side: 'me' as const, line: '元気です！' }] }));
  it('안쪽 구조에 기대는 선택자 없이 뒤집힌다', () => {
    expect(out).not.toContain('[&amp;&gt;div');
    expect(out).toContain('flex-row-reverse');
    expect(out).toContain('bg-accent-soft');
  });
});

// ── 개선 요청 #3 · #4 · #5 ──
const other = (id: string, extra: Record<string, unknown> = {}) => ({ id, side: 'other' as const, name: '하루', line: '좋아, 다음 문제로 가자', ...extra });
const mine = (id: string, extra: Record<string, unknown> = {}) => ({ id, side: 'me' as const, line: '네', ...extra });
const render = (p: Record<string, unknown>) => renderToStaticMarkup(h(ChatThread, { messages: [], plain: true, ...p } as never));

describe('#5 굴림 칸이 안쪽 absolute(sr-only) 요소의 기준점', () => {
  it('overflow-y-auto 칸에 relative 가 있다 — 화면 읽기 전용 표가 칸 밖으로 새어 바깥 화면을 굴리지 않는다', () => {
    const out = render({ messages: [other('1', { footer: h('table', { className: 'sr-only' }) })] });
    const scroller = out.match(/class="([^"]*overflow-y-auto[^"]*)"/)?.[1] ?? '';
    expect(scroller.split(' ')).toContain('relative');
  });
});

describe('#4 listChange — 앞에 붙인 말은 새 말이 아니다', () => {
  const ids = (...xs: string[]) => xs.map((id) => ({ id }));
  const prev = { first: 'c', last: 'e', length: 3 };
  it('앞에 붙임 → prepended, 「새 메시지 보기」 대상 아님', () => expect(listChange(prev, ids('a', 'b', 'c', 'd', 'e'))).toEqual({ prepended: true, appended: false }));
  it('뒤에 붙임 → appended', () => expect(listChange(prev, ids('c', 'd', 'e', 'f'))).toEqual({ prepended: false, appended: true }));
  it('앞뒤 같이 → 둘 다', () => expect(listChange(prev, ids('b', 'c', 'd', 'e', 'f'))).toEqual({ prepended: true, appended: true }));
  it('처음 받은 목록 → 새 말(맨 아래로 따라감), 앞에 붙임 아님', () => expect(listChange({ length: 0 }, ids('a', 'b'))).toEqual({ prepended: false, appended: true }));
  it('목록을 통째로 바꿈(옛 첫 말 없음) → 앞에 붙임 아님', () => expect(listChange(prev, ids('x', 'y')).prepended).toBe(false));
  it('그대로 → 아무것도 아님', () => expect(listChange(prev, ids('c', 'd', 'e'))).toEqual({ prepended: false, appended: false }));
});

describe('#4 isNearTop — 위 끝에서 칸 한 장 안이면 앞쪽 묶음을 미리 부른다', () => {
  it('맨 위', () => expect(isNearTop({ scrollTop: 0, clientHeight: 400 })).toBe(true));
  it('한 장 안', () => expect(isNearTop({ scrollTop: 400, clientHeight: 400 })).toBe(true));
  it('그보다 아래', () => expect(isNearTop({ scrollTop: 401, clientHeight: 400 })).toBe(false));
});

describe('#4 앞쪽 묶음 불러오기 (onLoadOlder · olderStatus)', () => {
  const messages = [other('1'), mine('2')];
  it('기본(onLoadOlder 없음)에는 감시 줄이 없다', () => expect(render({ messages })).not.toContain('data-load-more-sentinel'));
  it('기다림 — 대화 기록(log) 앞에 보이지 않는 감시 줄', () => {
    const out = render({ messages, onLoadOlder: () => {} });
    expect(out.indexOf('data-load-more-sentinel')).toBeGreaterThan(-1);
    expect(out.indexOf('data-load-more-sentinel')).toBeLessThan(out.indexOf('role="log"'));
  });
  it('불러오는 중 — Spinner + 「불러오는 중」을 조용히 읽어 준다', () => {
    const out = render({ messages, onLoadOlder: () => {}, olderStatus: 'loading' });
    expect(out).toMatch(/role="status"[^>]*>.*불러오는 중/);
  });
  it('실패 — 무엇이 안 됐는지 + 「다시 시도」', () => {
    const out = render({ messages, onLoadOlder: () => {}, olderStatus: 'error' });
    expect(out).toContain('이전 메시지를 불러오지 못했어요. 다시 시도해 주세요.');
    expect(out).toMatch(/<button[^>]*>.*다시 시도/);
  });
  it('끝 — 보이는 것 없음 (늘어난 수를 읽어 줄 sr-only status 만)', () => {
    const out = render({ messages, onLoadOlder: () => {}, olderStatus: 'end' });
    expect(out).not.toContain('data-load-more-sentinel');
    expect(out).not.toContain('모두 봤어요');
    expect(out).toContain('<p role="status" class="sr-only"></p>');
  });
  it('일본어 화면은 실패 문구도 일본어', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(ChatThread, { messages, plain: true, onLoadOlder: () => {}, olderStatus: 'error' }) }));
    expect(ja).toContain('以前のメッセージを読み込めませんでした');
  });
});

describe('#3 상대 말 글 문단 (otherStyle="text")', () => {
  const out = render({ otherStyle: 'text', messages: [other('1', { footer: h('span', { id: 'f' }, 'f') }), mine('2')] });
  const otherPart = out.slice(0, out.indexOf('나의 대사'));
  it('상대 말에는 얼굴 · 이름 줄 · 말풍선 면이 없고 글은 그대로', () => {
    expect(otherPart).toContain('좋아, 다음 문제로 가자');
    expect(otherPart).not.toContain('speaker-bubble-avatar');
    expect(otherPart).not.toContain('speaker-bubble-radius');
    expect(otherPart).not.toContain('bg-surface ');
  });
  it('읽어 주는 이름 「하루의 대사」 · footer 는 남는다', () => {
    expect(otherPart).toContain('aria-label="하루의 대사"');
    expect(otherPart).toContain('id="f"');
  });
  it('내 말은 말풍선 그대로', () => expect(out.slice(out.indexOf('나의 대사'))).toContain('bg-accent-soft'));
  it('기본(bubble)은 말풍선', () => expect(render({ messages: [other('1')] })).toContain('speaker-bubble-avatar'));
  it('입력 중도 말풍선 없이 점만 — 읽어 주는 글은 그대로', () => {
    const typing = render({ otherStyle: 'text', messages: [other('1')], typing: '하루' });
    expect(typing).toContain('하루 입력 중');
    expect(typing).not.toContain('speaker-bubble-avatar');
  });
});

describe('#3 내 말풍선 글 길이 맞춤 (fitMine)', () => {
  const group = (out: string) => out.match(/aria-label="나의 대사" class="([^"]*)"/)?.[1]?.split(' ') ?? [];
  it('fitMine 이면 w-fit, 최대 폭은 그대로', () => {
    const cls = group(render({ fitMine: true, messages: [mine('1')] }));
    expect(cls).toContain('w-fit');
    expect(cls).toContain('max-w-[88%]');
    expect(cls).not.toContain('w-full');
  });
  it('기본은 w-full', () => expect(group(render({ messages: [mine('1')] }))).toContain('w-full'));
});

describe('#3 내 이름 · 얼굴 숨기기 (showMeIdentity)', () => {
  const out = render({ showMeIdentity: false, messages: [mine('1', { time: '오후 3:03' })] });
  it('내 말풍선에 얼굴 · 이름 줄이 없고 읽어 주는 이름은 그대로', () => {
    expect(out).not.toContain('size-(--speaker-bubble-avatar)!');
    expect(out).not.toContain('<span class="min-w-0 truncate">나');
    expect(out).toContain('aria-label="나의 대사"');
  });
  it('시각은 얼굴 칸만큼 비키지 않고 말풍선 끝에 맞춘다', () => expect(out).not.toContain('mr-[calc(var(--speaker-bubble-avatar)'));
  it('기본은 얼굴 · 이름이 있다', () => expect(render({ messages: [mine('1')] })).toContain('<span class="min-w-0 truncate">나'));
});

describe('#3 이어 말하기 (continued)', () => {
  const out = render({ messages: [other('1'), other('2', { continued: true, line: '두 번째 말' })] });
  it('이름 줄은 한 번만, 이어진 말은 얼굴 자리를 비우고 간격을 좁힌다', () => {
    expect(out.split('<span class="min-w-0 truncate">하루').length - 1).toBe(1);
    expect(out.split('size-(--speaker-bubble-avatar)!').length - 1).toBe(1);
    expect(out).toContain('-mt-2');
  });
  it('읽어 주는 이름은 말마다 그대로', () => expect(out.split('aria-label="하루의 대사"').length - 1).toBe(2));
  it('continued 가 없으면 간격 그대로', () => expect(render({ messages: [other('1'), other('2')] })).not.toContain('-mt-2'));
});

describe('리뷰 고침', () => {
  it('continued 면서 구분선이 있으면 간격을 좁히지 않는다', () => {
    expect(render({ messages: [other('1'), other('2', { continued: true, divider: '11월 27일' })] })).not.toContain('-mt-2');
  });
  it('글 문단에 이름이 없으면 group 도 붙이지 않는다', () => {
    const out = render({ otherStyle: 'text', messages: [{ id: '1', side: 'other', line: '안녕' }] });
    expect(out).not.toContain('role="group"');
  });
});

describe('nextLiveFrom — log 가 시작하는 말', () => {
  const ids = (...xs: string[]) => xs.map((id) => ({ id }));
  it('그 말이 그대로 있으면 유지 (앞에 붙어도)', () => expect(nextLiveFrom('c', ['c', 'd'], ids('a', 'b', 'c', 'd'))).toBe('c'));
  it('지워졌으면 지난 log 말 중 남은 첫 말', () => expect(nextLiveFrom('c', ['c', 'd', 'e'], ids('a', 'b', 'd', 'e'))).toBe('d'));
  it('지난 log 말이 하나도 없으면(통째 교체) 맨 앞', () => expect(nextLiveFrom('c', ['c', 'd'], ids('x', 'y'))).toBe('x'));
  it('처음(아직 없음)이면 맨 앞, 빈 목록이면 없음', () => {
    expect(nextLiveFrom(undefined, [], ids('a'))).toBe('a');
    expect(nextLiveFrom('a', ['a'], [])).toBeUndefined();
  });
});

describe('canAskOlder — 한 차례에 한 번, 실패 뒤 「다시 시도」는 예외', () => {
  it('아직 안 불렀으면 부른다', () => expect(canAskOlder(false, 'idle')).toBe(true));
  it('이미 불렀으면 같은 차례에 다시 부르지 않는다', () => expect(canAskOlder(true, 'idle')).toBe(false));
  it('실패 상태면 앱이 loading 으로 안 바꿔도 두 번째 「다시 시도」가 먹는다', () => expect(canAskOlder(true, 'error')).toBe(true));
});

describe('리뷰 2차', () => {
  it('맨 앞 말의 continued 는 무시 — 얼굴 · 이름 · 간격 그대로', () => {
    const out = render({ messages: [other('1', { continued: true })] });
    expect(out).not.toContain('-mt-2');
    expect(out).toContain('<span class="min-w-0 truncate">하루');
  });
  it('onLoadOlder 가 있으면 기다림에도 빈 sr-only status 를 늘 그려 둔다', () => {
    expect(render({ messages: [other('1')], onLoadOlder: () => {} })).toContain('<p role="status" class="sr-only"></p>');
  });
  it('onLoadOlder 가 없으면 그 칸도 없다', () => expect(render({ messages: [other('1')] })).not.toContain('<p role="status" class="sr-only">'));
});
