// BottomCTA · SplitButton · LoadingOverlay — 서버 그림이 정해진 모양인지 (하이드레이션 0, 버튼 순서, 기본 문구)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BottomCTA } from '../src/actions/BottomCTA.tsx';
import { SplitButton } from '../src/actions/SplitButton.tsx';
import { LoadingOverlay } from '../src/feedback/LoadingOverlay.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ja = (el: ReturnType<typeof h>) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));

describe('BottomCTA', () => {
  it('가로: 보조 버튼이 왼쪽(앞), 주요 버튼이 오른쪽 — 좁으면 주요 버튼이 위로 감긴다', () => {
    const html = renderToStaticMarkup(h(BottomCTA, { primary: { label: '다음' }, secondary: { label: '나중에' } }));
    expect(html.indexOf('나중에')).toBeLessThan(html.indexOf('다음'));
    expect(html).toContain('flex-wrap-reverse');
  });
  it('세로: 주요 버튼이 맨 위', () => {
    const html = renderToStaticMarkup(h(BottomCTA, { primary: { label: '다음' }, secondary: { label: '나중에' }, layout: 'column' }));
    expect(html.indexOf('다음')).toBeLessThan(html.indexOf('나중에'));
  });
  it('안전 영역만큼 아래를 띄우고, sticky 가 기본 · fixed 를 고를 수 있다', () => {
    const html = renderToStaticMarkup(h(BottomCTA, { primary: { label: '다음' } }));
    expect(html).toContain('env(safe-area-inset-bottom)');
    expect(html).toContain('sticky');
    expect(renderToStaticMarkup(h(BottomCTA, { primary: { label: '다음' }, position: 'fixed' }))).toContain('fixed');
  });
  it('도움말 글은 버튼 위에', () => {
    const html = renderToStaticMarkup(h(BottomCTA, { primary: { label: '다음' }, helper: '언제든 바꿀 수 있어요' }));
    expect(html.indexOf('언제든')).toBeLessThan(html.indexOf('다음'));
  });
});

describe('SplitButton', () => {
  const props = { children: '저장', items: [{ value: 'draft', label: '초안으로 저장' }], onSelect: () => {} };
  it('화살표 버튼은 메뉴를 연다고 알리고, 이름은 기본 「더 보기」 — 넘긴 이름이 이긴다', () => {
    const html = renderToStaticMarkup(h(SplitButton, props));
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('aria-label="더 보기"');
    expect(ja(h(SplitButton, props))).toContain('aria-label="もっと見る"');
    expect(renderToStaticMarkup(h(SplitButton, { ...props, menuLabel: '저장 방법' }))).toContain('aria-label="저장 방법"');
  });
  it('붙인 묶음(role=group)에 두 버튼', () => {
    const html = renderToStaticMarkup(h(SplitButton, props));
    expect(html).toContain('role="group"');
    expect(html.match(/<button/g)?.length).toBe(2);
  });
});

describe('LoadingOverlay', () => {
  it('기다리는 동안 덮은 칸에 aria-busy, 기다림 표시는 화면 언어', () => {
    const html = renderToStaticMarkup(h(LoadingOverlay, { loading: true, children: h('p', null, '내용') }));
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('role="status"');
    expect(html).toContain('불러오는 중');
    expect(ja(h(LoadingOverlay, { loading: true }))).toContain('読み込み中');
  });
  it('delay 가 있으면 서버 그림에는 기다림 표시가 없다 (타이머는 화면이 뜬 뒤에)', () => {
    const html = renderToStaticMarkup(h(LoadingOverlay, { loading: true, delay: 300, children: h('p', null, '내용') }));
    expect(html).toContain('aria-busy="true"');
    expect(html).not.toContain('role="status"');
  });
  it('끝나면 덮개가 없다', () => {
    const html = renderToStaticMarkup(h(LoadingOverlay, { loading: false, children: h('p', null, '내용') }));
    expect(html).not.toContain('aria-busy');
    expect(html).not.toContain('role="status"');
  });
  it('보이는 글을 주면 그 글이 기다림 표시 이름이 된다', () => {
    const html = renderToStaticMarkup(h(LoadingOverlay, { loading: true, label: '저장 중' }));
    expect(html).toContain('저장 중');
  });
});
