'use client';
import type { ReactNode } from 'react';
import { Progress } from '../feedback/Progress.tsx';
import { hanamaru, Stamp, type StampDefinition } from '../learning/Stamp.tsx';
import { cn } from '../lib/cn.ts';
import { placeStampSet, rallyProgress } from './sets.ts';
import { fill } from '../lib/uiText.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';

export { rallyProgress };

export type RallyStampKind = keyof typeof placeStampSet;

/** 명소 도장 — 후지산 · 도리이. 랠리 칸에는 계절·학교 도장도 함께 쓴다 */
export const rallyStamps: Record<RallyStampKind, StampDefinition> = placeStampSet;

export interface StampRallySlot {
  stamp: StampDefinition;
  /** 칸 이름 (예: 봄 · 벚꽃) */
  label: string;
  collected: boolean;
}

export interface StampRallyProps {
  title: string;
  /** 제목 아래 한 줄 (기간 · 보상 등) */
  description?: string;
  slots: StampRallySlot[];
  /** 방금 모은 칸 (그 칸만 찍히는 움직임) */
  latest?: number;
  className?: string;
}

export interface StampCardFrameProps {
  /** 카드의 읽어 주는 이름 */
  label: string;
  title: string;
  /** 제목 글자에 더할 클래스 (일본어 제목이면 jp) */
  titleClassName?: string;
  /** 제목 아래 한 줄 — 부르는 쪽이 <p> 째 넘긴다 (글자 · 알림 방식이 카드마다 다르다) */
  subtitle?: ReactNode;
  /** 다 채웠을 때 머리 오른쪽에 찍히는 도장. 자리는 늘 비워 두어 찍혀도 제목 줄이 움직이지 않는다 */
  completeStamp?: { stamp: StampDefinition; delay: number; decorative?: boolean };
  /** 도장 자리를 읽기에서 뺄지 */
  completeHidden: boolean;
  /** 방금 채운 칸이 있다 — 머리 도장도 찍히는 움직임으로 */
  latest: boolean;
  className?: string;
  children: ReactNode;
}

/** 도장 카드의 바깥 — StampRally · RadioTaisoCard · DailySchedule 가 함께 쓴다. 앱에서 직접 쓰지 않는다 */
export function StampCardFrame({ label, title, titleClassName, subtitle, completeStamp, completeHidden, latest, className, children }: StampCardFrameProps) {
  return (
    <section aria-label={label} className={cn('@container w-full rounded-xl border border-border bg-surface p-4 shadow-1 @md:p-5', className)}>
      <header className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className={cn(titleClassName, 'text-headline text-text')}>{title}</h3>
          {subtitle}
        </div>
        <div className="size-16 shrink-0" aria-hidden={completeHidden}>
          {completeStamp && <Stamp stamp={completeStamp.stamp} size={64} decorative={completeStamp.decorative} delay={latest ? completeStamp.delay : 0} animate={latest} />}
        </div>
      </header>
      {children}
    </section>
  );
}

/**
 * 스탬프 랠리 카드 — 칸마다 도장을 모으고, 진행 막대(Progress)가 차고, 다 모으면 하나마루가 찍힌다.
 * 빈 칸은 점선 동그라미로 자리를 지켜, 도장이 찍혀도 칸 크기가 변하지 않는다.
 */
export function StampRally({ title, description, slots, latest, className }: StampRallyProps) {
  const L = useLearnText();
  const count = slots.filter((s) => s.collected).length;
  const done = slots.length > 0 && count === slots.length;

  return (
    <StampCardFrame
      label={fill(L.rallyOf, { title })}
      title={title}
      subtitle={description && <p className="mt-1 text-caption text-text-muted">{description}</p>}
      completeStamp={done ? { stamp: hanamaru, delay: 900 } : undefined}
      completeHidden={!done}
      latest={latest !== undefined}
      className={className}
    >
      <div className="mt-3 flex items-center gap-3">
        <Progress value={count} max={slots.length} label={L.rallyCollected} size="md" className="flex-1" />
        <span className="shrink-0 text-label text-text tabular-nums" aria-live="polite">
          {count} / {slots.length}
        </span>
      </div>

      <ol className="mt-4 grid grid-cols-3 gap-x-2 gap-y-3 @sm:grid-cols-4 @lg:grid-cols-5 @2xl:grid-cols-6">
        {slots.map((s, i) => (
          <li key={i} className="flex min-w-0 flex-col items-center gap-2" aria-label={`${s.label} ${s.collected ? L.stampGot : L.stampNotYet}`}>
            <div className="relative grid aspect-square w-full place-items-center rounded-full border-2 border-dashed border-border-strong">
              {s.collected ? (
                <Stamp stamp={s.stamp} decorative animate={i === latest} className="size-5/6" />
              ) : (
                <span aria-hidden className="text-label text-text-subtle tabular-nums">
                  {i + 1}
                </span>
              )}
            </div>
            <span aria-hidden className="w-full truncate text-center text-caption text-text-muted">
              {s.label}
            </span>
          </li>
        ))}
      </ol>
    </StampCardFrame>
  );
}
