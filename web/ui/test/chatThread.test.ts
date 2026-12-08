// ChatThread — 맨 아래 붙어 있는지 · 서버 그림
import { combos, motion as tokens } from '@tenseigo/design-tokens';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { canAskOlder, ChatThread, freshIds, isNearBottom, isNearTop, listChange, nextLiveFrom, rowDataAttrs, staggerDelay } from '../src/learning/ChatThread.tsx';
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

// ── 개선 요청 #11 — 줄 표시 자리 · 새 말 등장 · 확정 전 말 옅게 ──
describe('#11 freshIds — 화면이 뜬 뒤 뒤에 붙은 말만 새 말', () => {
  const ids = (...xs: string[]) => xs.map((id) => ({ id }));
  const known = (...xs: string[]) => new Set(xs);
  it('처음 그림(서버 그림을 이어받는 때)은 새 말이 없다', () => expect(freshIds(null, ids('a', 'b'))).toEqual([]));
  it('뒤에 붙인 말', () => expect(freshIds(known('a', 'b'), ids('a', 'b', 'c', 'd'))).toEqual(['c', 'd']));
  it('앞에 붙인 말(앞쪽 불러오기)은 새 말이 아니다', () => expect(freshIds(known('c', 'd'), ids('a', 'b', 'c', 'd'))).toEqual([]));
  it('앞뒤 같이 → 뒤에 붙은 말만', () => expect(freshIds(known('c', 'd'), ids('a', 'b', 'c', 'd', 'e'))).toEqual(['e']));
  it('상태만 바뀜 → 없음', () => expect(freshIds(known('a', 'b'), ids('a', 'b'))).toEqual([]));
  it('사이에 끼운 말은 새 말이 아니다', () => expect(freshIds(known('a', 'c'), ids('a', 'b', 'c'))).toEqual([]));
  it('목록을 통째로 바꿈(아는 말이 하나도 없음) → 없음', () => expect(freshIds(known('a', 'b'), ids('x', 'y'))).toEqual([]));
  it('빈 대화로 시작해 처음 온 말은 새 말', () => expect(freshIds(known(), ids('a'))).toEqual(['a']));
  it('마지막 말이 빠지고 새 말이 오면 남은 마지막 아는 말 뒤', () => expect(freshIds(known('a', 'b', 'tmp'), ids('a', 'b', 's1', 's2'))).toEqual(['s1', 's2']));
});

describe('#11 staggerDelay — 차례로 늦게, 상한은 base', () => {
  it('첫 말은 바로', () => expect(staggerDelay(0)).toBe(0));
  it('다음 말은 motion.stagger 씩', () => expect(staggerDelay(2)).toBe(2 * tokens.stagger));
  it('아무리 많아도 base 를 넘지 않는다', () => expect(staggerDelay(100)).toBe(tokens.duration.base));
});

describe('#11 rowDataAttrs — 줄에 앱이 다는 data 속성', () => {
  it('키는 data- 를 붙이고, 값이 없는 키는 빼고, 이름으로 쓸 수 없는 키는 버린다', () =>
    expect(rowDataAttrs({ fresh: '1', sending: '', gone: undefined, 'Bad Key': 'x', 'on click': 'y' })).toEqual({ 'data-fresh': '1', 'data-sending': '' }));
  it('없으면 빈 묶음', () => expect(rowDataAttrs(undefined)).toEqual({}));
});

describe('#11 줄 표시 자리 (className · data)', () => {
  const out = render({ messages: [mine('1', { className: 'my-row', data: { fresh: '2', role: 'x' } })] });
  it('말 한 줄 요소에 앱의 class 와 data- 속성이 붙는다', () => expect(out).toMatch(/<div class="[^"]*items-end[^"]*\bmy-row" data-fresh="2" data-role="x">/));
  it('role · aria 는 열지 않는다 — data 의 role 은 data-role 일 뿐', () => expect(out).not.toMatch(/<div[^>]*\srole="x"/));
  it('주지 않으면 줄 요소는 예전 그대로', () => expect(render({ messages: [mine('1')] })).toMatch(/<div class="flex min-w-0 flex-col gap-1 items-end">/));
});

