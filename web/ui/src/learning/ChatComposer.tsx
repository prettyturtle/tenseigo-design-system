'use client';
import { ArrowUp, AudioLines, Square } from 'lucide-react';
import type { AnimationPlaybackControls } from 'motion/react';
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { ScrollFog } from '../data-display/ScrollFog.tsx';
import { Icon } from '../icons/Icon.tsx';
import { Chip } from '../inputs/Chip.tsx';
import { isComposingKey, useAutosize, useControllable } from '../inputs/hooks.ts';
import { fieldBoxClass } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { useElementAnimate } from '../lib/useElementAnimate.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 공백만 있으면 보낼 수 없다 */
export const canSend = (text: string): boolean => text.trim().length > 0;

/** 보내는 키인가 — Enter 만. Shift+Enter 는 줄바꿈, 입력기 조합 중(변환 확정) Enter 는 아무것도 아니다 */
export function isSendKey(e: { key: string; shiftKey: boolean } & Parameters<typeof isComposingKey>[0]): boolean {
  return e.key === 'Enter' && !e.shiftKey && !isComposingKey(e);
}

/**
 * autoFocus 로 칸에 커서를 둘 때인가 — 켜져 있고, 포커스가 아무 데도 없거나 이 칸에 있을 때만 (브라우저 기본 autofocus 와 같은 규칙).
 * 칸이 꺼질 때 포커스는 브라우저에 따라 body 로 가거나 꺼진 칸에 남으므로, 다시 켜질 때도 같은 판정으로 돌아온다. 다른 칸 · 버튼의 포커스는 빼앗지 않는다
 */
export const shouldAutoFocus = (disabled: boolean | undefined, active: Element | null, body: Element | null, field: Element | null, reenabled = false, refocus = true): boolean =>
  !disabled && (!reenabled || refocus) && (active === null || active === body || active === field);

/** 보낸 뒤 칸에 커서를 다시 둘지 — 'auto' 는 마우스처럼 정밀한 포인터가 주 입력인 화면에서만 (화면 키보드가 대화를 가리지 않는 곳) */
export type RefocusOnSend = boolean | 'auto';

/** 'auto' 는 보내는 순간에 판별한다 — 렌더 중에 보면 서버 그림과 어긋난다. matchMedia 가 없는 곳은 기본(돌려줌) */
export const resolveRefocus = (v: RefocusOnSend): boolean => (v === 'auto' ? typeof matchMedia !== 'function' || matchMedia('(pointer: fine)').matches : v);

export type SendOrigin = 'field' | 'keyboard' | 'pointer' | 'other';

/**
 * 보낸 뒤 포커스 — field = 칸으로 · blur = 칸에서 빼 화면 키보드를 내림 · keep = 그대로.
 * from: field = 포커스가 칸에 있었다(Enter, 또는 손가락 · 마우스로 보내기 — 보내기 버튼은 포커스를 가져가지 않는다) · keyboard = 키보드로 주 버튼 · 칩을 눌렀다 · pointer = 손가락 · 마우스로 칩을 눌렀다 · other = 앱이 onSend 에서 포커스를 옮겼거나 포커스가 어디에도 없었다.
 * 돌려주지 않을 때도 키보드로 누른 것은 칸으로 — 누른 버튼은 보낸 뒤 꺼지거나 뜻이 바뀌어 포커스를 잃고, 그때 화면 키보드는 떠 있지 않다
 */
export function focusAfterSend(refocus: boolean, from: SendOrigin): 'field' | 'blur' | 'keep' {
  if (refocus || from === 'keyboard') return 'field';
  return from === 'field' ? 'blur' : 'keep';
}

/**
 * 어디서 보냈는지 — onSend 앞뒤의 포커스(before · after)로 정한다. 둘이 다르면 앱이 onSend 에서 옮긴 것이라 other(돌려주지 않을 때는 그대로 둔다).
 * pressed 는 누른 칩과 키보드로 눌렀는지 — 키보드 칩이라도 포커스가 그 칩(또는 그 안)에 남아 있을 때만 keyboard
 */
