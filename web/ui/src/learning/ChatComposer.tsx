'use client';
import { ArrowUp } from 'lucide-react';
import { useCallback, useEffect, useRef, type FormEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { ScrollFog } from '../data-display/ScrollFog.tsx';
import { Chip } from '../inputs/Chip.tsx';
import { isComposingKey, useAutosize, useControllable } from '../inputs/hooks.ts';
import { fieldBoxClass } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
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
export const shouldAutoFocus = (disabled: boolean | undefined, active: Element | null, body: Element | null, field: Element | null): boolean =>
  !disabled && (active === null || active === body || active === field);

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
  /** 입력칸 앞 자리 — 보통 마이크 버튼 */
  mic?: ReactNode;
  /** 입력칸 위 답변 예시 칩 */
  suggestions?: string[];
  /** fill = 누르면 칸에 채운다 (고쳐서 보냄) · send = 누르면 바로 보낸다 */
  pickMode?: 'fill' | 'send';
  /** 칩을 눌렀을 때 (채우기 · 보내기 전에) */
  onPick?: (suggestion: string) => void;
  /** 칩 묶음의 읽어 주는 이름 (기본 「답변 예시」) */
  suggestionsLabel?: string;
  /** 입력 언어 — ja 면 입력기 · 맞춤법 검사가 일본어에 맞춰진다 */
  lang?: 'ja' | 'ko';
  /** 다 자란 줄 수. 그 뒤로는 칸 안에서 굴린다 */
  maxRows?: number;
  /** 화면 아래에 붙는다 (안전 영역만큼 띄움). 대화 목록의 composer 자리에 넣을 때도 그대로 둔다 */
  sticky?: boolean;
  disabled?: boolean;
  /**
   * 처음 뜰 때 칸에 커서를 둔다. disabled 가 풀릴 때도 포커스가 아무 데도 없으면(꺼지며 잃은 것) 다시 둔다. 화면은 스크롤하지 않는다.
   * 이미 다른 칸 · 버튼에 포커스가 있으면 처음에도 가져오지 않는다.
   * 휴대폰처럼 키보드가 화면을 가리는 곳에서는 앱이 끈다 — 포인터 판별은 앱이 화면이 뜬 뒤에 한다
   */
  autoFocus?: boolean;
  /** 여러 줄 입력칸(textarea) — 앱이 직접 포커스를 줄 때. 화면이 튀지 않게 focus({ preventScroll: true }) 로 */
  ref?: Ref<HTMLTextAreaElement>;
  className?: string;
}

/**
 * AI 회화 연습의 입력 줄 — 위에 답변 예시 칩, 아래에 [마이크] [여러 줄 칸] [보내기]. 칸은 TextField 와 같은 상자이고 한 줄에서 maxRows 까지 자란다.
 * Enter 는 보내기, Shift+Enter 는 줄바꿈이고, 입력기 조합 중 Enter(변환 확정)는 보내지 않는다. 비어 있으면 보내기가 꺼진다.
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
  suggestions,
  pickMode = 'fill',
  onPick,
  suggestionsLabel,
  lang = 'ja',
  maxRows = 5,
  sticky = true,
  disabled,
  autoFocus,
  ref,
  className,
}: ChatComposerProps) {
  const t = useUiText();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const field = useRef<HTMLTextAreaElement>(null);
  const ready = canSend(value) && !disabled;

  // 내용에 맞춰 한 줄 ~ maxRows 줄로 자란다 (TextField 여러 줄과 같은 계산). 위로 자라도록 줄은 아래에 맞춘다
  useAutosize(field, value, 1, maxRows);

  // 서버 그림에는 autofocus 가 없고, 화면이 뜬 뒤에 포커스를 준다 (네이티브 autoFocus 는 칸까지 스크롤한다)
  useEffect(() => {
    if (autoFocus && shouldAutoFocus(disabled, document.activeElement, document.body, field.current)) field.current?.focus({ preventScroll: true });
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

  const send = (text: string) => {
    if (!canSend(text) || disabled) return;
    onSend(text.trim());
    if (text === value) setValue('');
    // 보내기 버튼이 꺼지며 포커스를 잃지 않게, 그리고 이어서 칠 수 있게 칸으로 돌린다
    field.current?.focus();
  };

  const pick = (s: string) => {
    onPick?.(s);
    if (pickMode === 'send') return send(s);
    setValue(s);
    const el = field.current;
    el?.focus();
    requestAnimationFrame(() => el?.setSelectionRange(s.length, s.length));
  };

  return (
    <div className={cn('bg-bg px-3 pt-3 pb-[max(var(--space-3),env(safe-area-inset-bottom))]', sticky && 'sticky bottom-0', className)}>
      {suggestions && suggestions.length > 0 && (
        <ScrollFog hideScrollbar className="mb-3">
          <div role="group" aria-label={suggestionsLabel ?? t.composerSuggestions} className="flex w-max gap-2">
            {suggestions.map((s) => (
              <Chip key={s} variant="choice" lang={lang} toggle={pickMode === 'fill'} selected={pickMode === 'fill' && value === s} disabled={disabled} onClick={() => pick(s)}>
                {s}
              </Chip>
            ))}
          </div>
        </ScrollFog>
      )}
      <form
        className="flex items-end gap-2"
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          send(value);
        }}
      >
        {mic && <div className="flex shrink-0 items-center">{mic}</div>}
        <div
          className={cn(fieldBoxClass({ autoHeight: true, disabled, width: 'min-w-0 flex-1' }), !disabled && 'cursor-text')}
          onPointerDown={(e) => {
            // 상자 여백을 눌러도 글자 칸으로 (TextField 와 같다)
            if (e.target !== e.currentTarget) return;
            e.preventDefault();
            field.current?.focus();
          }}
        >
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
              'min-w-0 flex-1 resize-none self-stretch bg-transparent py-3 text-body leading-(--text-field-area-line-height) outline-none placeholder:text-text-subtle disabled:cursor-not-allowed',
              lang === 'ja' && 'jp',
            )}
          />
        </div>
        <IconButton
          type="submit"
          variant="filled"
          size="lg"
          icon={ArrowUp}
          label={sendLabel ?? t.composerSend}
          disabled={!ready}
          // 눌러도 칸의 포커스를 빼앗지 않는다 (휴대폰 키보드가 내려가지 않게)
          onMouseDown={(e) => e.preventDefault()}
        />
      </form>
    </div>
  );
}
