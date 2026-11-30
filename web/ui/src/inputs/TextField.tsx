'use client';
import { Check, Eye, EyeOff, Mic, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CompositionEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { shakeKeyframes, useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { check as checkStamp, maru, Stamp } from '../learning/Stamp.tsx';
import { teacherMarks } from '../stamps/TeacherMarks.tsx';
import { isComposingKey, useAutosize, useComposition, useControllable } from './hooks.ts';
import { HelpTip } from '../overlays/HelpTip.tsx';
import { useElementAnimate } from '../lib/useElementAnimate.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { fill as fillText } from '../lib/uiText.ts';
import { finishRomaji, romajiToKana } from '../lib/romaji.ts';
import { editMasked, resolveMask, type DigitMask } from './mask.ts';

export type FieldStatus = 'default' | 'error' | 'success';
/** 학습 답의 채점 결과 — 폼 성공(초록)이 아니라 정답 도장과 같은 color.correct, 오답은 차분한 color.wrong. 부분 정답(△)은 정답 색에 △ 도장 */
export type AnswerResult = 'correct' | 'partial' | 'wrong';
export type TextFieldVariant = 'default' | 'search' | 'password' | 'multiline' | 'ja' | 'code';

// ───── 공용 겉모양 — Select · Combobox · DatePicker · NumberStepper 도 같은 상자를 쓴다 ─────

const ringByStatus: Record<FieldStatus | AnswerResult, string> = {
  default: 'inset-ring inset-ring-border-input',
  error: 'inset-ring inset-ring-danger ring-4 ring-danger/14',
  success: 'inset-ring inset-ring-success',
  correct: 'inset-ring inset-ring-correct',
  partial: 'inset-ring inset-ring-correct',
  wrong: 'inset-ring inset-ring-wrong',
};
const focusByStatus: Record<FieldStatus | AnswerResult, string> = {
  default: 'focus-within:inset-ring-accent-strong focus-within:ring-4 focus-within:ring-accent-soft',
  // 붉은 고리는 그대로 두고 포커스 윤곽(color.focus)을 더한다 — Select·DatePicker 의 버튼은 outline-none 이라 outline-solid 로 다시 켠다
  error: 'focus-within:outline-solid focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus',
  success: 'focus-within:ring-4 focus-within:ring-success/16',
  correct: 'focus-within:ring-4 focus-within:ring-correct/14',
  partial: 'focus-within:ring-4 focus-within:ring-correct/14',
  wrong: 'focus-within:ring-4 focus-within:ring-wrong/14',
};

export interface FieldBoxOptions {
  status?: FieldStatus;
  result?: AnswerResult;
  disabled?: boolean;
  readOnly?: boolean;
  /** 갤러리용 — 포커스 모양을 고정으로 보여 준다 */
  focusVisual?: boolean;
  /** 둥근 모양 (검색) */
  round?: boolean;
  /** 높이를 정하지 않는다 (여러 줄) */
  autoHeight?: boolean;
  /** 너비 클래스 — 기본은 부모를 채운다 (w-full) */
  width?: string;
  /** 안쪽 간격 클래스 — 같은 속성 클래스가 겹치면 어느 쪽이 이길지 모르므로 덧붙이지 말고 바꾼다 */
  inner?: string;
}

/**
 * 입력칸 상자의 클래스. 테두리는 color.borderInput(바탕과 3:1)이고, 상태 표시는 inset 테두리 + 바깥 고리라
 * 테두리 굵기가 변하지 않아 글자가 들썩이지 않는다.
 */
export function fieldBoxClass({ status = 'default', result, disabled, readOnly, focusVisual, round, autoHeight, width = 'w-full', inner = 'gap-2 px-(--text-field-padding-x)' }: FieldBoxOptions): string {
  const key = result ?? status;
  let ring = ringByStatus[key];
  let focus = focusByStatus[key];
  let bg = 'bg-surface';
  if (disabled) {
    ring = 'inset-ring inset-ring-border';
    focus = '';
    bg = 'bg-surface-2 text-text-subtle cursor-not-allowed';
  } else if (readOnly) {
    ring = '';
    focus = 'focus-within:ring-2 focus-within:ring-focus';
    bg = 'bg-surface-2 cursor-default';
  } else if (round && key === 'default') {
    ring = '';
    focus = 'focus-within:inset-ring focus-within:inset-ring-accent-strong focus-within:ring-4 focus-within:ring-accent-soft';
    bg = 'bg-surface-2 focus-within:bg-surface';
  }
  if (focusVisual && focus) {
    focus = focus.replaceAll('focus-within:', '');
    if (key === 'default') ring = 'inset-ring';
    if (round) bg = 'bg-surface';
  }
  return cn(
    'relative flex min-w-0 items-center text-text',
    width,
    inner,
    'transition-[box-shadow,background-color] duration-fast ease-standard',
    !autoHeight && 'h-(--text-field-height)',
    round ? 'rounded-full' : 'rounded-md admin:rounded-sm',
    bg,
    ring,
    focus,
  );
}

export interface FieldFrameProps {
  label: string;
  /** 라벨을 눈에서만 숨긴다 (검색). 읽어 주는 이름은 그대로 */
  hideLabel?: boolean;
  /** 라벨이 가리키는 입력 요소 id. 없으면 라벨은 span 이 되고 labelId 로 묶는다 */
  htmlFor?: string;
  labelId: string;
  helpId: string;
  help?: ReactNode;
  status?: FieldStatus;
  result?: AnswerResult;
  /** 도움말 줄 오른쪽 (글자 수 등) */
  aside?: ReactNode;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
  /** 칸 여러 개를 한 묶음으로 읽게 한다 (코드 입력) */
  group?: boolean;
  /** 라벨 옆 "?" 도움말 (HelpTip) — 특징적인 칸에만. 라벨을 숨기면 그리지 않는다 */
  labelHelp?: ReactNode;
  /**
   * 도움말 줄(두 줄 높이)을 늘 잡아 둘지. 기본 true — 문구가 생기고 바뀌어도 아래가 들썩이지 않는다.
   * false 면 도움말이 없을 때 자리를 잡지 않는다 (필터 줄처럼 촘촘한 곳). 그때 오류 문구가 생기면 아래가 밀리는 것은 감수한다.
   */
  reserveHelp?: boolean;
}

/** 라벨 + 상자 + 도움말. 도움말 칸은 두 줄을 미리 잡아 두어 문구가 바뀌어도 아래가 들썩이지 않는다 */
export function FieldFrame({ label, hideLabel, htmlFor, labelId, helpId, help, status = 'default', result, aside, disabled, children, className, group, reserveHelp = true, labelHelp }: FieldFrameProps) {
  const t = useUiText();
  const tone = result === 'correct' || result === 'partial' ? 'text-correct' : result === 'wrong' ? 'text-wrong' : status === 'error' ? 'text-danger' : status === 'success' ? 'text-success' : disabled ? 'text-text-subtle' : 'text-text-muted';
  const Label = htmlFor ? 'label' : 'span';
  const glyph = result ? undefined : status === 'error' ? X : status === 'success' ? Check : undefined;
  // 자리를 잡지 않을 때도 줄은 남겨 둔다 (읽어 주는 알림 영역) — 내용이 없으면 화면에서만 숨긴다
  const collapsed = !reserveHelp && !help && !glyph && !aside;
  return (
    <div
      className={cn('flex min-w-0 flex-col gap-2', className)}
      role={group ? 'group' : undefined}
      aria-labelledby={group ? labelId : undefined}
      aria-describedby={group ? helpId : undefined}
    >
      {labelHelp && !hideLabel ? (
        // "?" 는 라벨 밖 바로 뒤에 — 라벨을 누르면 칸만 반응하게
        <div className="flex items-center gap-1">
          <Label id={labelId} htmlFor={htmlFor} className={cn('text-caption font-semibold', disabled ? 'text-text-subtle' : 'text-text')}>
            {label}
          </Label>
          <HelpTip label={fillText(t.helpOf, { label })}>{labelHelp}</HelpTip>
        </div>
      ) : (
        <Label id={labelId} htmlFor={htmlFor} className={cn('text-caption font-semibold', disabled ? 'text-text-subtle' : 'text-text', hideLabel && 'sr-only')}>
          {label}
        </Label>
      )}
      {children}
      <div
        id={helpId}
        aria-live="polite"
        className={cn('flex items-start gap-1 text-caption transition-colors duration-fast ease-standard', reserveHelp && 'min-h-(--text-field-help-min-height)', collapsed && 'sr-only', tone)}
      >
        {glyph && <Icon icon={glyph} size={16} className="mt-px shrink-0" />}
        <span className="min-w-0 flex-1">{help}</span>
        {aside && <span className="ml-auto whitespace-nowrap tabular-nums">{aside}</span>}
      </div>
    </div>
  );
}

export interface FieldAccessoryProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'onClick'> {
  label: string;
  icon: LucideIcon;
  onPress: () => void;
  pressed?: boolean;
  active?: boolean;
  disabled?: boolean;
  controls?: string;
  /**
   * muted(기본): 칸 끝에 붙는 옅은 버튼(지우기 · 보기 · 마이크) — 오른쪽 여백에 반쯤 걸친다.
   * text: 값 양옆에 서는 진한 버튼(NumberStepper 의 − +) — 여백을 먹지 않고, 못 누르면 흐려진다
   */
  tone?: 'muted' | 'text';
}

/** 뒤 액세서리 버튼 — 보이는 크기 32, 누르는 영역 44 */
export function FieldAccessory({ label, icon, onPress, pressed, active, disabled, controls, tone = 'muted', className, ...rest }: FieldAccessoryProps) {
  const { pressProps } = usePress<HTMLButtonElement>({ disabled });
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      aria-controls={controls}
      disabled={disabled}
      // 누르는 동안 입력칸의 포커스를 빼앗지 않는다 (키보드가 내려가지 않게)
      onMouseDown={(e) => e.preventDefault()}
      onClick={onPress}
      {...pressProps}
      {...rest}
      className={cn(
        'hit-area pressable',
        tone === 'muted' && '-mr-2',
        'grid size-(--text-field-accessory-size) shrink-0 cursor-pointer place-items-center rounded-full [--press-scale:var(--motion-press-scale-icon)]',
        'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed',
        tone === 'text' && 'disabled-state',
        active ? 'bg-accent-strong text-on-accent' : tone === 'text' ? 'text-text hover:bg-surface-2' : 'text-text-muted hover:bg-surface-2 hover:text-text',
        className,
      )}
    >
      <Icon icon={icon} size={20} />
    </button>
  );
}

export interface FieldTriggerProps {
  ref?: Ref<HTMLButtonElement>;
  id?: string;
  open: boolean;
  /** 여는 대화상자 겹침의 id */
  panelId: string;
  labelId: string;
  /** 보이는 값 글자의 id — 라벨과 이어 읽는다 */
  valueId: string;
  helpId: string;
  status?: FieldStatus;
  disabled?: boolean;
  focusVisual?: boolean;
  /** 고른 값이 없다 — 자리 글자를 옅게 */
  empty: boolean;
  leadingIcon?: LucideIcon;
  /** 뒤 아이콘 */
  icon: LucideIcon;
  /** 열리면 뒤 아이콘을 뒤집는다 (▾) */
  flipIcon?: boolean;
  /** 값 글자에 더할 클래스 (시각은 tabular-nums) */
  valueClassName?: string;
  /** 닫혀 있을 때 이 키로 연다 */
  openKeys?: readonly string[];
  onClick: () => void;
  onOpen: () => void;
  children: ReactNode;
}

/** 입력칸 모양의 여는 버튼 — DatePicker · TimePicker · Cascader 가 같은 칸을 쓴다 (겹침은 useFieldPopover) */
export function FieldTrigger({ ref, id, open, panelId, labelId, valueId, helpId, status = 'default', disabled, focusVisual, empty, leadingIcon, icon, flipIcon, valueClassName, openKeys = ['ArrowDown'], onClick, onOpen, children }: FieldTriggerProps) {
  return (
    <button
      ref={ref}
      id={id}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      aria-controls={panelId}
      aria-labelledby={`${labelId} ${valueId}`}
      aria-describedby={helpId}
      aria-invalid={status === 'error' || undefined}
      disabled={disabled}
      onClick={onClick}
      onKeyDown={(e) => {
        if (!open && openKeys.includes(e.key)) {
          e.preventDefault();
          onOpen();
        }
      }}
      className={cn(fieldBoxClass({ status, disabled, focusVisual }), 'cursor-pointer text-left outline-none disabled:cursor-not-allowed')}
    >
      {leadingIcon && <Icon icon={leadingIcon} size={20} className="shrink-0 text-text-subtle" />}
      <span id={valueId} className={cn('min-w-0 flex-1 truncate text-body', valueClassName, empty && 'text-text-subtle')}>
        {children}
      </span>
      <Icon icon={icon} size={20} className={cn('shrink-0 text-text-muted', flipIcon && cn('transition-transform duration-fast ease-standard', open && 'rotate-180'))} />
    </button>
  );
}

/** 마이크가 듣는 동안 퍼지는 고리. 동작 줄이기에서는 고리만 옅게 둔다 */
function MicRing() {
  const m = useMotionTokens();
  if (m.reduced) return <span aria-hidden className="pointer-events-none absolute -inset-1 rounded-full border-2 border-accent opacity-60" />;
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute -inset-1 rounded-full border-2 border-accent"
      initial={{ opacity: 0.8, scale: 0.85 }}
      animate={{ opacity: 0, scale: 1.35 }}
      transition={{ duration: m.duration('deliberate'), ease: m.ease('standard'), repeat: Infinity, repeatDelay: m.duration('slow') }}
    />
  );
}

