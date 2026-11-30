// DeviceFrame — 휴대폰 · 브라우저 틀, 크기, 안전 영역 흉내, 읽어 주는 이름
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DeviceFrame } from '../src/data-display/DeviceFrame.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (props: Record<string, unknown> = {}) => renderToStaticMarkup(h(DeviceFrame, { ...props, children: h('p', null, '화면') }));

describe('DeviceFrame', () => {
  it('휴대폰 — 기준 폭 390, 안전 영역 여백 변수, 장식은 읽지 않는다', () => {
    const out = html();
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="휴대폰 미리보기"');
    expect(out).toContain('calc(390px + var(--space-4))');
    expect(out).toContain('--device-safe-top:var(--space-8)');
    expect(out.match(/aria-hidden="true"/g)).toHaveLength(2);
    expect(out).toContain('<p>화면</p>');
  });
  it('크기 — sm 320, lg 는 태블릿(breakpoint.md)', () => {
    expect(html({ size: 'sm' })).toContain('calc(320px + var(--space-4))');
    expect(html({ size: 'lg' })).toContain('var(--breakpoint-md)');
  });
  it('safeArea=false 면 여백 0, 장식 없음', () => {
    const out = html({ safeArea: false });
    expect(out).toContain('--device-safe-top:0px');
    expect(out).not.toContain('aria-hidden');
  });
  it('브라우저 — 주소 줄 글자, 최대 폭은 화면 너비 토큰', () => {
    const out = html({ device: 'browser', url: 'tenseigo.app/learn', size: 'lg', label: '학습 화면 미리보기' });
    expect(out).toContain('tenseigo.app/learn');
    expect(out).toContain('max-width:var(--breakpoint-lg)');
    expect(out).toContain('aria-label="학습 화면 미리보기"');
  });
  it('일본어 화면', () => {
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(DeviceFrame, { device: 'browser' }) }))).toContain('ブラウザのプレビュー');
  });
});