export function sendOrigin(before: Element | null, after: Element | null, field: Element | null, action: Element | null, pressed?: { el: Element; keyboard: boolean }): SendOrigin {
  if (after !== before || !after) return 'other';
  if (after === field) return 'field';
  if (after === action) return 'keyboard';
  if (pressed?.el.contains(after)) return pressed.keyboard ? 'keyboard' : 'pointer';
  return 'other';
}

export type ComposerAction = 'send' | 'voice' | 'stop';

/**
 * 주 버튼이 지금 할 일 — 답하는 중이면 정지(멈출 수 있을 때만, 아니면 꺼진 보내기), 비어 있고 음성 모드가 있으면 음성 모드, 그 밖은 보내기.
 * 답하는 중에는 보내지 않는다. disabled 면 어느 버튼이든 꺼진다
 */
export function composerAction(o: { text: string; disabled?: boolean; responding?: boolean; canStop: boolean; canVoice: boolean }): { action: ComposerAction; enabled: boolean } {
  if (o.responding) return o.canStop ? { action: 'stop', enabled: !o.disabled } : { action: 'send', enabled: false };
  if (!canSend(o.text) && o.canVoice) return { action: 'voice', enabled: !o.disabled };
  return { action: 'send', enabled: canSend(o.text) && !o.disabled };
}

/** 상자 모양에서 도구(앞 · 뒤 · 주 버튼과 그 사이)가 안쪽 폭의 2/3 를 넘어 칸이 1/3 보다 좁아지는가. 아직 못 쟀으면(0) 아니다 */
export const isCrowded = (inner: number, tools: number): boolean => inner > 0 && tools > (inner * 2) / 3;

/**
 * 상자 모양을 두 줄(위 칸 · 아래 도구 줄)로 둘 것인가. 도구가 넘치면 늘, 비어 있으면 한 줄, 그 밖은 한 줄 모양에서 글이 줄을 바꿀 때 두 줄.
 * 한 번 두 줄이 되면 글을 다 지울 때까지 지킨다 — 칸이 넓어져 다시 한 줄에 들어가며 한 줄 ↔ 두 줄을 오가지 않게
 */
export function nextStacked(stacked: boolean, m: { empty: boolean; wraps: boolean; crowded: boolean }): boolean {
  if (m.crowded) return true;
  if (m.empty) return false;
  return stacked || m.wraps;
}

const actionIcons = { voice: AudioLines, send: ArrowUp, stop: Square } as const;

/**
 * 도구 묶음의 제 폭 — 자식 폭 합 + 사이 간격. 두 줄에서 묶음이 남은 폭에 맞춰 줄어도(줄바꿈) 같은 값이라 한 줄 ↔ 두 줄이 오가지 않는다.
 * 줄어들 수 있는 도구(글자 버튼 등)가 와도 내용 폭(scrollWidth)을 함께 본다
 */
function toolsWidth(group: HTMLElement): number {
  const gap = parseFloat(getComputedStyle(group).columnGap) || 0;
  let w = 0;
  for (const c of group.children) w += Math.max((c as HTMLElement).offsetWidth, c.scrollWidth);
  return w + gap * Math.max(0, group.children.length - 1);
}