export interface TextFieldProps {
  label: string;
  variant?: TextFieldVariant;
  /** 라벨을 눈에서만 숨긴다. 검색은 늘 숨긴다 */
  hideLabel?: boolean;
  value?: string;
  defaultValue?: string;
  /** 글자가 바뀔 때마다 (입력기 조합 중 포함) — 제어 컴포넌트의 값 갱신용 */
  onValueChange?: (value: string) => void;
  /** 입력기 조합이 끝난 값으로만 부른다. 검사(로마자 경고·길이)는 여기서 한다 */
  onSettle?: (value: string) => void;
  /** Enter — 입력기 변환 중 Enter 는 제출이 아니다 */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  help?: ReactNode;
  /** 도움말 줄 자리를 늘 잡아 둘지 (기본 true — 들썩임 0). false 면 도움말이 없을 때 자리를 잡지 않는다 */
  reserveHelp?: boolean;
  status?: FieldStatus;
  /** 일본어 답 입력의 채점 결과 */
  result?: AnswerResult;
  leadingIcon?: LucideIcon;
  /** 값이 있을 때만 지우기 × 를 보인다 (자리는 늘 잡아 둔다) */
  clearable?: boolean;
  /** 뒤에 붙는 단위 (분, 개, ×) */
  unit?: string;
  /** 도움말 줄 오른쪽에 글자 수 */
  showCount?: boolean;
  /** 글자 수 기준. 넘어도 막지 않는다 — 넘었는지는 부모가 status 로 알린다 */
  countLimit?: number;
  /** 마이크(말해서 입력) 버튼 — 듣는 중인지는 부모가 정한다 */
  micActive?: boolean;
  onMicPress?: () => void;
  /** 비밀번호 보기 */
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** 여러 줄: 처음 줄 수 · 최대 줄 수 (그 뒤로는 스크롤). 자랄 자리는 처음부터 잡아 둔다 */
  rows?: number;
  maxRows?: number;
  /** 코드 입력 칸 수 */
  length?: number;
  /** 코드 칸이 다 찼을 때 */
  onComplete?: (code: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  name?: string;
  id?: string;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'decimal' | 'email' | 'tel' | 'url' | 'search' | 'none';
  type?: 'text' | 'email' | 'tel' | 'url' | 'number';
  autoFocus?: boolean;
  /** 갤러리용 — 포커스 모양을 고정으로 보여 준다 */
  focusVisual?: boolean;
  className?: string;
  ref?: Ref<HTMLInputElement | HTMLTextAreaElement>;
  /** 라벨 옆 "?" 도움말 (HelpTip) — 이 값이 어디에 쓰이는지 + 예시 한 줄. 특징적인 칸에만 */
  labelHelp?: ReactNode;
  /**
   * 일본어 답(variant="ja") 전용 — 로마자로 치면 치는 대로 가나로 바꾼다(umareta → うまれた). 입력기 조합 중에는 손대지 않고,
   * Enter 로 낼 때 끝의 n 을 ん 으로 마무리한다. true · 'hiragana' 는 히라가나, 'katakana' 는 가타카나. 끄면(기본) 예전과 똑같다
   */
  romaji?: boolean | 'hiragana' | 'katakana';
  /**
   * romaji 를 켠 칸에서 글자가 확정될 때마다 (조합이 끝난 입력 · Enter 마무리) 바꾸기 전 글자와 바꾼 글자를 준다 — onSettle 보다 먼저.
   * 로마자로 쳤는지(raw !== converted) 알아야 할 때. 바꿀 것이 없었으면 둘이 같다
   */
  onRomajiInput?: (raw: string, converted: string) => void;
  /**
   * 형식 고정 입력 — 숫자만 받고 치는 대로 구분자를 입힌다. 배열은 하이픈 묶음([3,2,5] → 123-45-67890), 'thousands' 는 금액 쉼표(1,234,567 — unit 과 같이),
   * 직접 만든 형식은 { format, digits }. 주면 value · onValueChange · onSettle · onSubmit · 폼(name) 값은 숫자만이고, 키패드는 숫자(inputMode numeric)가 기본이다
   */
  mask?: readonly number[] | 'thousands' | DigitMask;
  /** 비밀번호(variant="password") 칸에서 Caps Lock 이 켜져 있으면 도움말 줄에 알린다 (읽기 프로그램도 조용히 읽는다) */
  capsLockHint?: boolean;
}

const len = (v: string) => Array.from(v).length;

/** 코드 칸 사이 틈을 누른 자리(x)에서 가장 가까운 칸 번호 — 칸 가운데까지의 가로 거리로 고른다. 없는 칸(null)은 건너뛴다 */
export function nearestIndex(x: number, rects: ({ left: number; right: number } | null | undefined)[]): number {
  let near = 0;
  let best = Infinity;
  rects.forEach((r, i) => {
    const d = r ? Math.abs(x - (r.left + r.right) / 2) : Infinity;
    if (d < best) [best, near] = [d, i];
  });
  return near;
}

/**
 * 글자 입력칸. 기본 · 앞 아이콘 · 뒤 액세서리(지우기·단위·글자 수·마이크) · 검색 · 비밀번호 · 여러 줄 · 일본어 답 · 코드 6칸.
 * 고르기 겉모양은 Select · DatePicker 가 같은 상자를 쓴다. 높이는 size.control (앱 48 · 사이트 48 · 백오피스 36).
 * 입력기(IME) 조합 중에는 검사(onSettle)·제출(onSubmit)을 부르지 않는다.
 */
export function TextField(props: TextFieldProps) {
  if (props.variant === 'code') return <CodeField {...props} />;
  return <TextInput {...props} />;
}

function TextInput({
  label,
  variant = 'default',
  hideLabel,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onSettle,
  onSubmit,
  placeholder,
  help,
  reserveHelp,
  status = 'default',
  result,
  leadingIcon,
  clearable,
  unit,
  showCount,
  countLimit,
  micActive,
  onMicPress,
  revealed: revealedProp,
  defaultRevealed = false,
  onRevealedChange,
  rows = 2,
  maxRows = 5,
  disabled,
  readOnly,
  required,
  name,
  id,
  autoComplete = 'off',
  inputMode,
  type = 'text',
  autoFocus,
  focusVisual,
  className,
  ref,
  labelHelp,
  romaji,
  onRomajiInput,
  mask: maskProp,
  capsLockHint,
}: TextFieldProps) {
  const t = useUiText();
  const auto = useId();
  const inputId = id ?? `${auto}-input`;
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [revealed, setRevealed] = useControllable(revealedProp, defaultRevealed, onRevealedChange);
  const ime = useComposition();
  const field = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const m = useMotionTokens();
  const [box, animate] = useElementAnimate<HTMLDivElement>();

  const isSearch = variant === 'search';
  const isPassword = variant === 'password';
  const isArea = variant === 'multiline';
  const isJa = variant === 'ja';
  const kanaOpts = isJa && romaji ? { katakana: romaji === 'katakana' } : null;
  const mask = isArea ? undefined : resolveMask(maskProp);
  // mask: 입력기 조합 중에는 모양을 입히지 않고 친 글자를 그대로 둔다 — 조합이 끝나면 숫자만 남긴다
  const [draft, setDraft] = useState<string | null>(null);
  // 지운 키가 Backspace 인지 Delete 인지 (mask 의 커서 계산)
  const lastKey = useRef('');
  const [capsOn, setCapsOn] = useState(false);
  const watchCaps = capsLockHint && isPassword;
  // 로마자를 가나로 바꾼 뒤 커서를 둘 자리 — 값이 바뀌면 끝으로 튀므로 다음 그림에서 되돌린다
  const caret = useRef<number | null>(null);
  const lead = leadingIcon ?? (isSearch ? Search : undefined);
  const canClear = (clearable || isSearch) && !disabled && !readOnly;
  const inert = disabled || readOnly;

  // 오류·오답으로 바뀌는 순간 흔든다. 동작 줄이기에서는 흔들지 않고 색만 바뀐다
  const shakeKey = result === 'wrong' ? 'wrong' : status === 'error' ? 'error' : '';
  const prevShake = useRef(shakeKey);
  const prevResult = useRef(result);
  useEffect(() => {
    if (result && result !== prevResult.current) haptic(result === 'wrong' ? 'error' : 'success');
    prevResult.current = result;
  }, [result]);
  useEffect(() => {
    if (shakeKey && shakeKey !== prevShake.current && box.current && !m.reduced) {
      // 오답은 학습 부품 공통 패턴(DESIGN.md 4장 「오답」), 폼 오류는 잦아드는 한 번 흔들림(「입력 오류」) — 둘 다 slow
      animate(box.current, { x: shakeKey === 'wrong' ? shakeKeyframes.wrong : shakeKeyframes.inputError }, { duration: m.duration('slow'), ease: m.ease('standard') });
    }
    prevShake.current = shakeKey;
  }, [shakeKey, animate, box, m]);

  // 여러 줄: 내용에 맞춰 rows ~ maxRows 사이로 자란다. 그 뒤로는 스크롤
  useAutosize(field, value, rows, maxRows, isArea);

  useLayoutEffect(() => {
    const el = field.current;
    if (caret.current === null || !el) return;
    if (document.activeElement === el) el.setSelectionRange(caret.current, caret.current);
    caret.current = null;
  }, [value]);
  /** 로마자 → 가나 (romaji 를 켠 일본어 답만). 커서 앞부분만 바꾼 길이가 새 커서 자리다 */
  const toKana = (v: string, at: number | null) => {
    if (!kanaOpts) return v;
    const k = romajiToKana(v, kanaOpts);
    if (k !== v) caret.current = Math.min(k.length, romajiToKana(v.slice(0, at ?? v.length), kanaOpts).length);
    onRomajiInput?.(v, k);
    return k;
  };

  const setRef = (el: HTMLInputElement | HTMLTextAreaElement | null) => {
    field.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  /** mask: 친 글자를 숫자 값으로 — 커서는 숫자 기준 자리로 되돌린다 (값을 바꾸면 브라우저가 커서를 끝으로 보낸다) */
  const applyMask = (m: DigitMask, el: HTMLInputElement | HTMLTextAreaElement) => {
    const next = editMasked(m, value, el.value, el.selectionStart ?? el.value.length, lastKey.current === 'Delete');
    lastKey.current = '';
    setDraft(null);
    caret.current = next.caret;
    if (next.digits !== value) {
      setValue(next.digits);
      onSettle?.(next.digits);
      return;
    }
    // 숫자가 그대로면(글자 · 구분자만 침) 값이 안 바뀌어 커서 효과가 돌지 않는다 — 브라우저가 글자를 되돌린 뒤 커서만 맞춘다
    caret.current = null;
    requestAnimationFrame(() => el.ownerDocument.activeElement === el && el.setSelectionRange(next.caret, next.caret));
  };
  const caps = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (watchCaps && typeof e.getModifierState === 'function') setCapsOn(e.getModifierState('CapsLock'));
  };

  const handlers = {
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (mask) {
        if (ime.settled(e)) applyMask(mask, e.target);
        else setDraft(e.target.value);
        return;
      }
      const raw = e.target.value;
      const settled = ime.settled(e);
      const v = settled ? toKana(raw, e.target.selectionStart) : raw;
      setValue(v);
      if (settled) onSettle?.(v);
    },
    onCompositionStart: ime.onCompositionStart,
    onCompositionEnd: (e: CompositionEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      ime.onCompositionEnd();
      if (mask) return applyMask(mask, e.currentTarget);
      const raw = e.currentTarget.value;
      const v = toKana(raw, e.currentTarget.selectionStart);
      if (v !== raw) setValue(v);
      onSettle?.(v);
    },
    onKeyDown: (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      lastKey.current = e.key;
      caps(e);
      if (isComposingKey(e)) return;
      if (e.key === 'Enter' && !isArea && onSubmit) {
        e.preventDefault();
        if (mask) return onSubmit(value);
        const raw = e.currentTarget.value;
        const v = kanaOpts ? finishRomaji(raw, kanaOpts) : raw;
        if (kanaOpts) onRomajiInput?.(raw, v);
        if (v !== raw) {
          setValue(v);
          onSettle?.(v);
        }
        onSubmit(v);
      } else if (e.key === 'Escape' && isSearch && value) {
        e.preventDefault();
        clear();
      }
    },
    onKeyUp: watchCaps ? caps : undefined,
    onBlur: watchCaps ? () => setCapsOn(false) : undefined,
  };