describe('#11 새 말 등장 (animateNew)', () => {
  const messages = [other('1'), mine('2'), other('3', { time: '오후 3:03' })];
  it('서버 그림은 animateNew 가 없을 때와 글자 하나까지 같다 — 처음 그림은 움직이지 않는다', () =>
    expect(render({ messages, animateNew: true })).toBe(render({ messages })));
  it('앞쪽 불러오기와 함께여도 같다', () => expect(render({ messages, animateNew: true, onLoadOlder: () => {} })).toBe(render({ messages, onLoadOlder: () => {} })));
});

describe('#11 확정 전 말 옅게 (pending)', () => {
  const group = (out: string, name = '나') => out.match(new RegExp(`aria-label="${name}의 대사" class="([^"]*)"`))?.[1]?.split(' ') ?? [];
  const sending = render({ messages: [mine('1', { pending: 'sending', time: '오후 3:03', meaning: '뜻' })] });
  it('말풍선 묶음(얼굴 · 이름) 전체는 옅게 하지 않는다', () => expect(group(sending).join(' ')).not.toContain('opacity'));
  it('말풍선 면 · 대사 글자만 state.pending 으로 (SpeakerBubble faded)', () => {
    expect(sending).toContain('bg-[color-mix(in_srgb,var(--color-accent-soft)_calc(var(--state-pending)*100%),transparent)]');
    expect(sending).toContain('text-[color-mix(in_srgb,var(--color-text)_calc(var(--state-pending)*100%),transparent)]');
    expect(sending).toContain('<span class="block transition-[opacity,translate] duration-slow ease-standard translate-y-0 opacity-100 mt-1 text-caption text-text-muted" style="transition-delay:calc(var(--motion-stagger) * 5)">뜻</span>');
  });
  it('보이는 글자 줄은 없다 — 시각만 그대로', () => {
    expect(sending).not.toContain('lucide-clock');
    expect(sending).toContain('오후 3:03');
  });
  it('화면 읽기는 숨은 글자로 「보내는 중」', () => expect(sending).toContain('<span class="sr-only">보내는 중</span>'));
  it('보내는 중은 aria-busy 없음 — 받아 적는 중만', () => expect(sending).not.toContain('aria-busy'));
  it('받아 적는 중이면 「듣는 중」 + 줄에 aria-busy (조각마다 다시 읽지 않게)', () => {
    const out = render({ messages: [mine('1', { pending: 'listening' })] });
    expect(out).toContain('<span class="sr-only">듣는 중</span>');
    expect(out).toMatch(/<div class="flex min-w-0 flex-col gap-1 items-end" aria-busy="true">/);
  });
  it('앱 data 로 aria-busy 를 덮을 수 없다 — data-aria-busy 일 뿐', () => {
    const out = render({ messages: [mine('1', { data: { 'aria-busy': 'false' } })] });
    expect(out).toContain('data-aria-busy="false"');
    expect(out).not.toMatch(/\saria-busy=/);
  });
  it('일본어 화면', () => {
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(ChatThread, { messages: [mine('1', { pending: 'listening' })] }) }));
    expect(ja).toContain('<span class="sr-only">聞き取り中</span>');
  });
  it('글 문단(otherStyle="text")의 상대 말은 대사 글자만 옅게', () => {
    const out = render({ otherStyle: 'text', messages: [other('1', { pending: 'listening', meaning: '뜻' })] });
    expect(group(out, '하루').join(' ')).not.toContain('opacity');
    expect(out).toMatch(/whitespace-pre-wrap wrap-break-word"><span class="text-\[color-mix/);
    expect(out).toContain('<span class="mt-1 block text-caption text-text-muted">뜻</span>');
  });
  it('주지 않으면 옅지 않고 숨은 글자도 없다', () => {
    const out = render({ messages: [mine('1')] });
    expect(out).not.toContain('state-pending');
    expect(out).not.toContain('<span class="sr-only">보내는 중</span>');
  });
  it('기존 status="sending" 은 그대로 시계 아이콘 + 「보내는 중」 글자 줄', () => {
    const out = render({ messages: [mine('1', { status: 'sending' })] });
    expect(out).toContain('lucide-clock');
    expect(out).not.toContain('state-pending');
  });
});

