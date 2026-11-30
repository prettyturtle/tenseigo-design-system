import { Button } from '@tenseigo/ui/actions/Button';
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { EmptyState } from '@tenseigo/ui/feedback/EmptyState';
import { Footer } from '@tenseigo/ui/marketing/Footer';
import { SiteHeader } from '@tenseigo/ui/marketing/SiteHeader';
import { SkipLink } from '@tenseigo/ui/navigation/SkipLink';
import { Outlet, useRouter, useRouterState } from '@tanstack/react-router';
import { useEffect, useRef, type MouseEvent } from 'react';
import { href } from './paths.ts';

const NAV = [
  { label: '기능', href: href('features') },
  { label: '요금제', href: href('pricing') },
  { label: '소개', href: href('about') },
  { label: '문의', href: href('contact') },
];

const DOCS = 'https://prettyturtle.github.io/tenseigo-design-system/';

export function Layout() {
  const router = useRouter();
  // 넓은 화면(md 이상)에서는 푸터를 화면 바닥에 고정한다 — 본문 아래에 푸터 높이만큼 비워 마지막 내용이 푸터 뒤에 숨지 않게.
  // 폰 폭은 푸터가 세로로 쌓여 화면 대부분을 가리므로 고정하지 않는다
  const footerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;
    // <html> 에 걸어 본문 여백과 스크롤 여백(styles.css)이 같이 쓴다 — 키보드로 옮긴 초점이 푸터 뒤에 숨지 않게
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--footer-h', `${el.offsetHeight}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // 라우터의 주소는 base 를 뺀 모양 — SiteHeader 는 실제 주소(href 와 같은 모양)로 지금 페이지를 고른다
  const path = useRouterState({ select: (s) => s.location.pathname });
  const current = `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

  // 공유 부품(SiteHeader · Footer · Button)은 평범한 <a href> 를 그린다. 같은 사이트 안 링크는 새로고침 없이 라우터로 옮긴다
  const onClickCapture = (e: MouseEvent) => {
    const a = (e.target as Element).closest('a');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href);
    const base = import.meta.env.BASE_URL;
    if (url.origin !== location.origin || !url.pathname.startsWith(base)) return;
    e.preventDefault();
    void router.navigate({ to: `/${url.pathname.slice(base.length)}` as '/', hash: url.hash.slice(1) || undefined });
  };

  return (
    <div onClickCapture={onClickCapture} className="flex min-h-dvh flex-col">
      <SkipLink />
      <SiteHeader
        nav={NAV}
        currentPath={current}
        homeHref={href('')}
        actions={<ThemeToggle variant="ghost" />}
        cta={
          <Button size="sm" href={href('pricing')}>
            무료로 시작하기
          </Button>
        }
      />
      <main id="main" className="flex-1 md:pb-(--footer-h)">
        <Outlet />
      </main>
      <div ref={footerRef} className="bg-bg md:fixed md:inset-x-0 md:bottom-0 md:z-10">
      <Footer
        tagline="하루 10분, 장면으로 배우는 일본어"
        year={new Date().getFullYear()}
        columns={[
          { title: '서비스', links: [{ label: '기능', href: href('features') }, { label: '요금제', href: href('pricing') }] },
          { title: '회사', links: [{ label: '소개', href: href('about') }, { label: '문의', href: href('contact') }] },
          {
            title: '디자인 시스템',
            links: [
              { label: '문서 사이트', href: DOCS },
              { label: 'GitHub', href: 'https://github.com/prettyturtle/tenseigo-design-system' },
            ],
          },
        ]}
        copyright="© Tenseigo 디자인 시스템 예제 사이트 — 실제 서비스가 아닙니다"
      />
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="mx-auto max-w-[640px] px-6 py-16">
      <EmptyState title="페이지를 찾을 수 없어요" description="주소를 확인하거나 홈으로 돌아가 주세요." action={<Button href={href('')}>홈으로</Button>} />
    </div>
  );
}
