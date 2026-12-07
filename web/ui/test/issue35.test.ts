// 결함 #35 — AnimatePresence initial={false}(ScreenStack · 쓰는 앱의 화면 전환) 아래에서 나중에 연 창의 들어오는 움직임이 건너뛰어졌다.
// 그 「처음 그림 막기」가 아래 모든 부품에 새어(PresenceContext 는 portal 도 건넌다) 시트가 첫 그림부터 제자리 · 막 투명도 1 로 떴다.
// 서버 그림(renderToStaticMarkup)은 motion 요소의 시작 모습을 style 로 그린다 — 막혔으면 animate 값, 아니면 initial 값이 보인다.
// 서버 그림은 첫 그림뿐이라 「붙은 뒤」는 useCommitted 를 true 로 바꿔 흉내 낸다 — 그 자리에서 새로 붙는 요소가 보는 값을 본다.
import { AnimatePresence, motion, PresenceContext } from 'motion/react';
import { createElement as h, useContext, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { Button } from '../src/actions/Button.tsx';
import { SaveBar } from '../src/backoffice/SaveBar.tsx';
import { Banner } from '../src/feedback/Banner.tsx';
import { InlineAlert } from '../src/feedback/InlineAlert.tsx';
import { Progress } from '../src/feedback/Progress.tsx';
import { Skeleton } from '../src/feedback/Skeleton.tsx';
import { Spinner } from '../src/feedback/Spinner.tsx';
import { toast, Toaster } from '../src/feedback/Toast.tsx';
import { CharacterReaction } from '../src/learning/CharacterReaction.tsx';
import { Flashcard } from '../src/learning/Flashcard.tsx';
import { PresenceReset } from '../src/lib/motion.ts';
import { ScreenStack } from '../src/navigation/ScreenStack.tsx';
import { Dialog } from '../src/overlays/Dialog.tsx';
import { Lightbox } from '../src/overlays/Lightbox.tsx';
import { Popover } from '../src/overlays/Popover.tsx';
import { Sheet } from '../src/overlays/Sheet.tsx';

const commit = vi.hoisted(() => ({ done: false }));
// 창은 화면이 뜬 뒤에야 문서 아래로 옮겨 그린다 — 「뜬 뒤 첫 그림」을 서버 그림으로 보려고 뜸 여부를 켜고 portal 은 제자리에 그린다
vi.mock('../src/lib/useHydrated.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/lib/useHydrated.ts')>()),
  useHydrated: () => true,
  useCommitted: () => commit.done,
}));
vi.mock('react-dom', async (importOriginal) => ({ ...(await importOriginal<typeof import('react-dom')>()), createPortal: (node: ReactNode) => node }));
beforeAll(() => vi.stubGlobal('document', { body: {} }));
afterAll(() => vi.unstubAllGlobals());
afterEach(() => {
  commit.done = false;
});
/** 막는 부품이 붙은 뒤 — 그 아래에 새로 붙는 요소가 보는 값 */
const afterCommit = <T>(f: () => T) => {
  commit.done = true;
  try {
    return f();
  } finally {
    commit.done = false;
  }
};

const html = (n: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(n);
/** 쓰는 앱의 화면 전환 — 첫 화면은 움직이지 않게 initial={false} */
const routeTransition = (child: ReactNode) => h(AnimatePresence, { initial: false }, h('div', { key: 'route' }, child));
const stack = (node: ReactNode) => h(ScreenStack, { screens: [{ key: 'home', node }] });
/** 투명도 0 에서 시작해야 하는 움직임 */
const probe = h(motion.div, { id: 'probe', initial: { opacity: 0 }, animate: { opacity: 1 } });
const probeStyle = (out: string) => /<div id="probe" style="([^"]*)"/.exec(out)?.[1];
/** 이 자리에서 보이는 presence — 막는 initial 은 false */
function PresenceProbe() {
  const ctx = useContext(PresenceContext);
  return h('i', { 'data-presence': ctx === null ? 'none' : `initial=${String(ctx.initial)} present=${String(ctx.isPresent)}` });
}
const presenceOf = (out: string) => /data-presence="([^"]*)"/.exec(out)?.[1];

