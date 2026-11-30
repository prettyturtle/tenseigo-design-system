'use client';
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type DeviceKind = 'phone' | 'browser';
export type DeviceSize = 'sm' | 'md' | 'lg';

// hako-debt: 기기 틀 크기 토큰이 없어 DESIGN.md 6장의 점검 폭(320 · 390)과 그 화면 비율(320×568)을 그대로 쓴다. 틀이 다른 앱에도 쓰이면 deviceFrame.* 토큰으로 옮긴다
const PHONE: Record<DeviceSize, { width: string; aspect: string }> = {
  sm: { width: '320px', aspect: '320 / 568' },
  md: { width: '390px', aspect: '320 / 568' },
  // 태블릿 — 화면 너비 토큰 md × lg (768 × 1024)
  lg: { width: 'var(--breakpoint-md)', aspect: '768 / 1024' },
};
const BROWSER: Record<DeviceSize, string> = { sm: 'var(--breakpoint-sm)', md: 'var(--breakpoint-md)', lg: 'var(--breakpoint-lg)' };

export interface DeviceFrameProps {
  /** phone = 휴대폰(lg 는 태블릿) · browser = 주소 줄이 있는 브라우저 창 */
  device?: DeviceKind;
  /** phone: sm 320 · md 390(디자인 기준 폭) · lg 768(태블릿). browser: 최대 폭 640 · 768 · 1024. 놓인 칸이 더 좁으면 칸에 맞춰 줄어든다 */
  size?: DeviceSize;
  /** phone: 위 상태 줄 · 아래 홈 표시만큼 화면 안쪽을 비운다 (기본 true). 안쪽에서는 --device-safe-top · --device-safe-bottom 으로 읽는다 */
  safeArea?: boolean;
  /** browser: 주소 줄에 보일 글 (실제 주소가 아니어도 된다) */
  url?: string;
  /** 화면 높이(px). browser 는 없으면 내용 높이, phone 은 없으면 기기 비율(주면 비율 대신 이 높이 — 내용이 바뀌어도 틀이 들썩이지 않는다) */
  height?: number;
  /** phone: frame = 화면 안쪽이 굴러감(기본) · none = 굴리지 않음 — 안의 내용(AppScreen · ScreenStack)이 스스로 굴러갈 때 */
  scroll?: 'frame' | 'none';
  /** 읽어 주는 이름 — 기본 「휴대폰 미리보기」 · 「브라우저 미리보기」 */
  label?: string;
  children?: ReactNode;
  className?: string;
}

/**
 * 미리보기 틀 — 휴대폰 · 브라우저 창 모양 안에 내용을 넣는다(백오피스 미리보기, 사이트의 앱 화면). 실제 기기 · 상표 그림 없이 토큰 면과 선으로만 그린다.
 * 화면 모드 · 계절 바꾸기는 틀 밖에서 부르는 쪽이 조합한다(modeVars 로 감싸기). 화면 안은 따로 굴러간다
 */
export function DeviceFrame({ device = 'phone', size = 'md', safeArea = true, url, height, scroll = 'frame', label, children, className }: DeviceFrameProps) {
  const t = useUiText();
  const name = label ?? (device === 'phone' ? t.devicePhone : t.deviceBrowser);

  if (device === 'browser') {
    return (
      <div
        role="group"
        aria-label={name}
        className={cn('flex w-full min-w-0 flex-col overflow-hidden rounded-lg bg-surface-raised shadow-2 ring-1 ring-border-strong', className)}
        style={{ maxWidth: BROWSER[size] }}
      >
        <div aria-hidden className="flex shrink-0 items-center gap-3 border-b border-border px-3 py-2">
          <span className="flex shrink-0 gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-2 rounded-full bg-border-strong" />
            ))}
          </span>
          <span className="min-w-0 flex-1 truncate rounded-full bg-surface-2 px-3 py-1 text-caption text-text-muted">{url}</span>
        </div>
        <div tabIndex={0} data-scroll-region="" className="min-h-0 flex-1 overflow-auto bg-bg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus" style={height ? { height } : undefined}>
          {children}
        </div>
      </div>
    );
  }

  const spec = PHONE[size];
  const insets = safeArea ? ({ '--device-safe-top': 'var(--space-8)', '--device-safe-bottom': 'var(--space-6)' } as CSSProperties) : ({ '--device-safe-top': '0px', '--device-safe-bottom': '0px' } as CSSProperties);
  return (
    <div role="group" aria-label={name} className={cn('w-full min-w-0 rounded-xl bg-surface-raised p-2 shadow-3 ring-1 ring-border-strong', className)} style={{ maxWidth: `calc(${spec.width} + var(--space-4))` }}>
      <div className="relative flex w-full flex-col overflow-hidden rounded-lg bg-bg ring-1 ring-border" style={{ ...(height ? { height } : { aspectRatio: spec.aspect }), ...insets }}>
        {safeArea && (
          // 상태 줄 · 홈 표시 흉내 — 장식이라 읽지 않는다
          <>
            <span aria-hidden className="pointer-events-none absolute top-2 left-1/2 z-10 h-5 w-16 -translate-x-1/2 rounded-full bg-border-strong" />
            <span aria-hidden className="pointer-events-none absolute bottom-2 left-1/2 z-10 h-1 w-16 -translate-x-1/2 rounded-full bg-text-subtle" />
          </>
        )}
        {scroll === 'frame' ? (
          <div
            tabIndex={0}
            data-scroll-region="y"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-(--device-safe-top) pb-(--device-safe-bottom) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
          >
            {children}
          </div>
        ) : (
          // 굴리는 칸이 안에 있으니 여기는 포커스를 받지 않고, 내용이 남은 높이를 다 쓰게 세로 flex 로
          <div className="flex min-h-0 flex-1 flex-col pt-(--device-safe-top) pb-(--device-safe-bottom)">{children}</div>
        )}
      </div>
    </div>
  );
}
