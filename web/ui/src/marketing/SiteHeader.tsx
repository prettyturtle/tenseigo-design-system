'use client';
import { ChevronDown, Menu as MenuIcon } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { Accordion } from '../data-display/Accordion.tsx';
import { List, ListItem } from '../data-display/List.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { usePress } from '../lib/usePress.ts';
import { Popover } from '../overlays/Popover.tsx';
import { Sheet } from '../overlays/Sheet.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Brand } from './Brand.tsx';

export interface SiteNavLink {
  label: string;
  /** panel 이 있으면 묶음 주소 — 링크로 쓰지 않고 지금 페이지 판정에만 쓴다 */
  href: string;
  /** 펼침 메뉴 — 넓은 칸에서는 누르면 아래로 펼치는 큰 메뉴, 메뉴 시트에서는 펼침 묶음(Accordion) */
  panel?: SiteNavGroup[];
}

export interface SiteNavGroup {
  title?: string;
  links: { label: string; href: string; description?: string }[];
}

export type SheetSegment = { kind: 'links'; items: SiteNavLink[] } | { kind: 'panel'; item: SiteNavLink };

export interface SiteHeaderProps {
  nav: SiteNavLink[];
  /** 지금 페이지 주소 — 같거나 그 아래 주소인 메뉴에 aria-current="page". 앵커 메뉴(#pricing)는 # 뒤가 같을 때만 */
  currentPath?: string;
  brand?: string;
  /** 로고 칸 한 글자 (Footer 와 같은 칸) */
  mark?: string;
  /** 로고 자리를 통째로 바꿀 때 (그림 로고 등) */
  logo?: ReactNode;
  homeHref?: string;
  /** 오른쪽 동작 — ThemeToggle · 로그인 같은 보조 동작. 좁은 칸에서는 메뉴 시트 안으로 들어간다 */
  actions?: ReactNode;
  /** 늘 막대에 남는 주요 동작 한 개 (예: 무료로 시작하기) */
  cta?: ReactNode;
  /** 화면 위에 붙는다 (기본 true) */
  sticky?: boolean;
  /** 스크롤 상태를 부르는 쪽이 정할 때. 없으면 화면이 뜬 뒤 창 스크롤을 본다 */
  scrolled?: boolean;
  /** 메뉴의 읽어 주는 이름 (기본 「주 메뉴」) */
  navLabel?: string;
  className?: string;
}

