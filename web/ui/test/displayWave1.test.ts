// 중복 정리 1차(보여 주기 · 알림 · 이동) — 합친 뒤에도 모양 · 구조가 그대로인지, 새 속성이 약속대로 그리는지
import { Bell, Home } from 'lucide-react';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Link } from '../src/actions/Link.tsx';
import { HEAT_LEVEL_LABELS, heatLevelLabels } from '../src/data-display/CalendarHeatmap.tsx';
import { Card } from '../src/data-display/Card.tsx';
import { DeviceFrame } from '../src/data-display/DeviceFrame.tsx';
import { Image } from '../src/data-display/Image.tsx';
import { ListItem } from '../src/data-display/List.tsx';
import { Badge } from '../src/feedback/Badge.tsx';
import { EmptyState } from '../src/feedback/EmptyState.tsx';
import { progressRatio } from '../src/feedback/Progress.tsx';
import { AppScreen } from '../src/navigation/AppScreen.tsx';
import { TabBar } from '../src/navigation/TabBar.tsx';
import { TableOfContents } from '../src/navigation/TableOfContents.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const classOf = (markup: string) => /class="([^"]+)"/.exec(markup)![1]!;

describe('EmptyState tone · headingLevel', () => {
  it('tone 을 안 주면 지금까지처럼 계절색 동그라미', () => {
    expect(html(h(EmptyState, { icon: Bell, title: 'x' }))).toContain('bg-accent-soft text-accent-strong');
  });
  it('tone 마다 동그라미 색', () => {
    expect(html(h(EmptyState, { icon: Bell, title: 'x', tone: 'success' }))).toContain('bg-success-soft text-success');
    expect(html(h(EmptyState, { icon: Bell, title: 'x', tone: 'danger' }))).toContain('bg-danger-soft text-danger');
    expect(html(h(EmptyState, { icon: Bell, title: 'x', tone: 'neutral' }))).toContain('bg-surface-2 text-text-muted');
  });
  it('headingLevel 을 주면 제목이 그 단계로 읽힌다 — 모양(글자 클래스)은 그대로', () => {
    const plain = html(h(EmptyState, { title: '비었어요' }));
    const heading = html(h(EmptyState, { title: '비었어요', headingLevel: 3 }));
    expect(plain).not.toContain('role="heading"');
    expect(heading).toContain('role="heading" aria-level="3"');
    expect(heading).not.toMatch(/<h[1-6]/);
    expect(heading.replace(' role="heading" aria-level="3"', '')).toBe(plain);
  });
});

describe('TabBar 새 소식 표시 → Badge', () => {
  const items = [
    { id: 'a', label: '홈', icon: Home, badge: true },
    { id: 'b', label: '알림', icon: Bell, badge: 3 },
    { id: 'c', label: '단어', icon: Bell, badge: 120 },
  ];
  const out = html(h(TabBar, { items }));
  it('숫자는 Badge 숫자 배지(위험 색)에 탭 막대 크기 토큰 — 99 넘으면 99+', () => {
    const badgeBase = classOf(html(h(Badge, { tone: 'danger', count: 3 }))).split(' ').slice(0, 9).join(' ');
    expect(out).toContain(badgeBase);
    expect(out).toContain('h-(--tab-bar-badge)');
    expect(out).toContain('>3</span>');
    expect(out).toContain('>99+</span>');
  });
  it('점은 Badge 점에 탭 막대 점 크기', () => {
    expect(out).toContain('inline-block size-2 shrink-0 rounded-full bg-danger text-on-danger');
    expect(out).toContain('size-(--tab-bar-dot)');
  });
  it('이름은 지금처럼 버튼이 읽는다 — 배지는 따로 읽히지 않는다', () => {
    expect(out).toContain('aria-label="알림, 새 소식 3개"');
    expect(out).not.toContain('role="img"');
  });
});