describe('#11 state.pending — 옅게 해도 말풍선 안 글자 대비 4.5 이상', () => {
  const semantic = JSON.parse(readFileSync(new URL('../../../tokens/tokens/semantic.json', import.meta.url), 'utf8')) as { state: { pending?: { $value: number } } };
  const alpha = semantic.state.pending?.$value ?? 1;
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const over = (fg: number[], bg: number[]) => fg.map((v, i) => v * alpha + bg[i]! * (1 - alpha));
  const ratio = (a: number[], b: number[]) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
    return (x + 0.05) / (y + 0.05);
  };
  // 옅어진 말풍선 바탕(내 말 accentSoft · 상대 surface, 글 문단은 바탕 없음) — 화면 바탕(bg · surface) 위에 비친다
  const worst = (fg: string, faded: boolean) =>
    Math.min(
      ...combos.flatMap(({ values: v }) =>
        (['color.bg', 'color.surface'] as const).flatMap((page) =>
          (['color.accentSoft', 'color.surface', null] as const).map((bubble) => {
            const back = bubble ? over(rgb(v[bubble] as string), rgb(v[page] as string)) : rgb(v[page] as string);
            const ink = rgb(v[fg] as string);
            return ratio(faded ? over(ink, back) : ink, back);
          }),
        ),
      ),
    );
  it('토큰이 있고 1 보다 작다', () => expect(alpha).toBeLessThan(1));
  it('옅게 하는 글자 — 대사 color.text', () => expect(worst('color.text', true)).toBeGreaterThanOrEqual(4.5));
  // 옅게 하지 않는 글자도 바탕이 옅어진 위에서 다시 잰다 — 후리가나 · 발음 · 뜻 · 「글자로 보기」
  for (const fg of ['color.furigana', 'color.pron', 'color.textMuted', 'color.accentStrong']) it(`그대로인 글자 — ${fg}`, () => expect(worst(fg, false)).toBeGreaterThanOrEqual(4.5));
});

