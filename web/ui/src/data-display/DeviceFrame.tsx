'use client';
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export type DeviceKind = 'phone' | 'browser';
export type DeviceSize = 'sm' | 'md' | 'lg';
export type DeviceVariant = 'default' | 'realistic';

// 실물 모양(realistic) 치수 — 요즘 대표 휴대폰(본체 150.0 × 71.9 mm, 화면 402 × 874 pt)의 pt. 화면 폭이 size 의 폭이 되게 1pt 를 칸 폭에서 잰다.
// 화면 둘레 16 = 금속 테 4 + 검은 테 12. 모서리는 공식 수치가 없어 화면 55 를 쓴다.
// hako-debt: 카메라 자리 폭 82pt 는 제조사가 치수를 내지 않아 출시 전 유출값(약 13.5 mm)을 쓴다 — 공식 치수표나 실측으로 확인되면 R.island.w 를 고친다
// hako-debt: 치수가 토큰이 아니라 이 표에 있다. 다른 플랫폼도 실물 모양을 그리게 되면 deviceFrame.* 크기 토큰으로 옮긴다
const R = {
  screenW: 402,
  screenH: 874,
  rim: 16,
  metal: 4,
  screenRadius: 55,
  buttonOut: 3,
  statusBar: 54,
  homeArea: 34,
  island: { top: 11, w: 82, h: 36 },
  home: { bottom: 8, w: 134, h: 5 },
  // 옆 버튼 [쪽, 몸체 위에서부터, 길이] — 왼쪽 동작 · 소리 크게 · 작게, 오른쪽 전원 · 카메라
  buttons: [
    ['left', 150, 52],
    ['left', 230, 92],
    ['left', 340, 92],
    ['right', 250, 132],
    ['right', 560, 60],
  ] as const,
};
const OUTER_W = R.screenW + R.rim * 2 + R.buttonOut * 2;
const BODY_H = R.screenH + R.rim * 2;
const pt = (n: number) => `calc(var(--device-pt) * ${n})`;
// 언어와 상관없이 같은 장식 숫자라 문구 사전에 두지 않는다
const STATUS_TIME = '9:41';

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
  /**
   * phone sm · md: default = 토큰 면과 선으로 그린 단순한 틀 · realistic = 요즘 대표 휴대폰 비율의 실물 모양(금속 테 · 옆 버튼 · 화면 위 카메라 자리 · 상태 줄 · 홈 표시).
   * realistic 의 safeArea 는 상태 줄 · 홈 표시 자리만큼 비우고, 끄면 내용이 상태 줄 밑까지 깔린다. lg(태블릿) · browser 는 늘 default
   */
  variant?: DeviceVariant;
  children?: ReactNode;
  className?: string;
}

/**
 * 미리보기 틀 — 휴대폰 · 브라우저 창 모양 안에 내용을 넣는다(백오피스 미리보기, 사이트의 앱 화면). 기본 모양은 실제 기기 · 상표 그림 없이 토큰 면과 선으로만 그리고,
 * variant="realistic" 은 요즘 대표 휴대폰의 비율을 따른 실물 모양으로 그린다(로고 · 상표 없이).
 * 화면 모드 · 계절 바꾸기는 틀 밖에서 부르는 쪽이 조합한다(modeVars 로 감싸기). 화면 안은 따로 굴러간다
 */
