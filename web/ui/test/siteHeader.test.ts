// SiteHeader — 지금 페이지 판정 · 서버 그림(스크롤 상태는 화면이 뜬 뒤)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { isCurrentPath, SiteHeader } from '../src/marketing/SiteHeader.tsx';

describe('isCurrentPath', () => {
  it('같은 주소 · 아래 주소', () => {
    expect(isCurrentPath('/pricing', '/pricing')).toBe(true);
    expect(isCurrentPath('/blog', '/blog/first-post')).toBe(true);
  });
  it('이름만 겹치는 주소는 아니다, 홈(/)은 홈에서만', () => {
    expect(isCurrentPath('/blog', '/blogger')).toBe(false);
    expect(isCurrentPath('/', '/pricing')).toBe(false);
    expect(isCurrentPath('/', '/')).toBe(true);
  });
  it('끝 / · 주소 뒤 ? # 는 무시', () => {
    expect(isCurrentPath('/pricing/', '/pricing?ref=a')).toBe(true);
    expect(isCurrentPath('/faq', '/faq#refund')).toBe(true);
  });
  it('지금 주소가 없으면 false', () => expect(isCurrentPath('/a', undefined)).toBe(false));
  it('한 페이지 안 앵커 메뉴(#요금제)는 지금 주소의 # 뒤와 견준다', () => {
    expect(isCurrentPath('#pricing', '#pricing')).toBe(true);
    expect(isCurrentPath('#pricing', '/#pricing')).toBe(true);
    expect(isCurrentPath('#how', '#pricing')).toBe(false);
    expect(isCurrentPath('#how', '/')).toBe(false);
  });
});

describe('서버 그림', () => {
  const out = renderToStaticMarkup(
    h(SiteHeader, { nav: [{ label: '배우는 방식', href: '/how' }, { label: '요금제', href: '/pricing' }], currentPath: '/pricing', actions: h('a', { href: '/login' }, '로그인'), cta: h('a', { href: '/start' }, '시작하기') }),
  );
  it('주 메뉴 · 지금 페이지 aria-current', () => {
    expect(out).toContain('aria-label="주 메뉴"');
    expect(out).toMatch(/href="\/pricing"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/pricing"/);
    expect(out.match(/aria-current="page"/g)?.length).toBe(1);
  });
  it('좁은 화면 메뉴 단추 · 로고 링크 · 오른쪽 동작', () => {
    expect(out).toContain('aria-label="메뉴"');
    expect(out).toContain('aria-label="Tenseigo 홈"');
    expect(out).toContain('로그인');
    expect(out).toContain('시작하기');
  });
  it('좁은 칸 — 보조 동작은 넓을 때만 막대에, 로고 이름은 24rem 부터', () => {
    expect(out).toMatch(/class="hidden items-center gap-2 @3xl:flex"><a href="\/login">/);
    expect(out).toContain('<span class="hidden @sm:inline">Tenseigo</span>');
  });
  it('첫 그림은 스크롤 전 모양', () => expect(out).toContain('data-scrolled="false"'));
});