  function clear() {
    setValue('');
    onSettle?.('');
    field.current?.focus();
  }

  const count = showCount ? `${len(value)}${countLimit ? ` / ${countLimit}` : ''}` : undefined;
  const common = {
    id: inputId,
    // mask 칸은 폼에 숫자만 보낸다 (아래 숨은 칸)
    name: mask ? undefined : name,
    value: mask ? (draft ?? mask.format(value)) : value,
    placeholder,
    disabled,
    readOnly,
    required,
    autoFocus,
    autoComplete,
    'aria-describedby': helpId,
    'aria-invalid': status === 'error' || undefined,
    ...handlers,
  };
  const textClass = cn(
    'min-w-0 flex-1 bg-transparent outline-none disabled:cursor-not-allowed',
    isSearch ? 'placeholder:text-text-muted' : 'placeholder:text-text-subtle',
    isJa ? 'jp text-ja-line' : 'text-body',
  );

  const boxEl = (
    <div
      ref={box}
      className={fieldBoxClass({ status, result, disabled, readOnly, focusVisual, round: isSearch, autoHeight: isArea })}
      onPointerDown={(e) => {
        // 상자 어디를 눌러도 글자 칸으로 — 액세서리는 제외
        if (e.target === e.currentTarget) {
          e.preventDefault();
          field.current?.focus();
        }
      }}
      style={isArea ? undefined : { cursor: inert ? undefined : 'text' }}
    >
      {lead && (
        <Icon
          icon={lead}
          size={20}
          className={cn('shrink-0 transition-colors duration-fast ease-standard', isSearch ? 'text-text-muted' : 'text-text-subtle', !inert && 'group-focus-within/tf:text-accent-strong')}
        />
      )}
      {isArea ? (
        <textarea
          ref={setRef}
          rows={rows}
          {...common}
          className={cn(textClass, 'resize-none self-stretch py-3 leading-(--text-field-area-line-height)')}
        />
      ) : (
        <input
          ref={setRef}
          type={isPassword ? (revealed ? 'text' : 'password') : isSearch ? 'search' : type}
          inputMode={inputMode ?? (mask ? 'numeric' : undefined)}
          enterKeyHint={isJa ? 'done' : isSearch ? 'search' : undefined}
          lang={isJa ? 'ja' : undefined}
          spellCheck={isJa ? false : undefined}
          {...common}
          className={cn(textClass, 'h-full [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none')}
        />
      )}
      {unit && <span className="shrink-0 text-label font-normal text-text-muted">{unit}</span>}
      {isJa && (
        // 도장 자리는 늘 잡아 두어 결과가 나와도 글자 칸 너비가 그대로다
        <span aria-hidden className="pointer-events-none grid size-(--text-field-accessory-size) shrink-0 place-items-center">
          {result && <Stamp key={result} stamp={result === 'correct' ? maru : result === 'partial' ? teacherMarks.sankaku : checkStamp} size={40} decorative />}
        </span>
      )}
      {canClear && (
        <span className={cn('grid transition-[opacity,scale,visibility] duration-fast ease-standard', value ? 'visible scale-100 opacity-100' : 'invisible scale-60 opacity-0')}>
          <FieldAccessory label={fillText(t.clearField, { label })} icon={X} onPress={clear} tabIndex={value ? 0 : -1} />
        </span>
      )}
      {isPassword && (
        <FieldAccessory
          label={revealed ? t.hidePassword : t.showPassword}
          icon={revealed ? EyeOff : Eye}
          pressed={revealed}
          controls={inputId}
          disabled={disabled}
          onPress={() => {
            const el = field.current;
            const a = el?.selectionStart ?? null;
            const b = el?.selectionEnd ?? null;
            setRevealed(!revealed);
            requestAnimationFrame(() => {
              el?.focus();
              if (a !== null && b !== null) el?.setSelectionRange(a, b);
            });
          }}
        />
      )}
      {onMicPress && (
        <span className="relative grid">
          {micActive && <MicRing />}
          <FieldAccessory label={micActive ? t.micStop : t.micInput} icon={Mic} pressed={!!micActive} active={micActive} disabled={inert} onPress={onMicPress} />
        </span>
      )}
    </div>
  );