// ── 개선 요청 #12 — 맨 끝 임시 줄(transient)은 새 말 판정의 기준점이 아니다 ──
describe('#12 freshIds — 임시 줄(transient)', () => {
  // 'a w*' — 별표는 임시 줄. step(지난 그림, 이번 그림) 은 컴포넌트처럼 지난 그림의 id 전부(known)와 그때 보통 말이던 id(knownNormal)로 판정한다
  const rows = (s: string) => s.split(' ').filter(Boolean).map((t) => (t.endsWith('*') ? { id: t.slice(0, -1), transient: true } : { id: t }));
  const step = (prev: string, next: string) => {
    const p = rows(prev);
    return freshIds(new Set(p.map((x) => x.id)), rows(next), new Set(p.filter((x) => !x.transient).map((x) => x.id)));
  };
  it('임시 줄 앞에 붙은 말은 새 말', () => expect(step('a b w*', 'a b c w*')).toEqual(['c']));
  it('여럿이 한 번에 붙어도 모두 차례로', () => expect(step('a w*', 'a c d w*')).toEqual(['c', 'd']));
  it('임시 줄 뒤에 붙은 말도 새 말, 이미 본 임시 줄은 다시 움직이지 않는다', () => expect(step('a w*', 'a w* c')).toEqual(['c']));
  it('임시 줄이 사라지며 그 자리에 온 말은 새 말', () => expect(step('a w*', 'a c')).toEqual(['c']));
  it('임시 줄만 사라짐 → 없음', () => expect(step('a w*', 'a')).toEqual([]));
  it('임시 줄만 있던 대화에 앞으로 붙은 말 — 빈 대화로 보아 새 말', () => expect(step('w*', 'c w*')).toEqual(['c']));
  it('임시 줄만 있다가 그 줄이 빠지고 말이 옴 → 새 말', () => expect(step('w*', 'c')).toEqual(['c']));
  it('처음 나타난 임시 줄은 지금 규칙대로 새 말(움직임)', () => expect(step('a', 'a w*')).toEqual(['w']));
  it('임시 줄과 그 앞 말이 함께 오면 둘 다, 차례대로', () => expect(step('a', 'a c w*')).toEqual(['c', 'w']));
  it('사이에 끼운 말은 여전히 새 말이 아니다', () => expect(step('a c w*', 'a b c w*')).toEqual([]));
  it('통째 교체(아는 보통 말이 하나도 안 남음)는 여전히 없음', () => expect(step('a w*', 'x y')).toEqual([]));
  it('그 자리에서 풀림(같은 id 가 보통 말이 됨)과 그 앞 말 — 앞 말은 새 말, 풀린 줄은 이미 본 줄', () => expect(step('a w*', 'a c w')).toEqual(['c']));
  it('그 자리에서 풀리기만 함 → 없음', () => expect(step('a w*', 'a w')).toEqual([]));
  it('풀린 뒤 통째 교체 → 없음 (지난 그림에서 보통 말이던 w 가 기준)', () => {
    expect(step('a w*', 'w')).toEqual([]);
    expect(step('w', 'x y')).toEqual([]);
  });
  it('임시 줄 여러 개 앞에 붙은 말', () => expect(step('a w1* w2*', 'a c w1* w2*')).toEqual(['c']));
  it('가운데 임시 줄 — 뒤에 붙은 말은 새 말, 임시 줄 앞에 끼운 말은 사이 끼움', () => {
    expect(step('a w* b', 'a w* b c')).toEqual(['c']);
    expect(step('a w* b c', 'a x w* b c')).toEqual([]);
  });
  it('앞쪽 불러오기와 함께 — 앞에 붙인 말은 새 말이 아니다', () => expect(step('a w*', 'o1 o2 a w*')).toEqual([]));
  it('표시하지 않으면 지금 그대로 — 맨 끝 줄이 기준점이라 그 앞은 사이 끼움', () => expect(freshIds(new Set(['a', 'w']), [{ id: 'a' }, { id: 'c' }, { id: 'w' }])).toEqual([]));
});

describe('#12 listChange — 임시 줄을 뺀 목록으로 견줌(「새 메시지 보기」)', () => {
  // ChatThread 의 호출과 같게 — 지난 그림 · 이번 그림 모두 임시 줄을 빼고 { first, last, length } 로 견준다
  const real = (s: string) => s.split(' ').filter((t) => t && !t.endsWith('*')).map((id) => ({ id }));
  const step = (prev: string, next: string) => {
    const p = real(prev);
    return listChange({ first: p[0]?.id, last: p.at(-1)?.id, length: p.length }, real(next)).appended;
  };
  it('뼈대만 생김 → 아님', () => expect(step('a', 'a w*')).toBe(false));
  it('뼈대만 사라짐 → 아님', () => expect(step('a w*', 'a')).toBe(false));
  it('뼈대 앞에 말이 붙음 → 새 말', () => expect(step('a w*', 'a c w*')).toBe(true));
  it('같은 id 로 그 자리에서 풀림 → 새 말(결과가 옴)', () => expect(step('a w*', 'a w')).toBe(true));
});

describe('#12 transient 가 없으면 main(0.3.0) 의 freshIds 와 같은 결과', () => {
  // 0.3.0 의 규칙 그대로 — 지난 그림에서 본 말 중 지금도 남은 마지막 말 뒤
  const main = (known: ReadonlySet<string> | null, next: readonly { id: string }[]) => {
    if (!known) return [];
    let last = -1;
    next.forEach((x, i) => {
      if (known.has(x.id)) last = i;
    });
    if (last < 0 && known.size > 0) return [];
    return next.slice(last + 1).map((x) => x.id);
  };
  const ids = (s: string) => s.split(' ').filter(Boolean).map((id) => ({ id }));
  const pairs: [string | null, string][] = [
    [null, 'a b'], ['a b', 'a b c d'], ['c d', 'a b c d'], ['c d', 'a b c d e'], ['a b', 'a b'], ['a c', 'a b c'],
    ['a b', 'x y'], ['', 'a'], ['a b tmp', 'a b s1 s2'], ['a', ''], ['a b c', 'b c'], ['a b', 'b a c'],
  ];
  for (const [prev, next] of pairs) {
    it(`${prev ?? 'null'} → ${next || '(빈 목록)'}`, () => {
      const known = prev === null ? null : new Set(ids(prev).map((x) => x.id));
      expect(freshIds(known, ids(next))).toEqual(main(known, ids(next)));
      if (known) expect(freshIds(known, ids(next), known)).toEqual(main(known, ids(next)));
    });
  }
});

