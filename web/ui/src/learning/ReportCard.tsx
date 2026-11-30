'use client';
import { motion } from 'motion/react';
import { useEffect, useRef, type HTMLAttributes, type KeyboardEvent, type PointerEvent } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { rovingIndex } from '../lib/roving.ts';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export type Grade = 1 | 2 | 3 | 4 | 5;

export interface ReportRow {
  /** 과목 (일본어, 예: 聞く) */
  subject: string;
  /** 한국어 이름 (예: 듣기) */
  label: string;
  grade: Grade;
}

export interface ReportCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  rows: ReportRow[];
  /** 아래 눈금 설명 (1 がんばろう · 3 ふつう · 5 たいへんよい) */
  legend?: boolean;
  /** 주면 칸을 눌러(또는 끌어) 성적을 바꿀 수 있다 — 키보드는 ←→ · Home · End */
  onGradeChange?: (row: number, grade: Grade) => void;
  /** 바뀔 때마다 칸을 즉시 비우고 처음부터 다시 채운다 (채우기 다시 보기) */
  replay?: number;
  /** false 면 채우는 움직임 없이 다 채운 모양 */
  animate?: boolean;
}

export const GRADE_WORDS: Record<Grade, string> = { 5: 'たいへんよい', 4: 'よい', 3: 'ふつう', 2: 'もうすこし', 1: 'がんばろう' };
const GRADES: Grade[] = [1, 2, 3, 4, 5];
const clamp = (g: number) => Math.max(1, Math.min(5, g)) as Grade;

function Track({ row, index, fresh, editable, onGradeChange }: { row: ReportRow; index: number; fresh: boolean; editable: boolean; onGradeChange?: ReportCardProps['onGradeChange'] }) {
  const m = useMotionTokens();
  const L = useLearnText();
  const dragging = useRef(false);
  const set = (g: Grade) => {
    if (g === row.grade) return;
    haptic('selection');
    onGradeChange?.(index, g);
  };
  // 누른 곳(또는 끌고 간 곳)에 가장 가까운 칸
  const fromPointer = (e: PointerEvent<HTMLSpanElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return clamp(Math.ceil(((e.clientX - r.left) / r.width) * 5));
  };

  const step = m.duration('fast') / 2;
  const segs = GRADES.map((g, k) => (
    <span key={g} className="flex h-full items-center">
      <i className="relative block h-(--report-card-seg-height) w-full overflow-hidden rounded-xs bg-surface-2">
        <motion.i
          className="absolute inset-0 block origin-left bg-accent"
          initial={fresh ? (m.reduced ? { opacity: 0 } : { scaleX: 0 }) : false}
          animate={m.reduced ? { opacity: g <= row.grade ? 1 : 0 } : { scaleX: g <= row.grade ? 1 : 0 }}
          // 처음 채울 때만 칸마다·줄마다 순서대로, 그 뒤 바꿀 때는 바로
          transition={{ duration: m.reduced ? m.duration('base') : m.duration('slow'), ease: m.ease('emphasized'), delay: fresh ? k * step + index * step * 2 : 0 }}
        />
      </i>
    </span>
  ));

  const common = 'grid h-(--size-touch) grid-cols-5 gap-1';
  if (!editable) {
    return (
      <span role="img" aria-label={fill(L.gradeOf, { label: row.label, grade: row.grade })} className={common}>
        {segs}
      </span>
    );
  }
  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={fill(L.gradeSlider, { label: row.label })}
      aria-valuemin={1}
      aria-valuemax={5}
      aria-valuenow={row.grade}
      aria-valuetext={`${row.grade} ${GRADE_WORDS[row.grade]}`}
      className={cn(common, 'cursor-pointer touch-none rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus')}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        set(fromPointer(e));
      }}
      onPointerMove={(e) => dragging.current && set(fromPointer(e))}
      onPointerUp={() => (dragging.current = false)}
      onPointerCancel={() => (dragging.current = false)}
      onKeyDown={(e: KeyboardEvent<HTMLSpanElement>) => {
        // ↑→ 한 칸 올림 · ↓← 내림 · Home/End 끝 — 끝에서 돌아가지 않는다 (Rating 과 같은 규칙)
        const i = rovingIndex(e.key, row.grade - 1, 5, { orientation: 'both', upIsNext: true, wrap: false, fromNone: 'first' });
        if (i === null) return;
        e.preventDefault();
        set((i + 1) as Grade);
      }}
    >
      {segs}
    </span>
  );
}

function Rows({ rows, editable, animate, onGradeChange }: { rows: ReportRow[]; editable: boolean; animate: boolean; onGradeChange?: ReportCardProps['onGradeChange'] }) {
  // 처음 그릴 때(또는 replay 로 새로 그릴 때)만 순서대로 채운다
  const fresh = useRef(animate);
  useEffect(() => {
    fresh.current = false;
  }, []);
  return rows.map((r, i) => (
    <div key={i} className="grid grid-cols-[calc(var(--spacing)*14)_minmax(0,1fr)_auto] items-center gap-3">
      <span className="jp text-label leading-tight font-medium">
        {r.subject}
        <small className="block font-sans text-caption font-medium text-text-subtle">{r.label}</small>
      </span>
      <Track row={r} index={i} fresh={fresh.current} editable={editable} onGradeChange={onGradeChange} />
      {/* 다섯 이름을 같은 칸에 겹쳐 두어 성적이 바뀌어도 폭이 그대로다 */}
      <span aria-hidden className="grid text-right whitespace-nowrap">
        {GRADES.map((g) => (
          <span key={g} className={cn('jp text-caption text-text-muted [grid-area:1/1]', g !== r.grade && 'invisible')}>
            <b className="mr-1 font-sans text-body font-bold text-text">{g}</b>
            {GRADE_WORDS[g]}
          </span>
        ))}
      </span>
    </div>
  ));
}

/**
 * 통지표 5단계 성적. 줄마다 과목 · 다섯 칸 막대 · 성적 이름.
 * 칸은 왼쪽부터 차례로 차오른다(slow · emphasized, 칸·줄마다 순서대로). replay 를 바꾸면 즉시 비운 뒤 다시 채운다.
 * onGradeChange 를 주면 칸을 눌러·끌어 성적을 바꾸는 슬라이더가 된다 (키보드 ←→).
 */
export function ReportCard({ rows, legend = true, onGradeChange, replay = 0, animate = true, className, ...rest }: ReportCardProps) {
  return (
    <div className={cn('min-w-0', className)} {...rest}>
      <Rows key={replay} rows={rows} editable={!!onGradeChange} animate={animate} onGradeChange={onGradeChange} />
      {legend && (
        <div aria-hidden className="jp mt-2 flex justify-between border-t border-border pt-2 text-caption text-text-subtle">
          <span>1 {GRADE_WORDS[1]}</span>
          <span>3 {GRADE_WORDS[3]}</span>
          <span>5 {GRADE_WORDS[5]}</span>
        </div>
      )}
    </div>
  );
}
