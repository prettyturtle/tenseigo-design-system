// PullToRefresh — 맨 위에서 끌어 내려 새로고침. 끄는 거리는 덜 따라오고(저항), 버튼이 같은 일을 한다(끌기가 유일한 길이 아님)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { isAtTop, pullResist, PullToRefresh } from '../src/data-display/PullToRefresh.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

describe('pullResist — 끈 거리 → 표시가 내려오는 거리', () => {
  it('0 이하는 0', () => {
    expect(pullResist(0, 64)).toBe(0);
    expect(pullResist(-30, 64)).toBe(0);
  });
  it('끈 거리보다 덜 내려오고, 더 끌수록 더 내려온다', () => {
    const a = pullResist(40, 64);
    const b = pullResist(80, 64);
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(40);
    expect(b).toBeGreaterThan(a);
  });
  it('아무리 끌어도 기준 거리의 두 배를 넘지 않는다', () => expect(pullResist(10_000, 64)).toBeLessThanOrEqual(128));
  it('기준 거리의 1.5배쯤 끌면 기준에 닿는다', () => {
    expect(pullResist(64, 64)).toBeLessThan(64);
    expect(pullResist(96, 64)).toBeGreaterThanOrEqual(64);
  });
});

describe('isAtTop — 손가락 밑에서 문서 끝까지 모든 굴림 칸이 맨 위일 때만', () => {
  it('모두 0 이면 맨 위', () => expect(isAtTop([{ scrollTop: 0 }, { scrollTop: 0 }])).toBe(true));
  it('하나라도 내려가 있으면 아님 (안쪽 목록 · 문서)', () => {
    expect(isAtTop([{ scrollTop: 12 }, { scrollTop: 0 }])).toBe(false);
    expect(isAtTop([{ scrollTop: 0 }, { scrollTop: 1 }])).toBe(false);
  });
  it('iOS 의 위로 튕김(음수)은 맨 위로 본다', () => expect(isAtTop([{ scrollTop: -8 }])).toBe(true));
});

describe('PullToRefresh 서버 그림', () => {
  const props = { onRefresh: async () => {}, children: h('p', null, '목록') };
  it('내용과 새로고침 버튼(기본 auto — 손가락 기기에서는 포커스될 때만 보임)을 그린다', () => {
    const html = renderToStaticMarkup(h(PullToRefresh, props));
    expect(html).toContain('<p>목록</p>');
    expect(html).toContain('새로고침');
    expect(html).toContain('pointer-coarse:sr-only');
    // 「새로고침하는 중」은 앱 공용 알림 영역(lib/announce)으로 읽는다 — 부품 안에 따로 두지 않는다
    expect(html).not.toContain('role="status"');
  });
  it('always 는 늘 보이고 none 은 버튼이 없다', () => {
    expect(renderToStaticMarkup(h(PullToRefresh, { ...props, refreshButton: 'always' }))).not.toContain('pointer-coarse:sr-only');
    expect(renderToStaticMarkup(h(PullToRefresh, { ...props, refreshButton: 'none' }))).not.toContain('<button');
  });
  it('넘긴 문구가 이기고, 일본어 화면은 일본어', () => {
    expect(renderToStaticMarkup(h(PullToRefresh, { ...props, refreshLabel: '목록 새로고침' }))).toContain('목록 새로고침');
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(PullToRefresh, props) }));
    expect(ja).toContain('更新');
    expect(ja).not.toContain('새로고침');
  });
  it('끌기 전에는 내용을 옮기지 않는다 (translate 없음 — 안의 fixed 요소가 그대로)', () => {
    expect(renderToStaticMarkup(h(PullToRefresh, props))).not.toContain('translate:');
  });
});
