// lib/focus — 포커스를 못 받는 요소(main · 묶음)도 tabindex=-1 을 달아 받게 하고 옮긴다. SkipLink · BackToTop · TableOfContents · ErrorSummary 옛 코드와 맞춘다
import { describe, expect, it } from 'vitest';
import { focusTarget } from '../src/lib/focus.ts';

type Call = [string, ...unknown[]];
function fake(tabIndex: number, attr: string | null, log: Call[], name = 'el') {
  const attrs = new Map<string, string>(attr === null ? [] : [['tabindex', attr]]);
  return {
    tabIndex,
    hasAttribute: (n: string) => attrs.has(n),
    setAttribute: (n: string, v: string) => {
      attrs.set(n, v);
      log.push(['setAttribute', name, n, v]);
    },
    getAttribute: (n: string) => attrs.get(n) ?? null,
    focus: (...a: unknown[]) => log.push(['focus', name, ...a]),
    scrollIntoView: (...a: unknown[]) => log.push(['scrollIntoView', name, ...a]),
  };
}
type Fake = ReturnType<typeof fake>;
const tabFix = (el: Fake) => {
  if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
};

/* ── 옛 코드 (2026-11-27 그대로, document 대신 요소를 받는다) ── */
const oldSkip = (el: Fake) => {
  tabFix(el);
  el.focus();
};
const oldBackToTop = (el: Fake) => {
  tabFix(el);
  el.focus({ preventScroll: true });
};
const oldToc = (el: Fake, reduced: boolean) => {
  el.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  tabFix(el);
  el.focus({ preventScroll: true });
};
const oldErrorSummary = (el: Fake, label: Fake | null, reduced: boolean) => {
  tabFix(el);
  el.focus({ preventScroll: true });
  (label ?? el).scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
};

const ELEMENTS: [number, string | null][] = [
  [-1, null],
  [0, null],
  [-1, '-1'],
  [0, '0'],
];
const run = (fn: (el: Fake, label: Fake, log: Call[]) => void) =>
  ELEMENTS.map(([t, a]) => {
    const log: Call[] = [];
    fn(fake(t, a, log), fake(-1, null, log, 'label'), log);
    return log;
  });
// TableOfContents 는 굴린 뒤 포커스했고 새 도우미는 포커스 뒤 굴린다 — 포커스가 preventScroll 이라 결과는 같아 순서는 보지 않는다
const sorted = (logs: Call[][]) => logs.map((l) => l.map((c) => JSON.stringify(c)).sort());

describe('focusTarget ≡ 옛 포커스 옮기기', () => {
  it('SkipLink — 굴리기는 브라우저에 맡긴다 (focus() 인자 없음)', () => expect(run((el) => focusTarget(el))).toEqual(run((el) => oldSkip(el))));
  it('BackToTop — preventScroll', () => expect(run((el) => focusTarget(el, { preventScroll: true }))).toEqual(run((el) => oldBackToTop(el))));
  it('TableOfContents — 대상까지 굴리고 포커스, 동작 줄이기면 바로', () => {
    for (const reduced of [false, true]) expect(sorted(run((el) => focusTarget(el, { scrollIntoView: true, reduced })))).toEqual(sorted(run((el) => oldToc(el, reduced))));
  });
  it('ErrorSummary — 칸에 포커스, 라벨까지 굴린다', () => {
    for (const reduced of [false, true]) {
      expect(run((el, label) => focusTarget(el, { scrollIntoView: label, reduced }))).toEqual(run((el, label) => oldErrorSummary(el, label, reduced)));
      expect(run((el) => focusTarget(el, { scrollIntoView: true, reduced }))).toEqual(run((el) => oldErrorSummary(el, null, reduced)));
    }
  });
});