const clean = (p: string) => p.split(/[?#]/)[0]!.replace(/\/+$/, '') || '/';

/** 메뉴 주소가 지금 페이지인가 — 같은 주소이거나 그 아래 주소. 홈(/)은 홈에서만 */
export function isCurrentPath(href: string, current: string | undefined): boolean {
  if (!current) return false;
  // 한 페이지 안 앵커(#pricing)는 # 뒤끼리 견준다 — 주소만 보면 앵커가 모두 같은 주소라 다 지금 페이지가 된다
  if (href.startsWith('#')) return current.includes('#') && current.slice(current.indexOf('#')) === href;
  const h = clean(href);
  const c = clean(current);
  if (h === '/') return c === '/';
  return c === h || c.startsWith(`${h}/`);
}

/** 메뉴 하나가 지금 페이지인가 — 펼침 메뉴는 묶음 주소 아래이거나 안의 링크 하나가 지금이면 */
export function isCurrentNav(item: SiteNavLink, current: string | undefined): boolean {
  return isCurrentPath(item.href, current) || !!item.panel?.some((g) => g.links.some((l) => isCurrentPath(l.href, current)));
}

/** 메뉴 시트 차례 — 이어진 링크는 한 목록으로 묶고, 펼침 메뉴는 그 사이에 따로 둔다 */
export function sheetSegments(nav: SiteNavLink[]): SheetSegment[] {
  const out: SheetSegment[] = [];
  for (const item of nav) {
    const last = out.at(-1);
    if (item.panel) out.push({ kind: 'panel', item });
    else if (last?.kind === 'links') last.items.push(item);
    else out.push({ kind: 'links', items: [item] });
  }
  return out;
}

function PanelLinks({ groups, currentPath, onPick }: { groups: SiteNavGroup[]; currentPath?: string; onPick: () => void }) {
  return groups.map((g, i) => (
    <div key={g.title ?? i} className="min-w-0">
      {g.title && <p className="px-4 pt-2 pb-1 text-caption font-semibold text-text-subtle">{g.title}</p>}
      <List variant="plain">
        {g.links.map((l) => (
          <ListItem key={l.href} title={l.label} description={l.description} href={l.href} selected={isCurrentPath(l.href, currentPath)} onPress={onPick} />
        ))}
      </List>
    </div>
  ));
}

/**
 * 메인 사이트 위 막대 — 로고 · 메뉴 · 오른쪽 동작. 위에 붙어 있고, 내려 읽기 시작하면 바탕과 아래 선이 생긴다.
 * 좁은 칸에서는 메뉴와 보조 동작이 「메뉴」 단추 아래 시트로 접히고, 로고는 글자 칸만(Brand wordmark="responsive"), 주요 동작(cta)은 막대에 남는다. 지금 페이지 메뉴는 aria-current. 바닥의 Footer 와 같은 로고 칸을 쓴다.
 */
export function SiteHeader({ nav, currentPath, brand = 'Tenseigo', mark = '転', logo, homeHref = '/', actions, cta, sticky = true, scrolled: scrolledProp, navLabel, className }: SiteHeaderProps) {
  const t = useUiText();
  const [scrolledOwn, setScrolledOwn] = useState(false);
  const [open, setOpen] = useState(false);
  const { pressProps } = usePress<HTMLAnchorElement>({ keys: ['Enter'] });
  const scrolled = scrolledProp ?? scrolledOwn;

  // 스크롤 위치는 브라우저에만 있다 — 서버와 첫 그림은 스크롤 전 모양
  useEffect(() => {
    if (scrolledProp !== undefined) return;
    const on = () => setScrolledOwn(scrollY > 0);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [scrolledProp]);

  // 시트를 연 채 칸이 넓어져 「메뉴」 단추가 사라지면 시트도 닫는다 — 넓은 칸에는 메뉴가 막대에 다시 보인다
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const el = header.current;
    if (!open || !el) return;
    const ro = new ResizeObserver(() => {
      if (menuButton.current && menuButton.current.getClientRects().length === 0) setOpen(false);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [open]);

  return (
    <header
      ref={header}
      data-scrolled={scrolled}
      className={cn(
        '@container z-30 w-full border-b pt-[env(safe-area-inset-top)] transition-[background-color,border-color,box-shadow] duration-base ease-standard',
        sticky && 'sticky top-0',
        scrolled ? 'border-border bg-bg shadow-1' : 'border-transparent bg-transparent',
        className,
      )}
    >
      <div className="flex min-h-16 min-w-0 items-center gap-2 px-4 @md:gap-4 @md:px-6 @3xl:px-12">
        <a
          href={homeHref}
          aria-label={fill(t.siteHome, { brand })}
          {...pressProps}
          className="hit-area pressable flex shrink-0 items-center gap-2 rounded-md text-headline text-text outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
        >
          {logo ?? <Brand brand={brand} mark={mark} wordmark="responsive" />}
        </a>
        <nav aria-label={navLabel ?? t.siteNav} className="hidden min-w-0 flex-1 items-center gap-1 @3xl:flex">
          {nav.map((l) =>
            l.panel ? (
              <Popover
                key={l.href}
                align="start"
                label={l.label}
                className="max-w-[calc(100vw-var(--space-6))]! p-2!"
                trigger={(p) => (
                  <Button
                    {...p}
                    variant="ghost"
                    trailingIcon={ChevronDown}
                    aria-current={isCurrentNav(l, currentPath) ? 'true' : undefined}
                    className="aria-[current=true]:font-semibold aria-[current=true]:text-accent-strong [&>svg]:transition-transform [&>svg]:duration-base [&>svg]:ease-standard aria-expanded:[&>svg]:rotate-180"
                  >
                    {l.label}
                  </Button>
                )}
              >
                {(close) => (
                  <div className="grid auto-cols-[minmax(0,var(--popover-max-width))] grid-flow-col gap-2">
                    <PanelLinks groups={l.panel!} currentPath={currentPath} onPick={close} />
                  </div>
                )}
              </Popover>
            ) : (
            <Button
              key={l.href}
              href={l.href}
              variant="ghost"
              aria-current={isCurrentPath(l.href, currentPath) ? 'page' : undefined}
              className="aria-[current=page]:font-semibold aria-[current=page]:text-accent-strong"
            >
              {l.label}
            </Button>
            ),
          )}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {actions && <div className="hidden items-center gap-2 @3xl:flex">{actions}</div>}
          {cta}
          <IconButton ref={menuButton} label={t.menu} icon={MenuIcon} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className="@3xl:hidden" />
        </div>
      </div>
      <Sheet
        open={open}
        title={t.menu}
        showClose
        onRequestClose={() => setOpen(false)}
        // 칸이 넓어져 닫힌 경우 「메뉴」 단추가 숨어 포커스가 돌아갈 곳이 없다 — 막대에 다시 보이는 첫 링크로
        onClosed={() => {
          if (menuButton.current?.getClientRects().length || header.current?.contains(document.activeElement)) return;
          header.current?.querySelector<HTMLElement>('nav a[href]')?.focus();
        }}
      >
        <nav aria-label={navLabel ?? t.siteNav}>
          {sheetSegments(nav).map((seg) =>
            seg.kind === 'links' ? (
              <List key={seg.items[0]!.href} variant="plain">
                {seg.items.map((l) => (
                  <ListItem key={l.href} title={l.label} href={l.href} selected={isCurrentPath(l.href, currentPath)} onPress={() => setOpen(false)} />
                ))}
              </List>
            ) : (
              <Accordion
                key={seg.item.href}
                variant="flush"
                headingLevel={3}
                defaultValue={isCurrentNav(seg.item, currentPath) ? [seg.item.href] : undefined}
                items={[{ id: seg.item.href, title: seg.item.label, content: <PanelLinks groups={seg.item.panel!} currentPath={currentPath} onPick={() => setOpen(false)} /> }]}
              />
            ),
          )}
        </nav>
        {actions && <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">{actions}</div>}
      </Sheet>
    </header>
  );
}