  const frame = (
    <FieldFrame
      label={label}
      hideLabel={hideLabel || isSearch}
      htmlFor={inputId}
      labelId={labelId}
      helpId={helpId}
      help={
        capsOn ? (
          <>
            {t.capsLockOn}
            {help && <br />}
            {help}
          </>
        ) : (
          help
        )
      }
      reserveHelp={reserveHelp}
      status={status}
      result={result}
      aside={count}
      disabled={disabled}
      labelHelp={labelHelp}
      className={cn('group/tf', className)}
    >
      {isArea ? (
        // 다 자란 높이를 처음부터 잡아 두어, 줄이 늘어도 아래 요소가 밀리지 않는다
        <div style={{ height: `calc(var(--text-field-area-line-height) * ${maxRows} + var(--spacing) * 6)` }}>
          {boxEl}
        </div>
      ) : (
        boxEl
      )}
    </FieldFrame>
  );
  if (!mask || !name) return frame;
  return (
    <>
      {frame}
      <input type="hidden" name={name} value={value} />
    </>
  );
}

// ───── 코드 입력 — 한 칸 한 글자, 자동 이동, 지우면 앞 칸으로, 붙여넣기는 칸마다 나눠 넣기 ─────

function CodeField({ label, value: valueProp, defaultValue = '', onValueChange, onSettle, onComplete, length = 6, help, reserveHelp, status = 'default', disabled, readOnly, autoFocus, focusVisual, className }: TextFieldProps) {
  const t = useUiText();
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const cells = Array.from({ length }, (_, i) => (value[i] ?? ' ').trim());
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const m = useMotionTokens();
  const [box, animate] = useElementAnimate<HTMLDivElement>();
  const prevError = useRef(status === 'error');
  useEffect(() => {
    if (status === 'error' && !prevError.current && box.current && !m.reduced) {
      animate(box.current, { x: shakeKeyframes.inputError }, { duration: m.duration('slow'), ease: m.ease('standard') });
    }
    prevError.current = status === 'error';
  }, [status, animate, box, m]);

  // 빈 칸은 공백으로 자리를 지킨다 — 가운데 칸을 지워도 뒤 칸이 앞으로 당겨지지 않는다
  const commit = (next: string[]) => {
    const v = next.map((c) => c || ' ').join('').trimEnd();
    setValue(v);
    onSettle?.(v);
    if (next.every((c) => c)) {
      haptic('success');
      onComplete?.(next.join(''));
    }
  };
  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();
  const fill = (start: number, digits: string) => {
    const next = [...cells];
    let k = 0;
    for (; k < digits.length && start + k < length; k++) next[start + k] = digits[k]!;
    commit(next);
    focus(start + k);
  };

  return (
    <FieldFrame label={label} labelId={labelId} helpId={helpId} help={help} reserveHelp={reserveHelp} status={status} disabled={disabled} group className={className}>
      <div
        ref={box}
        className="grid gap-(--otp-gap)"
        style={{ gridTemplateColumns: `repeat(${length}, minmax(0, var(--otp-cell-width)))` }}
        // 칸 사이 틈을 눌러도 가장 가까운 칸으로 — 좁은 화면에서 칸이 44 보다 좁아져도 누르는 폭이 칸 간격만큼 된다 (입력칸은 ::before 로 넓힐 수 없다).
        // 누를 때는 기본 동작(포커스 빼앗기)만 막고, 초점은 click 에서 준다 — iOS 는 click 안에서 준 초점에만 키보드를 연다
        onPointerDown={(e) => {
          if (e.target === e.currentTarget && !disabled) e.preventDefault();
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget || disabled) return;
          focus(nearestIndex(e.clientX, refs.current.map((el) => el?.getBoundingClientRect())));
        }}
      >
        {cells.map((c, i) => (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={c}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            disabled={disabled}
            readOnly={readOnly}
            autoFocus={autoFocus && i === 0}
            aria-label={fillText(t.otpDigit, { n: i + 1 })}
            aria-describedby={i === 0 ? helpId : undefined}
            aria-invalid={status === 'error' || undefined}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              if (readOnly) return;
              // 찬 칸에 한 글자를 치면 칸 값이 "67" 이 된다 — 친 글자만 넣는다. 여러 글자(붙여넣기·자동 채우기)만 나눠 넣는다
              const ne = e.nativeEvent as InputEvent;
              const typed = ne.inputType === 'insertText' ? (ne.data ?? '').replace(/\D/g, '') : null;
              if (typed === '') return;
              const d = typed ?? e.target.value.replace(/\D/g, '');
              if (d.length > 1) return fill(i, d);
              const next = [...cells];
              next[i] = d;
              commit(next);
              if (d && i < length - 1) focus(i + 1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Backspace' && !c && i > 0 && !readOnly) {
                e.preventDefault();
                const next = [...cells];
                next[i - 1] = '';
                commit(next);
                focus(i - 1);
              } else if (e.key === 'ArrowLeft' && i > 0) {
                e.preventDefault();
                focus(i - 1);
              } else if (e.key === 'ArrowRight' && i < length - 1) {
                e.preventDefault();
                focus(i + 1);
              }
            }}
            onPaste={(e: ClipboardEvent<HTMLInputElement>) => {
              const d = e.clipboardData.getData('text').replace(/\D/g, '');
              e.preventDefault();
              if (readOnly) return;
              if (d) fill(i, d);
            }}
            className={cn(
              'h-(--text-field-height) w-full min-w-0 rounded-md text-center text-(length:--otp-font-size) font-semibold tabular-nums caret-accent-strong outline-none',
              'transition-[box-shadow,background-color] duration-fast ease-standard',
              disabled ? 'cursor-not-allowed bg-surface-2 text-text-subtle inset-ring inset-ring-border' : readOnly ? 'bg-surface-2 focus:ring-2 focus:ring-focus' : 'bg-surface',
              !disabled &&
                !readOnly &&
                (status === 'error'
                  ? cn('inset-ring inset-ring-danger ring-4 ring-danger/14 focus:outline-solid focus:outline-2 focus:outline-offset-2 focus:outline-focus', focusVisual && i === 0 && 'outline-solid outline-2 outline-offset-2 outline-focus')
                  : status === 'success'
                    ? cn('inset-ring inset-ring-success focus:ring-4 focus:ring-success/16', focusVisual && i === 0 && 'ring-4 ring-success/16')
                    : cn('inset-ring', c ? 'inset-ring-text-muted' : 'inset-ring-border-input', 'focus:inset-ring-accent-strong focus:ring-4 focus:ring-accent-soft', focusVisual && i === 0 && 'inset-ring-accent-strong ring-4 ring-accent-soft')),
            )}
          />
        ))}
      </div>
    </FieldFrame>
  );
}