export interface ChatComposerProps {
  /** 입력 중인 글 (제어). 주지 않으면 부품이 스스로 가진다 */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 보내기 — 앞뒤 공백을 뺀 글. 보낸 뒤 칸은 비워진다 */
  onSend: (text: string) => void;
  placeholder?: string;
  /** 입력칸의 읽어 주는 이름 (기본 「보낼 말」) */
  label?: string;
  /** 보내기 버튼 이름 (기본 「보내기」) */
  sendLabel?: string;
  /** 입력칸 앞 자리 — 보통 마이크 버튼. box 에서는 뒤 도구 맨 앞(주 버튼 쪽)에 놓인다 */
  mic?: ReactNode;
  /** default = 칸만 테두리 상자이고 마이크 · 보내기는 밖 · box = 테두리 상자 하나가 앞 도구 · 칸 · 뒤 도구 · 주 버튼을 모두 품는다 */
  variant?: 'default' | 'box';
  /** box 의 칸 앞 도구 자리 (예: 첨부 IconButton) */
  leading?: ReactNode;
  /** box 의 칸 뒤 도구 자리 — 여러 개. 주 버튼 앞에 놓인다 */
  trailing?: ReactNode;
  /** 주면 칸이 비어 있을 때 주 버튼이 「음성 모드 시작」이 된다 (안 주면 꺼진 보내기) */
  onVoiceMode?: () => void;
  /** 음성 모드 버튼 이름 (기본 「음성 모드 시작」) */
  voiceModeLabel?: string;
  /** 상대가 답하는 중 — 보내지 않고, onStop 이 있으면 주 버튼이 「답변 정지」가 된다. 칸은 켜 둔다(다음 말을 미리 쓸 수 있게) */
  responding?: boolean;
  /** 답하는 중에 주 버튼을 누를 때 */
  onStop?: () => void;
  /** 정지 버튼 이름 (기본 「답변 정지」) */
  stopLabel?: string;
  /** 입력칸 위 답변 예시 칩 */
  suggestions?: string[];
  /** fill = 누르면 칸에 채운다 (고쳐서 보냄) · send = 누르면 바로 보낸다 */
  pickMode?: 'fill' | 'send';
  /** 칩을 눌렀을 때 (채우기 · 보내기 전에) */
  onPick?: (suggestion: string) => void;
  /** 칩 묶음의 읽어 주는 이름 (기본 「답변 예시」) */
  suggestionsLabel?: string;
  /**
   * 칩이 한 줄에 다 들어가지 않으면 옆으로 밀지 않고 줄을 바꿔 감는다 (기본 false — 한 줄로 옆으로 밀고, 넘치면 더 있는 쪽 끝을 흐린다).
   * 칩을 한눈에 다 보여야 하는 좁은 화면에서. 줄 수만큼 입력 줄이 높아진다(바뀔 때 움직임 없음). 줄보다 긴 칩이 있으면 감은 묶음 전체가 옆으로 밀린다
   */
  wrapSuggestions?: boolean;
  /** 입력 언어 — ja 면 입력기 · 맞춤법 검사가 일본어에 맞춰진다 */
  lang?: 'ja' | 'ko';
  /** 다 자란 줄 수. 그 뒤로는 칸 안에서 굴린다 */
  maxRows?: number;
  /** 화면 아래에 붙는다 (안전 영역만큼 띄움). 대화 목록의 composer 자리에 넣을 때도 그대로 둔다 */
  sticky?: boolean;
  disabled?: boolean;
  /**
   * 처음 뜰 때 칸에 커서를 둔다. disabled 가 풀릴 때도 포커스가 아무 데도 없으면(꺼지며 잃은 것) 다시 둔다 — 이때는 refocusOnSend 가 칸을 돌려줄 때만(false · 손가락 화면의 'auto' 면 두지 않는다). 화면은 스크롤하지 않는다.
   * 이미 다른 칸 · 버튼에 포커스가 있으면 처음에도 가져오지 않는다.
   * 휴대폰처럼 키보드가 화면을 가리는 곳에서는 앱이 끈다 — 포인터 판별은 앱이 화면이 뜬 뒤에 한다
   */
  autoFocus?: boolean;
  /**
   * 보낸 뒤 칸에 커서를 다시 둔다 (기본 true). false 면 칸에서 빼 휴대폰 키보드를 내린다. 'auto' 면 마우스 화면((pointer: fine))에서만 다시 둔다 — 보내는 순간에 판별한다.
   * 키보드로 주 버튼 · 칩을 눌러 보냈으면 어느 값이든 칸으로 간다 (누른 버튼이 꺼지며 포커스를 잃지 않게). 단 앱이 onSend 에서 포커스를 다른 곳으로 옮겼으면 그대로 둔다(기본 true 는 전처럼 칸으로).
   * 답하는 동안 꺼졌던 칸이 풀릴 때의 autoFocus 도 이 값을 따른다
   */
  refocusOnSend?: RefocusOnSend;
  /** 여러 줄 입력칸(textarea) — 앱이 직접 포커스를 줄 때. 화면이 튀지 않게 focus({ preventScroll: true }) 로 */
  ref?: Ref<HTMLTextAreaElement>;
  className?: string;
}