describe('ScreenStack 첫 화면 안의 시트 (결함 #35)', () => {
  const sheet = (body: ReactNode = 'x') => h(Sheet, { open: true, title: '고르기', children: body });
  // 창은 늘 첫 그림 뒤에 붙으므로 붙은 뒤 값으로 본다 — 창 자신은 곧바로 막기를 끊는다
  it('패널은 화면 아래(translateY 100%)에서, 막은 투명도 0 에서 시작한다', () => {
    const out = afterCommit(() => html(stack(sheet())));
    expect(out).toMatch(/<div aria-hidden="true" class="absolute inset-0 bg-scrim" style="opacity:0"/);
    expect(out).toContain('transform:translateY(100%)');
  });
  it('화면 칸이 아직 첫 그림이어도 시트는 막히지 않는다 (창은 곧바로 끊는다)', () => {
    expect(html(stack(sheet()))).toContain('transform:translateY(100%)');
  });
  it('시트 안 내용도 막히지 않는다', () => {
    expect(probeStyle(html(stack(sheet(probe))))).toBe('opacity:0');
  });
});

describe('쓰는 앱의 AnimatePresence initial={false} 아래의 창', () => {
  it('Dialog 카드는 0.94배 · 투명도 0 에서 떠오른다', () => {
    const out = html(routeTransition(h(Dialog, { open: true, title: '지울까요?' })));
    expect(out).toMatch(/style="opacity:0;transform:translateY\(8px\) scale\(0\.94\)"/);
  });
  it('Lightbox 바탕은 투명도 0 에서 시작한다', () => {
    const out = html(routeTransition(h(Lightbox, { open: true, images: [{ src: '/a.png', alt: '그림' }] })));
    expect(out).toMatch(/<div aria-hidden="true" class="fixed inset-0 bg-bg" style="opacity:0"/);
  });
  it('Sheet 도 아래에서 올라온다', () => {
    expect(html(routeTransition(h(Sheet, { open: true, title: 't' })))).toContain('transform:translateY(100%)');
  });
  it('Popover 는 제 AnimatePresence 가 이미 막음을 끊는다 (지금처럼)', () => {
    const trigger = (p: object) => h('button', p, '열기');
    const out = html(routeTransition(h(Popover, { defaultOpen: true, label: '도움말', trigger, children: '본문' })));
    expect(out).toMatch(/popover="manual"[^>]*style="[^"]*opacity:0/);
  });
});

describe('ScreenStack 화면 안 내용', () => {
  it('첫 그림은 전과 같다 — 첫 화면과 함께 그려진 내용은 다 끝난 모습으로 뜬다', () => {
    expect(probeStyle(html(stack(probe)))).toBe('opacity:1');
    expect(presenceOf(html(stack(h(PresenceProbe))))).toBe('initial=false present=true');
  });
  it('화면이 붙은 뒤 새로 붙는 내용은 막히지 않는다', () => {
    expect(probeStyle(afterCommit(() => html(stack(probe))))).toBe('opacity:0');
  });
  it('막기만 빠지고 화면의 presence 는 그대로 본다 (나가는 중인지 알 수 있다)', () => {
    expect(presenceOf(afterCommit(() => html(stack(h(PresenceProbe)))))).toBe('initial=undefined present=true');
  });
  it('첫 화면 칸은 여전히 미끄러져 들어오지 않는다', () => {
    for (const out of [html(stack('홈')), afterCommit(() => html(stack('홈')))]) {
      const layer = /<div data-screen="home"[^>]*>/.exec(out)![0];
      expect(layer).not.toContain('translateX(100%)');
      expect(layer).not.toContain('opacity:0');
    }
  });
});

describe('처음 그림을 막는 다른 부품 — 첫 그림은 그대로, 뒤에 끼운 내용은 막지 않는다', () => {
  const cases: [string, (p: ReactNode) => ReactNode, RegExp][] = [
    ['Banner (행동 자리)', (p) => h(Banner, { title: '안내', action: p, children: '본문' }), /^<div class="overflow-hidden" style="height:auto;opacity:1">/],
    ['InlineAlert (행동 자리)', (p) => h(InlineAlert, { title: '확인', action: p, children: '본문' }), /^<div class="overflow-hidden" style="height:auto;opacity:1"><div role="status" class="[^"]*" style="transform:none"/],
    ['SaveBar (글 자리)', (p) => h(SaveBar, { dirty: true, onSave: () => {}, message: p }), /^<div role="region"[^>]*style="opacity:1;transform:none"/],
    ['Flashcard (소리 버튼 자리)', (p) => h(Flashcard, { word: '猫', meaning: '고양이', flipped: false, onFlippedChange: () => {}, audio: p }), /style="opacity:1;transform:none"/],
    ['CharacterReaction (그림 자리)', (p) => h(CharacterReaction, { state: 'idle', art: { idle: p } }), /<span aria-hidden="true" class="col-start-1[^"]*" style="opacity:1">/],
  ];
  for (const [name, part, shell] of cases) {
    it(`${name}: 첫 그림은 전과 같고 부품 자신도 움직이지 않는다`, () => {
      const out = html(part(probe));
      expect(out).toMatch(shell);
      expect(probeStyle(out)).toBe('opacity:1');
    });
    it(`${name}: 붙은 뒤 끼운 내용은 막히지 않는다`, () => {
      expect(probeStyle(afterCommit(() => html(part(probe))))).toBe('opacity:0');
    });
  }
  it('Toast: 토스트 영역이 붙을 때 이미 있던 토스트는 첫 그림 그대로, 붙은 뒤 끼운 내용은 막히지 않는다', () => {
    toast({ message: probe });
    try {
      expect(probeStyle(html(h(Toaster)))).toBe('opacity:1');
      expect(probeStyle(afterCommit(() => html(h(Toaster))))).toBe('opacity:0');
    } finally {
      toast.dismiss();
    }
  });
});