describe('ListItem trailingAction', () => {
  it('뒤 동작은 줄의 누름 영역 밖, 같은 줄 안의 따로 눌리는 칸', () => {
    const out = html(h('ul', null, h(ListItem, { title: '제목', onPress: () => {}, trailingAction: h('button', { type: 'button', 'data-act': '' }, '읽음') })));
    const rowEnd = out.indexOf('</button>');
    expect(rowEnd).toBeGreaterThan(-1);
    expect(out.indexOf('data-act')).toBeGreaterThan(rowEnd);
    expect(out).toMatch(/^<ul><li class="[^"]*\bflex\b/);
  });
  it('trailingAction 이 없으면 지금 그대로', () => {
    const out = html(h('ul', null, h(ListItem, { title: '제목', onPress: () => {} })));
    expect(out).toMatch(/^<ul><li class="min-w-0"><button/);
  });
});

describe('CalendarHeatmap 단계 이름은 사전에서', () => {
  it('한국어 · 일본어 사전에 네 단계', () => {
    expect(heatLevelLabels(UI_TEXT.ko)).toEqual(['기록 없음', '조금', '보통', '많이']);
    expect(heatLevelLabels(UI_TEXT.ja)).toHaveLength(4);
    expect(heatLevelLabels(UI_TEXT.ja).join('')).not.toMatch(/[가-힣]/);
  });
  it('예전 상수는 한국어 사전 값 그대로 (하위 호환)', () => {
    expect([...HEAT_LEVEL_LABELS]).toEqual(['기록 없음', '조금', '보통', '많이']);
  });
});

describe('Link subtle — 바닥 줄 링크 모양', () => {
  const out = html(h(Link, { href: '/terms', variant: 'subtle', children: '이용약관' }));
  it('흐린 글자 · 누르는 높이 44 · 꾸밈 없음', () => {
    for (const c of ['hit-area', 'pressable', 'inline-flex', 'min-h-(--size-touch)', 'items-center', 'rounded-sm', 'px-1', 'text-text-muted']) expect(out).toContain(c);
    expect(out).not.toContain('text-accent-strong');
    expect(out).not.toContain('underline');
    expect(out).not.toContain('<svg');
  });
});

describe('작은 고침', () => {
  it('Progress 비율 — 값이 수가 아니면 0 (예전엔 NaN 너비)', () => {
    expect(progressRatio(Number.NaN, 10)).toBe(0);
    expect(progressRatio(5, 10)).toBe(0.5);
    expect(progressRatio(20, 10)).toBe(1);
  });
  it('목차 지금 절은 굵기를 바꾸지 않는다 (Sidebar 와 같게)', () => {
    const out = html(h(TableOfContents, { items: [{ id: 'a', label: '인사' }] }));
    expect(out).not.toContain('font-semibold text-accent-strong');
  });
});

describe('DeviceFrame phone height · scroll', () => {
  const phone = (p: Record<string, unknown>) => html(h(DeviceFrame, { ...p, children: h('p', null, '화면') }));
  it('기본은 기기 비율 + 틀 안이 굴러감 (지금 그대로)', () => {
    const out = phone({});
    expect(out).toContain('aspect-ratio:320 / 568');
    expect(out).toContain('overflow-y-auto');
    expect(out).toContain('tabindex="0"');
    // 일부러 둔 세로 굴림 칸 — 하이드레이션 점검이 넘침 경고에서 뺀다
    expect(out).toContain('data-scroll-region="y"');
  });
  it('height 를 주면 비율 대신 그 높이', () => {
    const out = phone({ height: 520 });
    expect(out).toContain('height:520px');
    expect(out).not.toContain('aspect-ratio');
  });
  it('브라우저 화면은 가로 · 세로로 굴러 빈 값 표지(양쪽)', () => {
    expect(phone({ device: 'browser' })).toContain('data-scroll-region=""');
  });
  it("scroll='none' 이면 굴리는 칸 · 포커스 자리가 없다", () => {
    const out = phone({ scroll: 'none' });
    expect(out).not.toContain('overflow-y-auto');
    expect(out).not.toContain('tabindex');
    expect(out).not.toContain('data-scroll-region');
    expect(out).toContain('<p>화면</p>');
  });
});

