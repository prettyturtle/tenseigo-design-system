'use client';
import { LayoutGroup, motion } from 'motion/react';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, type HTMLAttributes } from 'react';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { shakeKeyframes, useMotionTokens } from '../lib/motion.ts';
import { hasRuby, rubyPlain } from '../lib/ruby.ts';
import { teacherMarks } from '../stamps/TeacherMarks.tsx';
import { check, maru, Stamp } from './Stamp.tsx';
import { WordTile, WordTileGroup, type WordTileSize } from './WordTile.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export interface AnswerTile {
  id: string;
  /** `{私|わたし}は` 표기 */
  text: string;
  /** 읽어 주는 이름 (기본: 후리가나를 뺀 글자) */
  label?: string;
  /** 조각 아래 한국어 발음 줄 */
  pron?: string;
}

export type AnswerResult = 'correct' | 'partial' | 'wrong' | null;

export interface AnswerLineProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** 보관함의 조각들 — 이 순서가 각 조각의 "원래 자리"다 */
  tiles: AnswerTile[];
  /** 답 줄에 놓인 조각 id (놓은 순서) */
  value: string[];
  onChange: (value: string[]) => void;
  /** 채점 결과. correct 면 밑줄이 정답 색이 되고 ○ 도장, partial(조각 하나 틀림·두 조각 순서만 바뀜)이면 △ 도장, wrong 이면 답 줄이 흔들리고 ✓ */
  result?: AnswerResult;
  /** 답 줄이 비었을 때 안내 */
  placeholder?: string;
  /** 채점 뒤처럼 더 고칠 수 없을 때 */
  disabled?: boolean;
  /**
   * 조각 크기 — 이 문제의 모든 조각(답 줄 · 보관함 · 빈 칸)이 같은 크기를 쓴다. 기본 md 는 지금 그대로.
   * sm 은 본문 크기 글자 · 높이 44 — 영어 문장처럼 조각이 많을 때. 조각 하나라도 후리가나가 있으면 모든 조각이 읽기 자리를 둔다
   */
  size?: WordTileSize;
}

const plain = (t: AnswerTile) => t.label ?? rubyPlain(t.text);
// 빈 답 줄도 조각 한 줄 높이를 미리 차지한다
const LINE_MIN: Record<WordTileSize, string> = { md: 'min-h-(--answer-line-min-height)', sm: 'min-h-(--answer-line-sm-min-height)' };

/**
 * 답 줄 + 조각 보관함. 조각을 누르면 답 줄 끝으로 날아가 붙고, 떠난 자리는 같은 크기의 빈 칸으로 남는다.
 * 답 줄에서 다시 누르면 맨 뒤가 아니라 원래 자리로 돌아간다 — 보관함은 고르는 동안 모양이 변하지 않는다.
 * 끌기 없이 누르기만으로 끝나고, 키보드로는 Tab 으로 조각을 고르고 Space·Enter 로 옮긴다.
 */
