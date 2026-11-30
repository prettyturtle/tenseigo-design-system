'use client';
import { Stamp, type StampDefinition } from '../learning/Stamp.tsx';
import { cn } from '../lib/cn.ts';
import { attendance, radioStampSet, sealStampSet } from './sets.ts';
import { StampCardFrame } from './StampRally.tsx';
import { fill } from '../lib/uiText.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';

export { attendance };

export type RadioStampKind = keyof typeof radioStampSet;

/** 라디오 체조 출석 도장 — 해님(taiso) · 出(shusseki) */
export const radioStamps: Record<RadioStampKind, StampDefinition> = radioStampSet;

export interface RadioTaisoDay {
  /** 칸에 쓰는 날짜 (예: 21) */
  label: string;
  /** 읽어 주는 날짜 (예: 7월 21일) */
  date: string;
  stamped: boolean;
  /** 토·일 — 날짜 글자만 색을 바꾼다 */
  weekend?: boolean;
}

export interface RadioTaisoCardProps {
  days: RadioTaisoDay[];
  title?: string;
  /** 카드 주인 이름 */
  owner?: string;
  /** 방금 찍은 날 (그 칸만 찍히는 움직임) */
  latest?: number;
  stamp?: RadioStampKind;
  className?: string;
}

/**
 * 여름방학 라디오 체조 출석 카드. 날짜 칸에 도장이 하나씩 쌓이고, 하루도 빠지지 않으면 머리에 皆勤 도장이 찍힌다.
 * 칸 상태는 days 로만 바뀐다 (부모가 가진다).
 */
export function RadioTaisoCard({ days, title = 'なつやすみ ラジオ体操', owner, latest, stamp = 'taiso', className }: RadioTaisoCardProps) {
  const { count, total, perfect } = attendance(days.map((d) => d.stamped));
  const L = useLearnText();
  return (
    <StampCardFrame
      label={fill(L.radioOf, { title })}
      title={title}
      titleClassName="jp break-keep"
      subtitle={
        <p className="mt-1 text-caption text-text-muted">
          {owner && <span className="font-semibold text-text">{owner} · </span>}
          <span aria-live="polite">
            {`${L.radioAttend} `}
            <b className="font-semibold text-text tabular-nums">{count}</b>
            {` ${fill(L.radioTotal, { total })}`}
          </span>
        </p>
      }
      completeStamp={perfect ? { stamp: sealStampSet.kaikin, delay: 900 } : undefined}
      completeHidden={!perfect}
      latest={latest !== undefined}
      className={className}
    >
      <ol className="mt-3 grid grid-cols-7 gap-1 @md:gap-2">
        {days.map((d, i) => (
          <li
            key={i}
            aria-label={`${d.date} ${d.stamped ? L.radioAttend : L.stampNotYet}`}
            className="relative grid aspect-square place-items-end rounded-md bg-bg p-1"
          >
            <span aria-hidden className={cn('absolute top-1 left-1 text-caption tabular-nums @md:left-2', d.weekend ? 'text-accent-strong' : 'text-text-subtle')}>
              {d.label}
            </span>
            {d.stamped && <Stamp stamp={radioStamps[stamp]} decorative animate={i === latest} className="size-3/4" />}
          </li>
        ))}
      </ol>
    </StampCardFrame>
  );
}
