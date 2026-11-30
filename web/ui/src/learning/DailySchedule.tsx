'use client';
import { haptic } from '../lib/haptics.ts';
import { cn } from '../lib/cn.ts';
import { usePress } from '../lib/usePress.ts';
import { fill, type UiText } from '../lib/uiText.ts';
import { schoolStamps } from '../stamps/SchoolStamp.tsx';
import { attendance, sealStampSet } from '../stamps/sets.ts';
import { StampCardFrame } from '../stamps/StampRally.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Stamp, type StampDefinition } from './Stamp.tsx';

/** 오늘의 일과 세 칸 — 아침 조회(오늘의 복습) · 수업(새 장면) · 방과 후(단어장) */
export type ScheduleSlotId = 'morning' | 'class' | 'after';

export interface ScheduleSlot {
  id: ScheduleSlotId | (string & {});
  done: boolean;
  /** 칸 이름. 기본은 id 에 맞는 사전 문구 */
  label?: string;
  /** 칸 이름 아래 한 줄 (예: 장면 1/2). 기본은 하는 일 */
  hint?: string;
}

const KEYS: Record<ScheduleSlotId, { label: keyof UiText; hint: keyof UiText }> = {
  morning: { label: 'scheduleMorning', hint: 'scheduleMorningHint' },
  class: { label: 'scheduleClass', hint: 'scheduleClassHint' },
  after: { label: 'scheduleAfter', hint: 'scheduleAfterHint' },
};

/** 칸 이름과 아래 한 줄 — 넘긴 글자가 이기고, 없으면 id 의 사전 문구 */
export function scheduleText(slot: ScheduleSlot, t: UiText): { label: string; hint?: string } {
  const k = KEYS[slot.id as ScheduleSlotId];
  const label = slot.label ?? (k ? (t[k.label] as string) : slot.id);
  const hint = slot.hint ?? (k ? (t[k.hint] as string) : undefined);
  return hint === undefined ? { label } : { label, hint };
}

export interface DailyScheduleProps {
  slots: ScheduleSlot[];
  /** 방금 채운 칸 id — 그 칸만 도장이 찍히는 움직임 (다 채웠으면 머리의 よくできました 도 이어서) */
  latest?: string;
  /** 주면 칸을 누를 수 있다 (그 일로 가기) */
  onSelect?: (id: string) => void;
  /** 제목. 기본 「오늘의 일과」 */
  title?: string;
  /** 다 채웠을 때 한 줄. 기본 「참 잘했어요」 */
  doneLabel?: string;
  /** 칸을 채우는 도장. 기본 済(완료) */
  stamp?: StampDefinition;
  className?: string;
}

function Slot({ slot, text, animate, onSelect, t, stamp }: { slot: ScheduleSlot; text: { label: string; hint?: string }; animate: boolean; onSelect?: (id: string) => void; t: UiText; stamp: StampDefinition }) {
  const { pressProps } = usePress<HTMLButtonElement>({});
  const name = `${text.label}${text.hint ? ` (${text.hint})` : ''}, ${slot.done ? t.scheduleDone : t.scheduleTodo}`;
  const body = (
    <>
      <span className="block truncate text-label text-text">{text.label}</span>
      {text.hint && <span className="block truncate text-caption text-text-muted">{text.hint}</span>}
      <span className="mt-2 grid aspect-square w-full place-items-center rounded-md bg-bg">
        {slot.done && <Stamp stamp={stamp} decorative animate={animate} className="size-3/4" />}
      </span>
    </>
  );
  if (!onSelect) {
    return (
      <div className="min-w-0 text-center">
        <span aria-hidden>{body}</span>
        <span className="sr-only">{name}</span>
      </div>
    );
  }
  return (
    <button
      type="button"
      aria-label={name}
      onClick={() => {
        haptic('selection');
        onSelect(slot.id);
      }}
      {...pressProps}
      className="pressable block w-full min-w-0 cursor-pointer rounded-md text-center outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus"
    >
      <span aria-hidden>{body}</span>
    </button>
  );
}

/**
 * 오늘의 일과 카드. 하루를 학교 시간표처럼 세 칸으로 보이고, 칸을 채우면 도장이 찍힌다.
 * 세 칸을 다 채우면 머리에 よくできました 도장과 「참 잘했어요」. 칸 상태는 slots 로만 바뀐다 (부모가 가진다).
 */
export function DailySchedule({ slots, latest, onSelect, title, doneLabel, stamp = sealStampSet.sumi, className }: DailyScheduleProps) {
  const t = useUiText();
  const { count, total, perfect } = attendance(slots.map((s) => s.done));
  const heading = title ?? t.scheduleTitle;
  return (
    <StampCardFrame
      label={heading}
      title={heading}
      titleClassName="break-keep"
      subtitle={
        <p aria-live="polite" className={cn('mt-1 text-caption', perfect ? 'font-semibold text-correct' : 'text-text-muted')}>
          {perfect ? (doneLabel ?? t.scheduleAllDone) : fill(t.scheduleProgress, { n: count, total })}
        </p>
      }
      completeStamp={perfect ? { stamp: schoolStamps.yokudekimashita, delay: 700, decorative: true } : undefined}
      completeHidden
      latest={latest !== undefined}
      className={className}
    >
      <ol className="mt-3 grid grid-cols-3 gap-3">
        {slots.map((s) => (
          <li key={s.id} className="min-w-0">
            <Slot slot={s} text={scheduleText(s, t)} animate={s.id === latest} onSelect={onSelect} t={t} stamp={stamp} />
          </li>
        ))}
      </ol>
    </StampCardFrame>
  );
}
