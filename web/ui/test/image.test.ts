// Image — 하이드레이션 전에 이미 실패한 그림도 알아채고, 서버 그림은 늘 「불러오는 중」
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Image, imageState } from '../src/data-display/Image.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

describe('imageState — 이미 끝난 그림 읽기', () => {
  it('아직 받는 중', () => expect(imageState({ complete: false, naturalWidth: 0 })).toBe('loading'));
  it('다 받았고 크기가 있으면 loaded', () => expect(imageState({ complete: true, naturalWidth: 640 })).toBe('loaded'));
  it('끝났는데 크기가 0 이면 실패 (하이드레이션 전에 깨진 그림)', () => expect(imageState({ complete: true, naturalWidth: 0 })).toBe('error'));
});

describe('Image 서버 그림', () => {
  it('비율을 잡고, 불러오는 동안 aria-busy · 자리 표시 · 숨긴 그림', () => {
    const html = renderToStaticMarkup(h(Image, { src: '/a.png', alt: '교실 배경', ratio: '16/9' }));
    expect(html).toContain('aspect-ratio:16/9');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('alt="교실 배경"');
    expect(html).toContain('opacity-0');
  });
  it('숫자 비율도 받는다', () => {
    expect(renderToStaticMarkup(h(Image, { src: '/a.png', alt: 'a', ratio: 1.5 }))).toContain('aspect-ratio:1.5');
  });
  it('누를 수 있으면 버튼이 되고 이름은 「대체 글 크게 보기」(화면 언어를 따름)', () => {
    const ko = renderToStaticMarkup(h(Image, { src: '/a.png', alt: '교실', onPress: () => {} }));
    expect(ko).toContain('<button');
    expect(ko).toContain('aria-label="교실 크게 보기"');
    const ja = renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(Image, { src: '/a.png', alt: '教室', onPress: () => {} }) }));
    expect(ja).toContain('aria-label="教室を拡大表示"');
  });
});
