// Tabs 밀어서 넘기기(swipeable) — 쓰지 않으면 예전 그림과 글자 하나까지 같다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tabs, type TabsProps } from '../src/navigation/Tabs.tsx';

const html = (props: TabsProps) => renderToStaticMarkup(h(Tabs, props));
const PANELS = [
  { id: 'line', label: '대사', content: h('p', null, 'A') },
  { id: 'words', label: '단어', count: 3, content: h('p', null, 'B') },
  { id: 'listen', label: '듣기', disabled: true, content: h('p', null, 'C') },
];

describe('swipeable 을 쓰지 않으면 그림이 그대로', () => {
  it('패널 있는 밑줄 탭', () => {
    expect(html({ label: '장면 보기', items: PANELS, defaultValue: 'words' })).toMatchInlineSnapshot(`"<div class="min-w-0"><div role="tablist" aria-label="장면 보기" class="flex min-w-0 overflow-x-auto overflow-y-hidden [scrollbar-width:none] border-b border-border"><button type="button" role="tab" id="_R_0_-tab-line" aria-selected="false" aria-controls="_R_0_-panel-line" tabindex="-1" class="pressable relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-label whitespace-nowrap select-none outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled-state h-(--tabs-height) px-3 text-text-muted hover:text-text"><span class="relative">대사</span></button><button type="button" role="tab" id="_R_0_-tab-words" aria-selected="true" aria-controls="_R_0_-panel-words" tabindex="0" class="pressable relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-label whitespace-nowrap select-none outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled-state h-(--tabs-height) px-3 text-text"><span aria-hidden="true" class="absolute inset-x-2 bottom-0 h-(--tabs-indicator) rounded-full bg-accent-strong"></span><span class="relative">단어</span><span class="relative text-caption text-text-subtle tabular-nums">3</span></button><button type="button" role="tab" id="_R_0_-tab-listen" aria-selected="false" aria-controls="_R_0_-panel-listen" tabindex="-1" disabled="" class="pressable relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-label whitespace-nowrap select-none outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled-state h-(--tabs-height) px-3 text-text-muted hover:text-text"><span class="relative">듣기</span></button></div><div class="grid pt-4"><div role="tabpanel" id="_R_0_-panel-line" aria-labelledby="_R_0_-tab-line" tabindex="-1" inert="" class="min-w-0 [grid-area:1/1] rounded-md outline-offset-2 transition-opacity duration-base ease-standard focus-visible:outline-2 focus-visible:outline-focus invisible opacity-0"><p>A</p></div><div role="tabpanel" id="_R_0_-panel-words" aria-labelledby="_R_0_-tab-words" tabindex="0" class="min-w-0 [grid-area:1/1] rounded-md outline-offset-2 transition-opacity duration-base ease-standard focus-visible:outline-2 focus-visible:outline-focus opacity-100"><p>B</p></div><div role="tabpanel" id="_R_0_-panel-listen" aria-labelledby="_R_0_-tab-listen" tabindex="-1" inert="" class="min-w-0 [grid-area:1/1] rounded-md outline-offset-2 transition-opacity duration-base ease-standard focus-visible:outline-2 focus-visible:outline-focus invisible opacity-0"><p>C</p></div></div></div>"`);
  });
  it('패널 없는 soft · fill', () => {
    expect(html({ label: '거르기', variant: 'soft', fill: true, items: PANELS.map(({ id, label }) => ({ id, label })) })).toMatchInlineSnapshot(`"<div class="min-w-0"><div role="tablist" aria-label="거르기" class="flex min-w-0 overflow-x-auto overflow-y-hidden [scrollbar-width:none] gap-1 py-1"><button type="button" role="tab" id="_R_0_-tab-line" aria-selected="true" tabindex="0" class="pressable relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-label whitespace-nowrap select-none outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled-state flex-1 hit-area h-(--tabs-soft-height) rounded-full px-4 text-accent-strong"><span aria-hidden="true" class="absolute inset-0 rounded-full bg-accent-soft"></span><span class="relative">대사</span></button><button type="button" role="tab" id="_R_0_-tab-words" aria-selected="false" tabindex="-1" class="pressable relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-label whitespace-nowrap select-none outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled-state flex-1 hit-area h-(--tabs-soft-height) rounded-full px-4 text-text-muted hover:text-text"><span class="relative">단어</span></button><button type="button" role="tab" id="_R_0_-tab-listen" aria-selected="false" tabindex="-1" class="pressable relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-label whitespace-nowrap select-none outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled-state flex-1 hit-area h-(--tabs-soft-height) rounded-full px-4 text-text-muted hover:text-text"><span class="relative">듣기</span></button></div></div>"`);
  });
});

describe('swipeable', () => {
  it('패널이 없으면 아무것도 바뀌지 않는다', () => {
    const items = PANELS.map(({ id, label }) => ({ id, label }));
    expect(html({ label: '거르기', items, swipeable: true })).toBe(html({ label: '거르기', items }));
  });
  const out = html({ label: '장면 보기', items: PANELS, defaultValue: 'words', swipeable: true });
  it('패널을 가로로 늘어놓고 장마다 멈춘다 (scroll-snap)', () => {
    expect(out).toMatch(/class="[^"]*\bsnap-x\b[^"]*\bsnap-mandatory\b[^"]*"/);
    expect(out).toMatch(/class="[^"]*\boverscroll-x-contain\b/);
    expect(out.match(/snap-start/g)).toHaveLength(3);
  });
  it('탭 줄은 그대로 (키보드 · 읽기)', () => {
    const tablist = (s: string) => /<div role="tablist"[\s\S]*?<\/div>/.exec(s)![0];
    expect(tablist(out)).toBe(tablist(html({ label: '장면 보기', items: PANELS, defaultValue: 'words' })));
  });
  it('서버 그림은 고른 패널을 맨 앞에 세운다 — 스크롤 자리는 화면이 뜨기 전에 못 옮기고, 패널을 숨기면 높이가 들썩인다', () => {
    const panels = [...out.matchAll(/<div[^>]*role="tabpanel"[^>]*>/g)].map((x) => x[0]);
    expect(panels).toHaveLength(3);
    expect(panels[1]).toContain('order-first');
    expect(panels[1]).toContain('tabindex="0"');
    expect(panels[1]).not.toContain('inert');
    expect(panels[0]).not.toContain('order-first');
    expect(panels[0]).not.toContain('hidden=""');
    expect(panels[0]).toContain('inert=""');
  });
  it('꺼진 탭의 패널은 넘겨서도 닿지 않는다', () => {
    const panels = [...out.matchAll(/<div[^>]*role="tabpanel"[^>]*>/g)].map((x) => x[0]);
    expect(panels[2]).toContain('hidden=""');
  });
  it('밀어서 넘기는 동안 옆 패널이 보여야 하므로 투명도로 숨기지 않는다', () => expect(out).not.toMatch(/tabpanel[^>]*invisible/));
});
