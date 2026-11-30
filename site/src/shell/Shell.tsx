import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { Brand } from '@tenseigo/ui/marketing/Brand';
import { SkipLink } from '@tenseigo/ui/navigation/SkipLink';
import { Sheet } from '@tenseigo/ui/overlays/Sheet';
import { Link, Outlet, useRouterState } from '@tanstack/react-router';
import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ModeControls } from './ModeControls.tsx';
import { Sidebar } from './Sidebar.tsx';

function HomeLink() {
  return (
    <Link to="/" className="flex shrink-0 rounded-md whitespace-nowrap outline-offset-4 focus-visible:outline-2 focus-visible:outline-focus">
      <Brand suffix="Design" />
    </Link>
  );
}

/** 문서 사이트 뼈대 — 위 막대(모드 토글) + 왼쪽 내비게이터 + 본문. 좁은 화면에서는 내비게이터가 왼쪽 서랍(Sheet)이 된다. */
export function Shell() {
  const [menu, setMenu] = useState(false);
  const path = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setMenu(false), [path]);

  return (
    <div className="min-h-dvh">
      <SkipLink />
      <header className="sticky top-0 z-40 border-b border-border bg-bg">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-4 sm:px-6">
          <IconButton label="메뉴 열기" icon={Menu} className="-ml-2 lg:hidden" onClick={() => setMenu(true)} aria-expanded={menu} aria-haspopup="dialog" />
          <HomeLink />
          <div className="ml-auto flex items-center gap-3">
            <div className="hidden lg:block">
              <ModeControls />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-14 hidden h-[calc(100dvh-56px)] w-[264px] shrink-0 overflow-y-auto overscroll-contain border-r border-border lg:block">
          <Sidebar />
        </aside>
        <main id="main" className="min-w-0 flex-1 px-5 pt-8 pb-24 sm:px-8 lg:px-12">
          <div className="mx-auto w-full max-w-[1120px]">
            <Outlet />
          </div>
        </main>
      </div>

      <Sheet side="left" open={menu} onRequestClose={() => setMenu(false)} label="메뉴">
        <div className="border-b border-border pb-4">
          <ModeControls layout="stack" />
        </div>
        {/* 목록 줄의 바탕이 서랍 가장자리 가까이까지 오게 서랍 안쪽 여백을 조금 되돌린다 */}
        <div className="-mx-3">
          <Sidebar onNavigate={() => setMenu(false)} />
        </div>
      </Sheet>
    </div>
  );
}