describe('끝없이 도는 움직임 — 막힌 자리에서 처음 그려져도 멈추지 않는다', () => {
  // 막히면 도착 값(rotate 360 · 투명도 키프레임의 마지막)으로 그려지고 반복이 시작되지 않는다. 안 막히면 시작 값이 그려지지 않는다
  it('Spinner 는 rotate(360deg) 에 멈춰 그려지지 않는다', () => {
    const out = html(routeTransition(h(Spinner, {})));
    expect(out).toMatch(/<svg [^>]*aria-hidden="true">/);
    expect(out).not.toContain('rotate(360deg)');
  });
  it('막힌 자리에 처음부터 있던 로딩 버튼 · 저장 중 SaveBar 의 Spinner 도', () => {
    expect(html(stack(h(Button, { loading: true, children: '저장' })))).not.toContain('rotate(360deg)');
    expect(html(h(SaveBar, { dirty: true, saving: true, onSave: () => {} }))).not.toContain('rotate(360deg)');
  });
  it('원형 Progress(끝없음)도 rotate(360deg) 에 멈추지 않는다', () => {
    expect(html(routeTransition(h(Progress, { label: '불러오는 중', variant: 'ring', indeterminate: true })))).not.toContain('rotate(360deg)');
  });
  it('Skeleton 은 숨쉬기 마지막 값(opacity:1)에 멈추지 않는다', () => {
    expect(html(routeTransition(h(Skeleton, { shape: 'text' })))).not.toContain('opacity:1');
    expect(html(routeTransition(h(Skeleton, { shape: 'circle' })))).not.toContain('opacity:1');
  });
});

describe('PresenceReset — 나가는 쪽 값은 그대로 넘긴다', () => {
  const fnA = () => () => {};
  const fnB = () => {};
  const parent = { id: 'p', initial: false as const, isPresent: false, register: fnA, onExitComplete: fnB, custom: 'pop' };
  const seen = (value: object | null, deferred?: boolean) => {
    let got: unknown;
    function Capture() {
      got = useContext(PresenceContext);
      return null;
    }
    html(h(PresenceContext.Provider, { value: value as never }, h(PresenceReset, { deferred }, h(Capture))));
    return got as Record<string, unknown> | null;
  };
  for (const [mode, deferred] of [
    ['바로', false],
    ['붙은 뒤(deferred)', true],
  ] as const) {
    it(`${mode}: initial 만 빠지고 isPresent · register · onExitComplete · custom 은 그대로`, () => {
      const got = deferred ? afterCommit(() => seen(parent, true)) : seen(parent);
      expect(got).not.toBe(parent);
      expect(got).toMatchObject({ id: 'p', isPresent: false, custom: 'pop' });
      expect(got!.initial).toBeUndefined();
      expect(got!.register).toBe(fnA);
      expect(got!.onExitComplete).toBe(fnB);
    });
    it(`${mode}: 위가 막지 않으면 받은 값을 그대로(같은 객체) 넘긴다`, () => {
      const open = { ...parent, initial: undefined };
      expect(deferred ? afterCommit(() => seen(open, true)) : seen(open)).toBe(open);
      expect(seen(null, deferred)).toBeNull();
    });
  }
  it('붙은 뒤(deferred): 첫 그림에서는 받은 값을 그대로 넘긴다', () => {
    expect(seen(parent, true)).toBe(parent);
  });
});