/**
 * AI 회화 연습의 입력 줄 — 위에 답변 예시 칩, 아래에 [마이크] [여러 줄 칸] [보내기]. 칸은 TextField 와 같은 상자이고 한 줄에서 maxRows 까지 자란다.
 * Enter 는 보내기, Shift+Enter 는 줄바꿈이고, 입력기 조합 중 Enter(변환 확정)는 보내지 않는다. 비어 있으면 보내기가 꺼진다.
 * variant="box" 는 테두리 상자 하나가 [앞 도구] [칸] [마이크 · 뒤 도구] [주 버튼] 을 품고, 글이 줄을 바꾸거나 도구가 넘치면 위 칸 / 아래 도구 줄로 나뉜다.
 */
export function ChatComposer({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onSend,
  placeholder,
  label,
  sendLabel,
  mic,
  variant = 'default',
  leading,
  trailing,
  onVoiceMode,
  voiceModeLabel,
  responding,
  onStop,
  stopLabel,
  suggestions,
  pickMode = 'fill',
  onPick,
  suggestionsLabel,
  wrapSuggestions = false,
  lang = 'ja',
  maxRows = 5,
  sticky = true,
  disabled,
  autoFocus,
  refocusOnSend = true,
  ref,
  className,
}: ChatComposerProps) {
  const t = useUiText();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const field = useRef<HTMLTextAreaElement>(null);
  const actionRef = useRef<HTMLButtonElement>(null);
  const box = variant === 'box';
  const st = composerAction({ text: value, disabled, responding, canStop: !!onStop, canVoice: !!onVoiceMode });
  // 바뀔 수 있는 주 버튼만 아이콘을 겹쳐 그린다 — 보내기뿐이면 전과 같은 그림
  const morph = !!(onVoiceMode || onStop);
  // 첫 그림은 서버와 같은 한 줄 모양. 줄 수 · 넘침은 화면이 뜬 뒤에 잰다
  const [stacked, setStacked] = useState(false);
  // box 상자 폭이 바뀐 횟수 — 한 줄 모양에서 폭이 줄어 글이 줄을 바꾸면 칸 높이를 다시 재야 한다
  const [widthTick, setWidthTick] = useState(0);

  // 내용에 맞춰 한 줄 ~ maxRows 줄로 자란다 (TextField 여러 줄과 같은 계산). 위로 자라도록 줄은 아래에 맞춘다.
  // box 는 한 줄 ↔ 두 줄 · 상자 폭이 바뀔 때도 칸 폭이 바뀌므로 다시 잰다 (value 는 다시 잴 때를 알리는 값으로만 쓰인다)
  useAutosize(field, box ? `${stacked} ${widthTick} ${value}` : value, 1, maxRows);

  // ── box: 한 줄 ↔ 두 줄 판정과 높이 스프링 ──
  const m = useMotionTokens();
  const [formRef, run] = useElementAnimate<HTMLFormElement>();
  const leadRef = useRef<HTMLDivElement>(null);
  const tailRef = useRef<HTMLDivElement>(null);
  const shown = useRef({ stacked: false, height: 0 });
  const anim = useRef<{ c: AnimationPlaybackControls; to: number } | null>(null);

  const measure = useCallback(() => {
    const form = formRef.current;
    const ta = field.current;
    const tail = tailRef.current;
    if (!form || !ta || !tail) return null;
    const fs = getComputedStyle(form);
    const gap = parseFloat(fs.columnGap) || 0;
    const inner = form.clientWidth - parseFloat(fs.paddingLeft) - parseFloat(fs.paddingRight);
    const tools = (leadRef.current ? toolsWidth(leadRef.current) + gap : 0) + toolsWidth(tail) + gap;
    const ts = getComputedStyle(ta);
    const oneLine = parseFloat(ts.lineHeight) + parseFloat(ts.paddingTop) + parseFloat(ts.paddingBottom);
    return { empty: ta.value === '', wraps: ta.offsetHeight > oneLine + 1, crowded: isCrowded(inner, tools) };
  }, [formRef]);

  useLayoutEffect(() => {
    const form = formRef.current;
    const got = box && measure();
    if (!form || !got) return;
    const next = nextStacked(stacked, got);
    // 모양이 바뀌면 다음 그림에서 높이를 잇는다 — 이 그림(한 줄 모양에 두 줄 칸)은 화면에 나가지 않으므로 높이를 적지 않는다
    if (next !== stacked) return setStacked(next);
    const running = anim.current;
    // 움직이는 중이면 지금 보이는 높이에서, 아니면 직전에 그린 높이에서 출발한다 (도중에 방향이 바뀌어도 튀지 않게)
    const start = running ? form.getBoundingClientRect().height : shown.current.height;
    const kept = form.style.height;
    form.style.height = '';
    const to = form.offsetHeight;
    form.style.height = kept;
    // 모양이 바뀌었거나, 움직이는 중에 칸이 또 자라 도착 높이가 달라졌으면 새로 움직인다
    if (shown.current.stacked !== stacked || (running && running.to !== to)) {
      running?.c.stop();
      anim.current = null;
      if (!m.reduced && start > 0 && Math.abs(start - to) > 0.5) {
        // 두 줄의 아래 도구 줄이 자라는 상자 밖으로 비어져 나오지 않게 움직이는 동안만 자른다.
        // 시작 높이는 그리기 전에 바로 건다 — Motion 은 첫 값을 다음 프레임에 걸어, 그 사이 한 프레임이 새 높이로 번쩍인다
        form.style.overflow = 'hidden';
        form.style.height = `${start}px`;
        const c = run(form, { height: [`${start}px`, `${to}px`] }, m.spring('gentle'));
        anim.current = { c, to };
        void c.then(() => {
          if (anim.current?.c !== c) return;
          anim.current = null;
          form.style.height = '';
          form.style.overflow = '';
        });
      } else {
        form.style.height = '';
        form.style.overflow = '';
      }
    }
    shown.current = { stacked, height: to };
  });

  // 상자 폭이 바뀌면 다시 잰다. 높이만 바뀔 때(칸이 자람 · 높이 스프링)는 건너뛴다
  useEffect(() => {
    const form = formRef.current;
    if (!box || !form) return;
    let width = -1;
    const ro = new ResizeObserver(() => {
      if (form.clientWidth === width) return;
      width = form.clientWidth;
      setWidthTick((n) => n + 1);
      const got = measure();
      if (got) setStacked((s) => nextStacked(s, got));
    });
    // 도구가 늘고 주는 것은 다시 그릴 때 위 layout effect 가 잰다
    ro.observe(form);
    return () => ro.disconnect();
  }, [box, measure, formRef]);

  // 주 버튼이 꺼질 때(정지 → 빈 칸의 보내기) 그 버튼에 있던 포커스가 갈 곳을 잃지 않게 칸으로 (보낸 뒤와 같은 규칙). 바뀌는 주 버튼에서만 — 기본 보내기는 전과 같다
  useLayoutEffect(() => {
    if (morph && !st.enabled && !disabled && document.activeElement === actionRef.current) field.current?.focus({ preventScroll: true });
  }, [morph, st.enabled, disabled]);

  // 답하는 중이 시작되거나 끝나 주 버튼이 저절로 바뀌면 새 이름을 읽어 준다. 글을 쳐서 바뀌는 음성 모드 ↔ 보내기는 읽지 않는다(치는 동안 끼어들지 않게).
  // 처음 그림에는 비어 있다 (서버 그림과 같게)
  const actionLabel = st.action === 'voice' ? (voiceModeLabel ?? t.composerVoiceMode) : st.action === 'stop' ? (stopLabel ?? t.composerStop) : (sendLabel ?? t.composerSend);
  const [said, setSaid] = useState('');
  // 알림 칸은 onStop 을 한 번 받으면 계속 둔다 — 답하는 동안만 onStop 을 넘기는 앱에서 칸이 생기자마자 읽을 글이 들어와 놓치지 않게 (ChatThread withOlder 와 같은 방식)
  const [hasStatus, setHasStatus] = useState(!!onStop);
  if (onStop && !hasStatus) setHasStatus(true);
  const lastAction = useRef(st.action);
  useEffect(() => {
    const was = lastAction.current;
    lastAction.current = st.action;
    if (was !== st.action && (was === 'stop' || st.action === 'stop')) setSaid(actionLabel);
  }, [st.action, actionLabel]);

  // 서버 그림에는 autofocus 가 없고, 화면이 뜬 뒤에 포커스를 준다 (네이티브 autoFocus 는 칸까지 스크롤한다).
  // 답하는 동안 꺼졌다 풀릴 때는 보낸 뒤와 같은 규칙 — refocusOnSend 가 칸을 돌려주지 않으면 화면 키보드를 다시 띄우지 않는다
  const wasDisabled = useRef(disabled);
  useEffect(() => {
    const reenabled = !!wasDisabled.current && !disabled;
    wasDisabled.current = disabled;
    if (autoFocus && shouldAutoFocus(disabled, document.activeElement, document.body, field.current, reenabled, !reenabled || resolveRefocus(refocusOnSend))) field.current?.focus({ preventScroll: true });
    // refocusOnSend 는 풀리는 순간에만 읽는다
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus, disabled]);

  // 앱의 ref 가 정리 함수를 돌려주면(React 19) 그것을 그대로 이어 준다 — 그때 React 는 null 로 다시 부르지 않는다
  const setField = useCallback(
    (el: HTMLTextAreaElement | null) => {
      field.current = el;
      if (typeof ref !== 'function') {
        if (ref) ref.current = el;
        return;
      }
      const cleanup = ref(el);
      if (typeof cleanup !== 'function') return;
      return () => {
        field.current = null;
        cleanup();
      };
    },
    [ref],
  );

  const send = (text: string, pressed?: { el: Element; keyboard: boolean }) => {
    if (!canSend(text) || disabled || responding) return;
    const before = document.activeElement;
    onSend(text.trim());
    if (text === value) setValue('');
    // 기본은 보내기 버튼이 꺼지며 포커스를 잃지 않게, 그리고 이어서 칠 수 있게 칸으로 돌린다.
    // 돌려주지 않을 때 앱이 onSend 에서 다른 곳으로 옮긴 포커스는 그대로 둔다 (키보드로 누른 칩 · 버튼이어도)
    const el = field.current;
    const to = focusAfterSend(resolveRefocus(refocusOnSend), sendOrigin(before, document.activeElement, el, actionRef.current, pressed));
    if (to === 'field') el?.focus();
    else if (to === 'blur') el?.blur();
  };

  const pick = (s: string, pressed: { el: Element; keyboard: boolean }) => {
    onPick?.(s);
    if (pickMode === 'send') return send(s, pressed);
    setValue(s);
    const el = field.current;
    el?.focus();
    requestAnimationFrame(() => el?.setSelectionRange(s.length, s.length));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    send(value);
  };

  // 상자 여백을 눌러도 글자 칸으로 (TextField 와 같다)
  const focusFromGap = (e: PointerEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;
    e.preventDefault();
    field.current?.focus();
  };

  const textarea = (
    <textarea
      ref={setField}
      rows={1}
      value={value}
      placeholder={placeholder}
      disabled={disabled}
      aria-label={label ?? t.composerLabel}
      enterKeyHint="send"
      lang={lang}
      spellCheck={lang === 'ja' ? false : undefined}
      autoComplete="off"
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (!isSendKey(e)) return;
        e.preventDefault();
        send(e.currentTarget.value);
      }}
      className={cn(
        box
          ? // 안내 글은 한 줄로 자른다 — 빈 칸은 늘 한 줄 모양이라, 안내 글이 줄을 바꾸면 한 줄 모양 안에서 칸만 높아진다
            cn('min-w-0 flex-1 resize-none bg-transparent px-3 py-2 text-body leading-(--text-field-area-line-height) outline-none placeholder:truncate placeholder:text-text-subtle disabled:cursor-not-allowed', stacked && 'order-first basis-full')
          : 'min-w-0 flex-1 resize-none self-stretch bg-transparent py-3 text-body leading-(--text-field-area-line-height) outline-none placeholder:text-text-subtle disabled:cursor-not-allowed',
        lang === 'ja' && 'jp',
      )}
    />
  );

  const glyph = box ? 'md' : 'lg';
  const actionButton = (
    <IconButton
      ref={actionRef}
      type={st.action === 'send' ? 'submit' : 'button'}
      variant="filled"
      size={box ? 'md' : 'lg'}
      icon={morph ? undefined : ArrowUp}
      label={actionLabel}
      disabled={!st.enabled}
      data-composer-action={box || morph ? st.action : undefined}
      onClick={st.action === 'voice' ? () => onVoiceMode?.() : st.action === 'stop' ? () => onStop?.() : undefined}
      // 눌러도 칸의 포커스를 빼앗지 않는다 (휴대폰 키보드가 내려가지 않게)
      onMouseDown={(e) => e.preventDefault()}
    >
      {morph
        ? // 같은 버튼 안에서 세 아이콘을 겹쳐 두고 바꾼다 — 버튼 요소가 그대로라 상태가 바뀌어도 포커스가 남는다. 동작 줄이기에서는 확대가 빠지고 투명도만
          (Object.keys(actionIcons) as ComposerAction[]).map((k) => (
            <Icon
              key={k}
              icon={actionIcons[k]}
              size={k === 'stop' ? (box ? 'sm' : 'md') : glyph}
              fill={k === 'stop' ? 'currentColor' : 'none'}
              data-composer-icon={k}
              className={cn('col-start-1 row-start-1 transition-[opacity,scale] duration-fast ease-standard', k === st.action ? 'scale-100 opacity-100' : 'scale-50 opacity-0 reduced:scale-100')}
            />
          ))
        : undefined}
    </IconButton>
  );

  return (
    <div className={cn('bg-bg px-3 pt-3 pb-[max(var(--space-3),env(safe-area-inset-bottom))]', sticky && 'sticky bottom-0', className)}>
      {suggestions && suggestions.length > 0 && (
        // 흐림이 칩 안쪽 여백에만 걸리면 잘린 칩처럼 보여 글자까지 닿게 넓게 흐린다 (#33). 감을 때도 같은 상자 — 줄보다 긴 칩이 있으면 감은 묶음 전체가 옆으로 밀린다
        <ScrollFog hideScrollbar fade="lg" className="mb-3">
          <div role="group" aria-label={suggestionsLabel ?? t.composerSuggestions} className={wrapSuggestions ? 'flex flex-wrap gap-2' : 'flex w-max gap-2'}>
            {suggestions.map((s) => (
              <Chip key={s} variant="choice" lang={lang} toggle={pickMode === 'fill'} selected={pickMode === 'fill' && value === s} disabled={disabled || (pickMode === 'send' && responding)} onClick={(e) => pick(s, { el: e.currentTarget, keyboard: e.detail === 0 })}>
                {s}
              </Chip>
            ))}
          </div>
        </ScrollFog>
      )}
      {box ? (
        <form
          ref={formRef}
          data-layout={stacked ? 'stacked' : 'row'}
          // 한 줄일 때 양 끝이 둥근 모양 — 한 줄 높이(textField.height)의 반이 radius.xl 이라 두 줄이 되어도 모서리 곡선은 그대로다
          className={cn(fieldBoxClass({ autoHeight: true, disabled, inner: 'gap-1 p-1' }), stacked ? 'flex-wrap rounded-xl!' : 'rounded-full!', !disabled && 'cursor-text')}
          onPointerDown={focusFromGap}
          onSubmit={submit}
        >
          {leading && (
            // 두 줄에서 뒤 도구가 줄을 바꾸면 앞 도구는 주 버튼과 같은 맨 아래 줄에 둔다
            <div ref={leadRef} className={cn('flex shrink-0 items-center gap-1', stacked && 'self-end')}>
              {leading}
            </div>
          )}
          {textarea}
          {/* 두 줄에서는 앞 도구 옆 남은 폭을 채우고 그 안에서 줄을 바꾼다 — 아래 줄이 앞 도구와 갈라져 세 번째 줄로 가거나 상자 밖으로 넘치지 않게 */}
          <div ref={tailRef} className={cn('flex items-center gap-1', stacked ? 'min-w-0 flex-1 flex-wrap justify-end' : 'shrink-0')}>
            {mic}
            {trailing}
            {actionButton}
          </div>
        </form>
      ) : (
        <form className="flex items-end gap-2" onSubmit={submit}>
          {mic && <div className="flex shrink-0 items-center">{mic}</div>}
          <div className={cn(fieldBoxClass({ autoHeight: true, disabled, width: 'min-w-0 flex-1' }), !disabled && 'cursor-text')} onPointerDown={focusFromGap}>
            {textarea}
          </div>
          {actionButton}
        </form>
      )}
      {hasStatus && (
        <p role="status" aria-live="polite" className="sr-only">
          {said}
        </p>
      )}
    </div>
  );
}
