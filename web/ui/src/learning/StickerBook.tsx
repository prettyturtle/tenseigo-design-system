'use client';
import { motion } from 'motion/react';
import type { ReactNode, Ref } from 'react';
import { Badge } from '../feedback/Badge.tsx';
import { cn } from '../lib/cn.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { NameSeal } from '../stamps/NameSeal.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { silhouetteStyle, UnlockTile } from './CharacterCard.tsx';

export type StickerSeason = 'spring' | 'summer' | 'autumn' | 'winter';

export interface Sticker {
  id: string;
  /** 스티커 이름 (예: 사쿠라와 처음 반말) */
  name: string;
  /** 그림 — 주소(투명 배경 PNG·SVG)면 못 받았을 때 같은 그림의 실루엣이 보인다. 직접 그린 그림(ReactNode)은 못 받았을 때 빈 칸 */
  art: string | ReactNode;
  earned: boolean;
  /** 못 받았을 때 이름 대신 보일 안내 (예: 7일 연속 등교하면 받아요) */
  hint?: string;
  /** 그해에만 받는 계절 스티커의 연도 — 칸 모서리에 연도 도장이 찍힌다 */
  year?: number | string;
  /** 연도 도장 색 — 그 계절 고정색. 없으면 朱色 */
  season?: StickerSeason;
  /** 방금 받은 스티커 — 점 표시 */
  isNew?: boolean;
}

type LabelInput = Pick<Sticker, 'name' | 'earned' | 'hint' | 'year' | 'isNew'>;

/** 읽어 주는 이름 — 받았으면 이름 · 연도 · 새 스티커, 못 받았으면 「아직 못 받은 스티커」 · 안내 */
export function stickerLabel(s: LabelInput, t: UiText): string {
  if (!s.earned) return [t.stickerLocked, s.hint].filter(Boolean).join(', ');
  return [s.name, s.year != null && s.year !== '' ? fill(t.stickerYear, { year: s.year }) : '', s.isNew ? t.stickerNew : ''].filter(Boolean).join(', ');
}

export interface StickerSlotProps extends Omit<Sticker, 'id'> {
  /** 누르면 스티커 상세로. 못 받은 칸은 누를 수 없다 */
  onPress?: () => void;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
}

/**
 * 스티커 수첩의 한 칸. 받은 스티커는 그림과 이름, 못 받은 스티커는 실루엣과 「？？？」·안내.
 * 실루엣과 그림은 같은 칸에 겹쳐 있어 받아도 칸 크기가 그대로이고, 받는 순간 그림이 톡 튄다.
 */
export function StickerSlot({ name, art, earned, hint, year, season, isNew = false, onPress, className, ref }: StickerSlotProps) {
  const t = useUiText();
  const url = typeof art === 'string' ? art : null;
  return (
    <UnlockTile
      ref={ref}
      unlocked={earned}
      label={stickerLabel({ name, earned, hint, year, isNew }, t)}
      onPress={onPress}
      className={className}
      artClassName="relative block aspect-square w-full rounded-md bg-surface-2"
      art={(pop) => (
        <>
          {url ? (
            // 그림 전체가 보이게 contain (CharacterCard 는 위쪽을 맞춰 cover)
            <span className={cn('absolute inset-2 bg-text-subtle transition-opacity duration-slow ease-standard', earned && 'opacity-0')} style={silhouetteStyle(url, 'contain', 'center')} />
          ) : (
            !earned && <span className="absolute inset-2 rounded-md border-2 border-dashed border-border-strong" />
          )}
          <motion.span className="absolute inset-2" {...pop}>
            {/* 못 받은 그림은 그리지 않는다 — 실루엣 아래로 비쳐 보이지 않게 */}
            {earned && (url ? <img src={url} alt="" draggable={false} className="absolute inset-0 size-full object-contain" /> : <span className="absolute inset-0 grid place-items-center">{art}</span>)}
          </motion.span>
        </>
      )}
      marks={
        <>
          {earned && isNew && <Badge dot tone="accent" className="absolute top-2 left-2" />}
          {year != null && year !== '' && (
            // NameSeal 이 relative 를 가지므로 자리는 감싸는 칸이 잡는다
            <span className="absolute right-1 bottom-1">
              <NameSeal name={String(year)} size={32} tone={season ?? 'correct'} animate={false} decorative />
            </span>
          )}
        </>
      }
      name={<span className="block truncate text-label">{name}</span>}
      hint={hint}
    />
  );
}

export interface StickerBookProps {
  stickers: Sticker[];
  /** 받은 스티커를 누르면 — 상세(크게 보기·받은 날)는 부모가 연다 */
  onSelect?: (id: string) => void;
  /** 읽어 주는 이름. 기본 「스티커 수첩」 */
  label?: string;
  className?: string;
}

/** 스티커 수첩 — 칸을 격자로 놓는다. 좁으면 3칸, 넓으면 4칸 · 5칸 */
export function StickerBook({ stickers, onSelect, label, className }: StickerBookProps) {
  const t = useUiText();
  const earned = stickers.filter((s) => s.earned).length;
  return (
    <div className={cn('@container w-full', className)}>
      <ul aria-label={`${label ?? t.stickerBook}, ${fill(t.stickerCount, { n: earned, total: stickers.length })}`} className="grid grid-cols-3 gap-3 @md:grid-cols-4 @2xl:grid-cols-5">
        {stickers.map(({ id, ...s }) => (
          <li key={id} className="flex min-w-0">
            <StickerSlot {...s} onPress={onSelect ? () => onSelect(id) : undefined} />
          </li>
        ))}
      </ul>
    </div>
  );
}
