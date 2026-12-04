// Tabs 패널 높이(panelHeight) — 'selected' 면 고른 패널만 높이를 차지한다. 주지 않으면 예전 그림과 글자 하나까지 같다 (tabsSwipe.test.ts 스냅숏)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tabs, type TabsProps } from '../src/navigation/Tabs.tsx';

const html = (props: TabsProps) => renderToStaticMarkup(h(Tabs, props));
const PANELS = [
  { id: 'summary', label: '요약', content: h('p', null, 'A') },
  { id: 'list', label: '목록', count: 3, content: h('p', null, 'B') },
  { id: 'words', label: '단어', disabled: true, content: h('p', null, 'C') },
];
const panelsOf = (s: string) => [...s.matchAll(/<div[^>]*role="tabpanel"[^>]*>/g)].map((x) => x[0]);

describe('panelHeight', () => {
  it("'tallest' 는 주지 않은 것과 같다", () => {
    expect(html({ label: '기록', items: PANELS, defaultValue: 'list', panelHeight: 'tallest' })).toBe(html({ label: '기록', items: PANELS, defaultValue: 'list' }));
  });

  const out = html({ label: '기록', items: PANELS, defaultValue: 'list', panelHeight: 'selected' });
  it("'selected' — 고르지 않은 패널은 높이 0 으로 접어 자리를 내준다 (display none 이 아니라 안쪽 크기 재기 · scrollTo 가 그대로)", () => {
    const panels = panelsOf(out);
    expect(panels).toHaveLength(3);
    for (const i of [0, 2]) {
      expect(panels[i]).not.toContain('hidden=""');
      expect(panels[i]).toContain('inert=""');
      expect(panels[i]).toMatch(/class="[^"]*\binvisible opacity-0 h-0 overflow-hidden\b/);
    }
    expect(panels[1]).not.toMatch(/\bh-0\b/);
  });
  it("'selected' — 패널은 모두 그려 둔다 (탭의 aria-controls 가 가리킬 곳 · 패널 안 상태 보존)", () => {
    for (const id of ['summary', 'list', 'words']) {
      expect(out).toContain(`aria-controls="_R_0_-panel-${id}"`);
      expect(out).toContain(`id="_R_0_-panel-${id}"`);
    }
    expect(out).toContain('<p>A</p>');
    expect(out).toContain('<p>C</p>');
  });
  it("'selected' — 나타남은 tallest 와 같은 투명도 전환이라 @starting-style 이 필요 없다", () => expect(out).not.toContain('starting:'));
  it("'selected' — 고른 패널 · 탭 줄 · 읽기 연결은 기본과 같다", () => {
    const base = html({ label: '기록', items: PANELS, defaultValue: 'list' });
    const tablist = (s: string) => /<div role="tablist"[\s\S]*?<\/div>/.exec(s)![0];
    expect(tablist(out)).toBe(tablist(base));
    expect(panelsOf(out)[1]).toBe(panelsOf(base)[1]);
  });
  it('swipeable 과 함께면 무시한다 — 넘기는 동안 옆 패널이 보여야 한다', () => {
    expect(html({ label: '기록', items: PANELS, swipeable: true, panelHeight: 'selected' })).toBe(html({ label: '기록', items: PANELS, swipeable: true }));
  });
  it('패널이 없으면 아무것도 바뀌지 않는다', () => {
    const items = PANELS.map(({ id, label }) => ({ id, label }));
    expect(html({ label: '거르기', items, panelHeight: 'selected' })).toBe(html({ label: '거르기', items }));
  });
});