export function DeviceFrame({ device = 'phone', size = 'md', safeArea = true, url, height, scroll = 'frame', label, variant = 'default', children, className }: DeviceFrameProps) {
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

  // 태블릿(lg)은 실물 모양이 없어 기본 모양으로 그린다
  if (variant === 'realistic' && size !== 'lg') {
    const outer = `calc(${spec.width} * ${OUTER_W} / ${R.screenW})`;
    const screenInsets = (safeArea ? { '--device-safe-top': pt(R.statusBar), '--device-safe-bottom': pt(R.homeArea) } : { '--device-safe-top': '0px', '--device-safe-bottom': '0px' }) as CSSProperties;
    const glyph = { width: pt(18), height: pt(18) };
    return (
      // 1pt 를 JS 로 재지 않고 칸 폭(cqw)으로 정해 서버 그림과 첫 화면이 같다. intrinsic 폭은 내용 폭을 따르는 칸 안에서도 제 폭을 잡게
      <div role="group" aria-label={name} className={cn('@container w-full min-w-0', className)} style={{ maxWidth: outer, containIntrinsicInlineSize: outer }}>
        <div className="relative" style={{ '--device-pt': `calc(100cqw / ${OUTER_W})`, paddingInline: pt(R.buttonOut) } as CSSProperties}>
          {R.buttons.map(([side, top, len]) => (
            // 높이는 몸체 높이의 비율 — height 로 화면이 짧아져도 버튼이 몸체 밖으로 나가지 않는다
            <span
              key={`${side}${top}`}
              aria-hidden
              className={cn('absolute rounded-full bg-linear-to-r from-(--device-frame-metal) via-(--device-frame-metal-highlight) to-(--device-frame-metal)', side === 'left' ? 'left-0' : 'right-0')}
              style={{ top: `calc(100% * ${top} / ${BODY_H})`, height: `calc(100% * ${len} / ${BODY_H})`, width: pt(R.buttonOut + 1) }}
            />
          ))}
          <div
            className="relative bg-linear-135 from-(--device-frame-metal-highlight) via-(--device-frame-metal) to-(--device-frame-metal-highlight) shadow-3 inset-ring inset-ring-(--device-frame-metal-highlight)"
            style={{ padding: pt(R.metal), borderRadius: pt(R.screenRadius + R.rim) }}
          >
            <div className="bg-(--device-frame-bezel)" style={{ padding: pt(R.rim - R.metal), borderRadius: pt(R.screenRadius + R.rim - R.metal) }}>
              {/* @container — 안의 내용이 재는 칸 폭(container query · cqw)이 테를 뺀 화면 폭이 되게. 1pt 는 바깥에서 이미 길이로 굳었다 */}
              <div className="@container relative flex flex-col overflow-hidden bg-bg" style={{ borderRadius: pt(R.screenRadius), ...(height ? { height } : { aspectRatio: `${R.screenW} / ${R.screenH}` }), ...screenInsets }}>
                {scroll === 'frame' ? (
                  // isolate — 안의 z-index 가 상태 줄 · 카메라 자리 위로 올라오지 않게
                  <div
                    tabIndex={0}
                    data-scroll-region="y"
                    className="isolate min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[inherit] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-(--device-safe-top) pb-(--device-safe-bottom) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus"
                  >
                    {children}
                  </div>
                ) : (
                  <div className="isolate flex min-h-0 flex-1 flex-col pt-(--device-safe-top) pb-(--device-safe-bottom)">{children}</div>
                )}
                {/* 상태 줄 · 카메라 자리 · 홈 표시 — 장식이라 읽지 않는다. 상태 줄 글자는 화면 내용의 모드를 따른다 */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between leading-none font-semibold text-text"
                  style={{ height: pt(R.statusBar), paddingInline: pt(34), fontSize: pt(17) }}
                >
                  <span>{STATUS_TIME}</span>
                  <span className="flex items-center" style={{ gap: pt(6) }}>
                    <Signal className="[stroke-width:var(--icon-stroke)]" style={glyph} />
                    <Wifi className="[stroke-width:var(--icon-stroke)]" style={glyph} />
                    <BatteryFull className="[stroke-width:var(--icon-stroke)]" style={{ width: pt(24), height: pt(24) }} />
                  </span>
                </div>
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full bg-(--device-frame-bezel)"
                  style={{ top: pt(R.island.top), width: pt(R.island.w), height: pt(R.island.h) }}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 rounded-full bg-text"
                  style={{ bottom: pt(R.home.bottom), width: pt(R.home.w), height: pt(R.home.h) }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