describe('AppScreen aside', () => {
  it('없으면 본문에 아이들이 바로 (지금 그대로)', () => {
    const out = html(h(AppScreen, { children: h('p', null, '본문') }));
    expect(out).not.toContain('<aside');
    expect(out).toMatch(/<main class="[^"]*"><p>본문<\/p><\/main>/);
  });
  it('있으면 본문 열 + 옆 패널 — 넓은 화면에서 두 칸, 위 막대 아래에 붙는다', () => {
    const out = html(h(AppScreen, { aside: h('p', null, '옆'), children: h('p', null, '본문') }));
    expect(out).toContain('lg:grid-cols-[minmax(0,1fr)_minmax(0,var(--popover-max-width))]');
    expect(out).toMatch(/<aside class="[^"]*lg:sticky[^"]*"><p>옆<\/p><\/aside>/);
    expect(out.indexOf('본문')).toBeLessThan(out.indexOf('옆'));
    expect(out).toContain('--app-screen-top:0px');
  });
});

describe('ListItem as — 다른 줄 안에 넣기', () => {
  it("as='div' 면 li 가 아니고 줄 사이 선도 감싼 줄에 맡긴다", () => {
    const out = html(h(ListItem, { as: 'div', title: '하나', onPress: () => {} }));
    expect(out).toMatch(/^<div class="min-w-0"><button/);
    expect(out).not.toContain('<li');
    expect(out).not.toContain('shadow-[inset_0_-1px_0_var(--color-border)]');
  });
  it('기본은 li + 줄 사이 선 (지금 그대로)', () => {
    const out = html(h(ListItem, { title: '하나' }));
    expect(out).toMatch(/^<li class="min-w-0">/);
    expect(out).toContain('shadow-[inset_0_-1px_0_var(--color-border)] [li:last-child_&amp;]:shadow-none');
  });
});

describe('Card href 의 target · rel', () => {
  it("target='_blank' 면 새 창 · noopener · 「새 창」을 읽는다", () => {
    const out = html(h(Card, { href: 'https://example.com', target: '_blank', title: '바깥 글' }));
    expect(out).toContain('target="_blank"');
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain('<span class="sr-only"> (새 창)</span>');
  });
  it("rel 을 주면 그것에 더한다 — target='_blank' 면 noopener · noreferrer 는 늘 붙는다", () => {
    expect(html(h(Card, { href: '/a', target: '_blank', rel: 'nofollow noopener', title: 'x' }))).toContain('rel="nofollow noopener noreferrer"');
    expect(html(h(Card, { href: '/a', target: '_blank', rel: 'nofollow', title: 'x' }))).toContain('rel="nofollow noopener noreferrer"');
    expect(html(h(Card, { href: '/a', rel: 'nofollow', title: 'x' }))).toContain('rel="nofollow"');
  });
  it('이름 붙인 창 · _BLANK 도 새 창 — 「새 창」 을 읽고 noopener', () => {
    for (const target of ['_BLANK', 'preview']) {
      const out = html(h(Card, { href: '/a', target, title: 'x' }));
      expect(out).toContain('<span class="sr-only"> (새 창)</span>');
      expect(out).toContain('rel="noopener noreferrer"');
    }
    expect(html(h(Card, { href: '/a', target: '_self', title: 'x' }))).not.toContain('(새 창)');
  });
  it("Link external 도 rel 에 더한다", () => expect(html(h(Link, { href: 'https://x.dev', external: true, rel: 'nofollow', children: 'x' }))).toContain('rel="nofollow noopener noreferrer"'));
  it('target 이 없으면 지금 그대로 (target · rel · 새 창 없음)', () => {
    const out = html(h(Card, { href: '/a', title: 'x' }));
    expect(out).not.toContain('target=');
    expect(out).not.toContain('rel=');
    expect(out).not.toContain('sr-only');
  });
});

describe('Image overlay', () => {
  it('그림 칸 안(누르는 버튼 안), 그림 위에 꽉 차게 — 보이기만 한다', () => {
    const out = html(h(Image, { src: '/a.jpg', alt: '사진', onPress: () => {}, overlay: h('b', null, '+2') }));
    expect(out).toMatch(/<button[^>]*>.*<img[^>]*><span aria-hidden="true" class="pointer-events-none absolute inset-0"><b>\+2<\/b><\/span><\/button>$/);
  });
  it('없으면 지금 그대로', () => {
    expect(html(h(Image, { src: '/a.jpg', alt: '사진' }))).not.toContain('pointer-events-none');
  });
});
