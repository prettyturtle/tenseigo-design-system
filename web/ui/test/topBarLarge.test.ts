// TopBar 큰 제목(large) — 쓰지 않으면 예전 그림과 글자 하나까지 같고, 쓰면 서버 그림은 펼친 상태
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { barTitleOpacity, largeTitleProgress, TopBar } from '../src/navigation/TopBar.tsx';

const html = (props: Parameters<typeof TopBar>[0]) => renderToStaticMarkup(h(TopBar, props));
const noop = () => {};

describe('large 를 쓰지 않으면 그림이 그대로', () => {
  it('제목만', () => {
    expect(html({ title: '단어장' })).toMatchInlineSnapshot(`"<header class="border-b bg-surface transition-colors duration-base ease-standard border-transparent pt-[env(safe-area-inset-top)]"><div class="grid min-h-(--top-bar-height) items-center gap-1 px-2 grid-cols-[1fr_minmax(0,max-content)_1fr]"><div class="flex min-w-0 items-center gap-1 justify-self-start"></div><div class="min-w-0 py-1 text-center"><h1 class="block truncate text-body font-semibold" title="단어장">단어장</h1></div><div class="flex min-w-0 items-center gap-1 justify-self-end"></div></div></header>"`);
  });
  it('뒤로 · 부제 · 동작 · 스크롤됨', () => {
    expect(html({ title: '先輩に挨拶', subtitle: '3과 · 장면 2/4', onBack: noop, actions: h('button', null, 'x'), scrolled: true })).toMatchInlineSnapshot(`"<header class="border-b bg-surface transition-colors duration-base ease-standard border-border pt-[env(safe-area-inset-top)]"><div class="grid min-h-(--top-bar-height) items-center gap-1 px-2 grid-cols-[1fr_minmax(0,max-content)_1fr]"><div class="flex min-w-0 items-center gap-1 justify-self-start"><button type="button" aria-label="뒤로" class="hit-area pressable disabled-state inline-grid shrink-0 cursor-pointer place-items-center rounded-full select-none [--press-scale:var(--motion-press-scale-icon)] outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus size-(--icon-button-size-md) text-text aria-pressed:bg-accent-soft aria-pressed:text-accent-strong"><span class="grid place-items-center [grid-area:1/1]"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left shrink-0 [stroke-width:var(--icon-stroke)] size-(--icon-size-md) transition-[fill] duration-fast ease-standard" aria-hidden="true" focusable="false"><path d="m15 18-6-6 6-6"></path></svg></span></button></div><div class="min-w-0 py-1 text-center"><h1 class="block truncate text-body font-semibold" title="先輩に挨拶">先輩に挨拶</h1><p class="truncate text-caption text-text-muted">3과 · 장면 2/4</p></div><div class="flex min-w-0 items-center gap-1 justify-self-end"><button>x</button></div></div></header>"`);
  });
  it('왼쪽 정렬 · leading · 안전 영역 없음 · h2', () => {
    expect(html({ title: '유키', align: 'start', leading: h('span', null, 'a'), safeArea: false, titleAs: 'h2' })).toMatchInlineSnapshot(`"<header class="border-b bg-surface transition-colors duration-base ease-standard border-transparent"><div class="grid min-h-(--top-bar-height) items-center gap-1 px-2 grid-cols-[auto_minmax(0,1fr)_auto]"><div class="flex min-w-0 items-center gap-1 justify-self-start"><span>a</span></div><div class="min-w-0 py-1 text-left pl-2"><h2 class="block truncate text-body font-semibold" title="유키">유키</h2></div><div class="flex min-w-0 items-center gap-1 justify-self-end"></div></div></header>"`);
  });
});

describe('largeTitleProgress — 큰 제목이 막대 밑으로 들어간 정도', () => {
  it('막대 바로 아래면 0, 큰 제목 높이만큼 올라가면 1, 그 사이는 비율', () => {
    expect(largeTitleProgress(100, 100, 40)).toBe(0);
    expect(largeTitleProgress(100, 80, 40)).toBe(0.5);
    expect(largeTitleProgress(100, 60, 40)).toBe(1);
  });
  it('범위 밖은 0~1 로 자르고, 아직 못 쟀으면(높이 0) 펼친 상태', () => {
    expect(largeTitleProgress(100, 140, 40)).toBe(0);
    expect(largeTitleProgress(100, 0, 40)).toBe(1);
    expect(largeTitleProgress(100, 50, 0)).toBe(0);
  });
});

describe('barTitleOpacity — 막대 제목', () => {
  it('반쯤 들어간 뒤부터 따라 나타난다', () => {
    expect(barTitleOpacity(0, false)).toBe(0);
    expect(barTitleOpacity(0.5, false)).toBe(0);
    expect(barTitleOpacity(0.75, false)).toBe(0.5);
    expect(barTitleOpacity(1, false)).toBe(1);
  });
  it('동작 줄이기면 중간값 없이 다 들어갔을 때만', () => {
    expect(barTitleOpacity(0.9, true)).toBe(0);
    expect(barTitleOpacity(1, true)).toBe(1);
  });
});

describe('large 서버 그림 — 펼친 상태', () => {
  const out = html({ title: '단어장', subtitle: '128개', large: true, onBack: noop });
  it('읽어 주는 제목은 큰 제목 하나 (막대 제목은 숨김)', () => {
    expect(out.match(/<h1/g)).toHaveLength(1);
    expect(out).toMatch(/<h1 class="[^"]*text-title[^"]*">단어장<\/h1>/);
    expect(out).toMatch(/aria-hidden="true"[^>]*><span[^>]*style="opacity:0"/);
  });
  it('스스로 붙고, 큰 제목 자리를 표시해 화면 틀이 잴 수 있다', () => {
    expect(out).toContain('data-top-bar-large=""');
    expect(out).toContain('data-top-bar-large-title=""');
    expect(out).toMatch(/<header[^>]*class="sticky /);
    expect(out).not.toMatch(/<header[^>]*style=/);
  });
  it('처음에는 아래 선이 없다', () => expect(out).toContain('border-transparent'));
  it('부제는 큰 제목 아래', () => expect(out).toMatch(/단어장<\/h1><p[^>]*>128개<\/p>/));
});