export function AnswerLine({
  tiles,
  value,
  onChange,
  result = null,
  placeholder,
  disabled = false,
  size = 'md',
  className,
  ...rest
}: AnswerLineProps) {
  const group = useId();
  const L = useLearnText();
  const m = useMotionTokens();
  const root = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string | null>(null);
  const placed = new Set(value);
  const byId = new Map(tiles.map((t) => [t.id, t]));
  const line = value.map((id) => byId.get(id)).filter((t): t is AnswerTile => !!t);

  const move = (id: string, toLine: boolean) => {
    if (disabled) return;
    // 키보드로 옮겼을 때 포커스가 사라지지 않게 다음에 누를 조각으로 옮겨 둔다
    if (toLine) {
      const home = tiles.findIndex((t) => t.id === id);
      const rest = [...tiles.slice(home + 1), ...tiles.slice(0, home)].filter((t) => !placed.has(t.id));
      focusNext.current = rest[0] ? `bank:${rest[0].id}` : `line:${id}`;
    } else {
      const at = value.indexOf(id);
      const after = value[at + 1] ?? value[at - 1];
      focusNext.current = after ? `line:${after}` : `bank:${id}`;
    }
    haptic('selection');
    onChange(toLine ? [...value, id] : value.filter((v) => v !== id));
  };

  useLayoutEffect(() => {
    const key = focusNext.current;
    focusNext.current = null;
    // 옮긴 조각이 사라지면 포커스가 body 로 떨어진다. 다른 곳에 포커스가 있으면 건드리지 않는다
    const active = document.activeElement;
    if (!key || (active && active !== document.body && !root.current?.contains(active))) return;
    root.current?.querySelector<HTMLElement>(`[data-tile="${key}"]`)?.focus({ preventScroll: true });
  }, [value]);

  const prev = useRef(result);
  useEffect(() => {
    if (prev.current !== result) {
      if (result === 'correct' || result === 'partial') haptic('success');
      else if (result === 'wrong') haptic('error');
    }
    prev.current = result;
  }, [result]);

  const sentence = line.map(plain).join(' ');
  const ruby = tiles.some((t) => hasRuby(t.text));
  const tileGroup = useMemo(() => ({ size, ruby }), [size, ruby]);

  return (
    <div ref={root} className={cn('min-w-0', className)} {...rest}>
      <LayoutGroup id={group}>
        <WordTileGroup value={tileGroup}>
          <motion.div
            role="group"
            aria-label={L.answerLine}
            animate={result === 'wrong' && !m.reduced ? { x: shakeKeyframes.wrong } : { x: 0 }}
            transition={{ duration: m.duration('slow'), ease: m.ease('standard') }}
            className={cn(
              `relative flex ${LINE_MIN[size]} flex-wrap content-start gap-2 pt-2 pb-3 pr-16`,
              'shadow-[inset_0_-1.5px_0_var(--color-border-strong)] transition-shadow duration-base ease-standard',
              (result === 'correct' || result === 'partial') && 'shadow-[inset_0_-1.5px_0_var(--color-correct)]',
              result === 'wrong' && 'shadow-[inset_0_-1.5px_0_var(--color-wrong)]',
            )}
          >
            {line.length === 0 && <span className="self-center py-3 text-caption text-text-subtle">{placeholder ?? L.tilePlaceholder}</span>}
            {line.map((t) => (
              <WordTile
                key={t.id}
                data-tile={`line:${t.id}`}
                text={t.text}
                pron={t.pron}
                label={fill(L.tileRemove, { label: plain(t) })}
                layoutId={`${group}-${t.id}`}
                layout
                disabled={disabled}
                onPress={() => move(t.id, false)}
              />
            ))}
            <span aria-hidden className="pointer-events-none absolute -top-2 right-0 size-16">
              {result === 'correct' && <Stamp key="ok" stamp={maru} decorative className="size-full" />}
              {result === 'partial' && <Stamp key="half" stamp={teacherMarks.sankaku} decorative className="size-full" />}
              {result === 'wrong' && <Stamp key="ng" stamp={check} decorative className="size-full" delay={m.reduced ? 0 : 380} />}
            </span>
          </motion.div>
          <div role="group" aria-label={L.tileBank} className="mt-4 flex flex-wrap gap-2">
            {tiles.map((t) =>
              placed.has(t.id) ? (
                <WordTile key={`${t.id}-empty`} text={t.text} pron={t.pron} empty />
              ) : (
                <WordTile
                  key={t.id}
                  data-tile={`bank:${t.id}`}
                  text={t.text}
                  pron={t.pron}
                  label={plain(t)}
                  layoutId={`${group}-${t.id}`}
                  disabled={disabled}
                  onPress={() => move(t.id, true)}
                />
              ),
            )}
          </div>
        </WordTileGroup>
      </LayoutGroup>
      <span aria-live="polite" className="sr-only">
        {result ? `${result === 'correct' ? L.correct : result === 'partial' ? L.partial : L.wrong}. ${sentence}` : line.length ? fill(L.lineNow, { sentence }) : ''}
      </span>
    </div>
  );
}
