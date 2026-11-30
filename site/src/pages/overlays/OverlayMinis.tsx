import { cn } from '@tenseigo/ui/lib/cn';
import type { ReactNode } from 'react';

/* 겹 부품 축소 그림 — 색은 토큰만, 크기는 고정이라 테마·계절·글자 크기가 바뀌어도 칸이 들썩이지 않는다 */

const bar = 'rounded-full bg-surface-2';

/** 뒤에 깔린 화면 (제목 한 줄 + 글 줄들) */
function Backdrop() {
  return (
    <div className="grid gap-1.5 p-2.5">
      <span className={cn(bar, 'mb-1 h-2 w-12 bg-border-strong')} />
      <span className={cn(bar, 'h-1.5 w-full')} />
      <span className={cn(bar, 'h-1.5 w-4/5')} />
      <span className={cn(bar, 'h-1.5 w-full')} />
      <span className={cn(bar, 'h-1.5 w-3/5')} />
    </div>
  );
}

/** 작은 휴대폰 화면 */
function Screen({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div aria-hidden className={cn('relative h-40 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-bg', className)}>
      <Backdrop />
      {children}
    </div>
  );
}

const primaryBtn = 'rounded-sm bg-(--button-primary-bg)';
const secondaryBtn = 'rounded-sm bg-(--button-secondary-bg) shadow-[inset_0_0_0_1px_var(--button-secondary-border)]';

/** Popover — 누른 단어 바로 아래 붙은 작은 카드. 화면은 막지 않는다 */
export function MiniPopover() {
  return (
    <Screen>
      <span className="absolute top-[52px] left-6 h-2 w-7 rounded-sm bg-accent-soft ring-1 ring-accent" />
      <div className="absolute top-[66px] left-2.5 w-20 rounded-md bg-surface-raised p-2 shadow-2 ring-1 ring-border">
        <span className={cn(bar, 'block h-1.5 w-8 bg-border-strong')} />
        <span className={cn(bar, 'mt-1.5 block h-1 w-full')} />
        <span className={cn(bar, 'mt-1 block h-1 w-4/5')} />
        <span className={cn(secondaryBtn, 'mt-2 block h-2.5 w-10')} />
      </div>
    </Screen>
  );
}

/** Dialog — 흐린 막 위 가운데 작은 카드, 버튼 둘 */
export function MiniDialog() {
  return (
    <Screen>
      <div className="absolute inset-0 bg-scrim" />
      <div className="absolute inset-x-2.5 top-1/2 -translate-y-1/2 rounded-lg bg-surface-raised p-2.5 shadow-3 ring-1 ring-border">
        <span className={cn(bar, 'block h-1.5 w-12 bg-border-strong')} />
        <span className={cn(bar, 'mt-1.5 block h-1 w-full')} />
        <span className={cn(bar, 'mt-1 block h-1 w-3/4')} />
        <div className="mt-2.5 flex gap-1.5">
          <span className={cn(secondaryBtn, 'h-3 flex-1')} />
          <span className={cn(primaryBtn, 'h-3 flex-1')} />
        </div>
      </div>
    </Screen>
  );
}

/** 아래에서 올라온 시트 본체 */
function SheetBody({ locked = false }: { locked?: boolean }) {
  return (
    <>
      <div className="absolute inset-0 bg-scrim" />
      <div className="absolute inset-x-0 bottom-0 rounded-t-lg bg-surface-raised px-2.5 pb-2.5 shadow-3 ring-1 ring-border">
        {/* 버튼으로만 닫는 시트는 손잡이가 없다 — 자리(높이)만 같다 */}
        <span className={cn('mx-auto my-1.5 block h-1 w-6 rounded-full', locked ? 'bg-transparent' : 'bg-border-strong')} />
        {locked ? (
          <>
            <div className="flex items-center gap-1.5">
              <span className="size-4 shrink-0 rounded-full bg-correct-soft ring-1 ring-correct" />
              <span className={cn(bar, 'h-1.5 w-10 bg-correct')} />
            </div>
            <span className={cn(bar, 'mt-1.5 block h-1 w-full')} />
            <span className={cn(primaryBtn, 'mt-2 block h-3.5 w-full')} />
          </>
        ) : (
          <>
            <span className={cn(bar, 'block h-1.5 w-10 bg-border-strong')} />
            <div className="mt-1.5 grid gap-1">
              <span className="h-3 rounded-sm bg-accent-soft ring-1 ring-accent" />
              <span className="h-3 rounded-sm bg-surface ring-1 ring-border" />
              <span className="h-3 rounded-sm bg-surface ring-1 ring-border" />
            </div>
          </>
        )}
      </div>
    </>
  );
}

/** Sheet — 휴대폰 화면 아래에서 올라온 시트. locked 면 정답 시트처럼 아래 버튼으로만 닫는다 */
export function MiniSheet({ locked = false }: { locked?: boolean }) {
  return (
    <Screen>
      <SheetBody locked={locked} />
    </Screen>
  );
}

/** contained 시트 — 페이지 안 휴대폰 틀에만 막이 덮이고, 틀 밖은 그대로 */
export function MiniContainedSheet() {
  return (
    <div aria-hidden className="flex h-40 w-44 shrink-0 items-center gap-2 rounded-lg border border-dashed border-border-strong bg-surface p-2">
      <div className="grid flex-1 gap-1.5">
        <span className={cn(bar, 'h-1.5 w-full')} />
        <span className={cn(bar, 'h-1.5 w-4/5')} />
        <span className={cn(bar, 'h-1.5 w-full')} />
      </div>
      <div className="relative h-32 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-bg">
        <Backdrop />
        <SheetBody />
      </div>
    </div>
  );
}

/** 툴팁 말풍선 그림 — 실제 Tooltip 과 같은 토큰 */
export function TooltipBubble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span aria-hidden className={cn('w-max max-w-48 rounded-sm break-keep bg-primary px-3 py-1 text-caption font-medium text-on-primary shadow-2', className)}>
      {children}
    </span>
  );
}
