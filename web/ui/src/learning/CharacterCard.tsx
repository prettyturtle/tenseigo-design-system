'use client';
import { motion, type TargetAndTransition, type Transition } from 'motion/react';
import { ImageOff, Lock } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { imageState } from '../data-display/Image.tsx';
import { Badge } from '../feedback/Badge.tsx';
import { Skeleton } from '../feedback/Skeleton.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { BondHearts } from './BondHearts.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export interface CharacterCardProps {
  /** 인물 이름 (한국어) */
  name: string;
  /** 일본어 이름 (예: 大地) */
  nameJa?: string;
  /** 관계·소속 (예: 배구부 2학년) */
  role?: string;
  /** 인물 그림 주소 (투명 배경). 잠겼을 때는 같은 그림의 실루엣만 보인다 */
  image: string;
  /** 해금했는지. false → true 로 바뀌는 순간 실루엣이 그림으로 바뀌며 톡 튄다 */
  unlocked: boolean;
  /** 잠겼을 때 이름 대신 보일 안내 (예: 4월 20일 장면에서 만나요) */
  hint?: string;
  /** 인연 단계 (해금 뒤에만 보임) */
  bond?: number;
  /** 새로 만난 인물 표시 */
  isNew?: boolean;
  /** 누르면 인물 소개로. 잠긴 칸은 누를 수 없다 */
  onPress?: () => void;
  /** 고른 인물 (도감에서 하나를 고르는 목록). 주면 고른 표시(accent 바탕 · 테두리)와 상태를 읽어 준다 */
  selected?: boolean;
  /** 고른 상태를 읽어 주는 방식 — pressed: 켜짐(aria-pressed, 기본) · current: 지금 보고 있는 인물(aria-current) */
  selectedAs?: 'pressed' | 'current';
  /** 풀린 칸을 실루엣 모양으로 그린다 — 누를 수 있고 이름도 보이지만 그림은 윤곽만 (자물쇠 · 「？？？」 없음) */
  silhouette?: boolean;
  /** 그림을 받는 중 — 그림 칸에 Skeleton 이 숨 쉰다 (이름 칸은 그대로) */
  loading?: boolean;
  /** 목록이 방향키로 칸을 옮길 때(roving tabindex) 부르는 쪽이 준다 */
  tabIndex?: number;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/** 실루엣 — 그림의 알파를 가면(mask)으로 써서 토큰 색으로 칠한다 (SwiftUI .renderingMode(.template) · Compose ColorFilter.tint) */
export function silhouetteStyle(url: string, fit: 'cover' | 'contain', position: string): CSSProperties {
  return {
    maskImage: `url("${url}")`,
    WebkitMaskImage: `url("${url}")`,
    maskSize: fit,
    WebkitMaskSize: fit,
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: position,
    WebkitMaskPosition: position,
  };
}

/** flag 가 false → true 로 바뀐 순간부터 true (성공 진동 한 번). 처음부터 true 면 false — 처음 그릴 때는 튀지 않는다 */
export function useJustUnlocked(flag: boolean): boolean {
  const was = useRef(flag);
  const [just, setJust] = useState(false);
  useEffect(() => {
    if (flag && !was.current) {
      setJust(true);
      haptic('success');
    }
    if (!flag) setJust(false);
    was.current = flag;
  }, [flag]);
  return just;
}

export interface UnlockTileProps {
  unlocked: boolean;
  label: string;
  onPress?: () => void;
  /** 고른 칸 — accent 바탕 · 2px 테두리 */
  selected?: boolean;
  /** 아래 여백을 한 칸 더 (인물 칸) */
  tall?: boolean;
  /** 그림 칸의 클래스 (높이 · 비율) */
  artClassName: string;
  /** 그림 칸 안 — 실루엣 · 그림. pop 은 해금되는 순간 그림이 톡 튀는 움직임 (Motion 요소에 펼친다) */
  art: (pop: { initial: false; animate: TargetAndTransition; transition: Transition }) => ReactNode;
  /** 그림 칸 위에 겹치는 표시 (새 · 연도 도장) */
  marks?: ReactNode;
  /** 해금했을 때 이름 칸 */
  name: ReactNode;
  /** 잠겼을 때 「？？？」 아래 안내 */
  hint?: string;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
  'aria-pressed'?: boolean;
  'aria-current'?: 'true';
  'aria-busy'?: boolean;
  tabIndex?: number;
}

/**
 * 잠금 칸의 껍데기 — CharacterCard · StickerSlot 이 함께 쓴다. 잠기면 자물쇠 표시와 「？？？」, 해금되는 순간 진동과 함께 그림이 톡 튄다.
 * 잠김 · 해금 두 이름 칸을 겹쳐 두어 높이가 그대로다. 앱에서 직접 쓰지 않는다
 */
export function UnlockTile({ unlocked, label, onPress, selected, tall = false, artClassName, art, marks, name, hint, className, ref, ...aria }: UnlockTileProps) {
  const m = useMotionTokens();
  const { pressProps } = usePress<HTMLButtonElement>({ disabled: !unlocked });
  const just = useJustUnlocked(unlocked);
  const pop = {
    initial: false as const,
    animate: unlocked ? { opacity: 1, scale: 1 } : { opacity: 0, scale: m.reduced ? 1 : 0.92 },
    transition: just ? m.spring('bouncy') : { duration: 0 },
  };
  return (
    <button
      ref={ref}
      type="button"
      aria-disabled={!unlocked || undefined}
      aria-pressed={aria['aria-pressed']}
      aria-current={aria['aria-current']}
      aria-busy={aria['aria-busy']}
      tabIndex={aria.tabIndex}
      aria-label={label}
      onClick={() => unlocked && onPress?.()}
      {...pressProps}
      className={cn(
        cn('pressable flex w-full min-w-0 flex-col items-center gap-2 rounded-lg', selected ? 'bg-accent-soft' : 'bg-surface', 'p-3', tall && 'pb-4', 'text-center select-none'),
        selected ? 'shadow-[inset_0_0_0_2px_var(--color-accent-strong)]' : 'shadow-[inset_0_0_0_1px_var(--color-border)]',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        unlocked ? 'cursor-pointer' : 'cursor-not-allowed',
        className,
      )}
    >
      <span aria-hidden className={artClassName}>
        {art(pop)}
        {!unlocked && (
          <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-surface text-text-subtle">
            <Icon icon={Lock} size="sm" />
          </span>
        )}
        {marks}
      </span>
      {/* 이름 칸 — 잠김·해금 두 모양을 겹쳐 두어 높이가 그대로다 */}
      <span className="grid w-full min-w-0">
        <span className={cn('min-w-0 [grid-area:1/1]', !unlocked && 'invisible')}>{name}</span>
        <span className={cn('min-w-0 self-center [grid-area:1/1]', unlocked && 'invisible')}>
          <span className="block text-label text-text-subtle">？？？</span>
          {hint && <span className="block text-caption text-text-muted">{hint}</span>}
        </span>
      </span>
    </button>
  );
}

/**
 * 인물 도감 칸. 잠긴 인물은 그림의 실루엣(윤곽만, 글자 색)과 "?" 이름, 해금되면 그림과 이름·인연 하트가 나타난다.
 * 실루엣과 그림은 같은 칸에 겹쳐 있어 해금해도 칸 크기가 그대로다.
 */
export function CharacterCard({ name, nameJa, role, image, unlocked, hint, bond, isNew = false, onPress, selected, selectedAs = 'pressed', silhouette = false, loading = false, tabIndex, className, ref }: CharacterCardProps) {
  const L = useLearnText();
  // 그림을 못 받으면 브라우저의 깨진 그림 대신 Image 와 같은 대체 아이콘 — 하이드레이션 전에 깨진 그림은 error 를 다시 내지 않아 화면이 뜬 뒤 읽는다
  const img = useRef<HTMLImageElement>(null);
  const [failed, setFailed] = useState<string | null>(null);
  useEffect(() => {
    if (img.current && imageState(img.current) === 'error') setFailed(image);
  }, [image]);
  const broken = failed === image;
  const art = unlocked && !silhouette;
  return (
    <UnlockTile
      ref={ref}
      unlocked={unlocked}
      selected={selected}
      tall
      aria-pressed={selected !== undefined && selectedAs === 'pressed' ? selected : undefined}
      aria-current={selected && selectedAs === 'current' ? 'true' : undefined}
      aria-busy={loading || undefined}
      tabIndex={tabIndex}
      label={unlocked ? `${name}${role ? `, ${role}` : ''}${bond != null ? `, ${fill(L.ofMax, { label: L.bond, n: bond, max: 5 })}` : ''}${isNew ? `, ${L.newPerson}` : ''}` : `${L.lockedPerson}${hint ? `, ${hint}` : ''}`}
      onPress={onPress}
      className={className}
      // 그림 칸 — 실루엣·그림을 같은 자리에 겹친다. 인물의 위쪽(얼굴·상반신)이 보이게 맞춰 자른다
      artClassName="relative block h-(--character-card-art) w-full overflow-hidden rounded-md bg-surface-2"
      art={(pop) => (
        <>
          <span
            className={cn('absolute inset-0 bg-text-subtle transition-opacity duration-slow ease-standard', art && 'opacity-0', loading && 'invisible')}
            style={silhouetteStyle(image, 'cover', 'center top')}
          />
          <motion.img
            ref={img}
            src={image}
            alt=""
            draggable={false}
            onError={() => setFailed(image)}
            // 받는 중에는 숨 쉬는 Skeleton 사이로 반쯤 받은 그림이 비치지 않게 숨긴다
            className={cn('absolute inset-0 size-full object-cover object-top', (loading || silhouette) && 'invisible', broken && 'hidden')}
            {...pop}
          />
          {broken && art && !loading && (
            <span className="absolute inset-0 grid place-items-center text-text-subtle">
              <Icon icon={ImageOff} size="lg" />
            </span>
          )}
          {loading && (
            <span className="absolute inset-0">
              <Skeleton shape="rect" fill />
            </span>
          )}
        </>
      )}
      marks={unlocked && isNew && <Badge tone="accent" className="absolute top-2 left-2">{L.newBadge}</Badge>}
      name={
        <>
          <span className={cn('block truncate text-label', selected && 'font-semibold text-accent-strong')}>
            {name}
            {nameJa && (
              <span lang="ja" className="jp ml-1 font-medium text-text-muted">
                {nameJa}
              </span>
            )}
          </span>
          {role && <span className="block truncate text-caption text-text-muted">{role}</span>}
          {bond != null && <BondHearts value={bond} size="sm" className="mt-1" aria-hidden />}
        </>
      }
      hint={hint}
    />
  );
}
