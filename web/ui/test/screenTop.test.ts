// ScreenTop — 모바일 화면 내용 맨 위의 큰 제목 칸
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ScreenTop } from '../src/navigation/ScreenTop.tsx';

const r = (p: Record<string, unknown>) => renderToStaticMarkup(h(ScreenTop, { title: '오늘의 일과', ...p }));

describe('ScreenTop', () => {
  it('제목은 진짜 제목 요소 (기본 h1, 단계를 바꿀 수 있다)', () => {
    expect(r({})).toMatch(/<h1[^>]*>오늘의 일과<\/h1>/);
    expect(r({ headingLevel: 2 })).toMatch(/<h2[^>]*>오늘의 일과<\/h2>/);
  });
  it('위 부제 → 제목 → 아래 부제 순서 (읽는 순서 = 보이는 순서)', () => {
    const html = r({ upperSubtitle: '11월 27일', lowerSubtitle: '새 장면 2개가 열렸어요' });
    expect(html.indexOf('11월 27일')).toBeLessThan(html.indexOf('오늘의 일과'));
    expect(html.indexOf('오늘의 일과')).toBeLessThan(html.indexOf('새 장면 2개가 열렸어요'));
  });
  it('오른쪽 그림 · 아래 버튼 자리', () => {
    const html = r({ art: h('img', { alt: '' }), bottom: h('button', null, '일과 바꾸기') });
    expect(html).toContain('<img alt=""/>');
    expect(html).toContain('일과 바꾸기');
  });
  it('화면 가장자리 여백(space.5)은 기본, inset=false 면 뺀다', () => {
    expect(r({})).toContain('px-5');
    expect(r({ inset: false })).not.toContain('px-5');
  });
  it('안 준 칸은 그리지 않는다', () => {
    const html = r({});
    expect(html).not.toContain('<p');
  });
});