describe('#12 임시 줄의 서버 그림', () => {
  it('임시 줄에는 aria-busy — 뼈대가 차 있는 동안 읽지 않게', () =>
    expect(render({ messages: [other('1'), other('wait', { transient: true, line: '' })] })).toMatch(/<div class="flex min-w-0 flex-col gap-1 items-start" aria-busy="true">/));
  it('표시하지 않은 줄은 aria-busy 없음', () => expect(render({ messages: [other('1'), other('2')] })).not.toMatch(/\saria-busy=/));
  it('animateNew 와 함께여도 서버 그림은 animateNew 없을 때와 같다', () => {
    const messages = [other('1'), other('wait', { transient: true, line: '' })];
    expect(render({ messages, animateNew: true })).toBe(render({ messages }));
  });
});

describe('#39 메시지 칸 (contentClassName) — 굴림 칸은 넓게, 메시지만 가운데 칸으로', () => {
  const col = 'max-w-(--sheet-max-width)';
  const cases: Record<string, Record<string, unknown>> = {
    기본: { messages: [other('1'), mine('2')] },
    '입력 중': { messages: [other('1'), mine('2')], typing: '하루' },
    '앞쪽 불러오기': { messages: [other('1'), mine('2')], onLoadOlder: () => {}, typing: '하루' },
    '앞쪽 끝': { messages: [other('1'), mine('2')], onLoadOlder: () => {}, olderStatus: 'end' },
  };
  const scrollerTag = /<div class="([^"]*overflow-y-auto[^"]*)">/;
  for (const [name, p] of Object.entries(cases)) {
    it(`${name} — 굴림 칸 안 내용 전체(앞쪽 불러오기 · 숨은 상태 글 · log · 입력 중)를 한 칸이 감싼다`, () => {
      const plainOut = render(p);
      const out = render({ ...p, contentClassName: col });
      // 입력 자리 · 「새 메시지 보기」가 없으면 굴림 칸이 맨 끝 — 닫는 태그 셋(굴림 칸 · relative 칸 · 바깥)으로 끝난다
      const tail = '</div></div></div>';
      const [open] = plainOut.match(scrollerTag)!;
      const inner = plainOut.slice(plainOut.indexOf(open) + open.length, -tail.length);
      const [openWith, scrollerClass] = out.match(scrollerTag)!;
      const expected = `${openWith}<div class="mx-auto w-full ${col}">${inner}</div>${tail}`;
      expect(out.slice(-expected.length)).toBe(expected);
      // 양쪽 스크롤 막대 자리를 같게 — 칸 가운데가 굴림 칸(「새 메시지 보기」 · 바깥 입력 줄)의 가운데와 맞는다
      expect(scrollerClass!.split(' ')).toContain('[scrollbar-gutter:stable_both-edges]');
    });
  }
  it('주지 않으면 감싸는 칸 · 스크롤 막대 자리 설정이 없다', () => {
    const out = render(cases['앞쪽 불러오기']!);
    expect(out).not.toContain('mx-auto w-full');
    expect(out).not.toContain('scrollbar-gutter');
  });
  it('className 은 그대로 바깥 상자에 — 굴림 칸을 좁히지 않는다', () => {
    const out = render({ ...cases['기본']!, className: 'h-120', contentClassName: col });
    expect(out.startsWith('<div class="flex min-h-0 min-w-0 flex-col h-120">')).toBe(true);
    expect(out.match(scrollerTag)![1]).not.toContain(col);
  });
  it('빈 문자열이면 주지 않은 것과 같다', () => expect(render({ ...cases['기본']!, contentClassName: '' })).toBe(render(cases['기본']!)));
});
