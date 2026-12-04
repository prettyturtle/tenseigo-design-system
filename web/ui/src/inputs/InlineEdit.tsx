'use client';
import { Pencil } from 'lucide-react';
import { useEffect, useId, useLayoutEffect, useReducer, useRef, type ReactNode } from 'react';
import { Spinner } from '../feedback/Spinner.tsx';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { isComposingKey, useControllable } from './hooks.ts';
import { FieldFrame, fieldBoxClass, type FieldStatus } from './TextField.tsx';

export interface InlineEditState {
  /** read = 글자로 보임 · edit = 입력칸 · pending = 저장을 기다리는 중 */
  mode: 'read' | 'edit' | 'pending';
  draft: string;
  /** 마지막 저장이 실패했는가 — 다시 편집을 시작하면 지운다 */
  failed: boolean;
}

export type InlineEditAction =
  | { type: 'start'; value: string }
  | { type: 'type'; draft: string }
  | { type: 'cancel' }
  | { type: 'save' }
  | { type: 'resolve' }
  /** keepEditing — 앱이 편집을 쥐고 있으면(editing 제어) 실패해도 초안을 둔 채 편집으로 돌아간다 */
  | { type: 'reject'; keepEditing?: boolean };

/** 편집이 시작되거나 끝난 까닭 — start: 읽기 글자를 누름 · save: Enter · cancel: Esc · blur: 칸 밖으로 나감(바뀌었으면 저장) */
export type InlineEditReason = 'start' | 'save' | 'cancel' | 'blur';

/** 읽기 → 편집 → (저장 중) → 읽기. 저장 중에는 글자 · 취소 · 다시 시작을 받지 않는다 */
export function inlineEditReducer(s: InlineEditState, a: InlineEditAction): InlineEditState {
  switch (a.type) {
    case 'start':
      return s.mode === 'read' ? { mode: 'edit', draft: a.value, failed: false } : s;
    case 'type':
      return s.mode === 'edit' ? { ...s, draft: a.draft } : s;
    case 'cancel':
      return s.mode === 'edit' ? { ...s, mode: 'read', failed: false } : s;
    case 'save':
      return s.mode === 'edit' ? { ...s, mode: 'pending', failed: false } : s;
    case 'resolve':
      return s.mode === 'pending' ? { ...s, mode: 'read', failed: false } : s;
    case 'reject':
      return s.mode === 'pending' ? { ...s, mode: a.keepEditing ? 'edit' : 'read', failed: true } : s;
  }
}

export interface InlineEditProps {
  /** 읽어 주는 이름 — 읽기 버튼은 "<라벨> 수정" 으로 읽힌다 */
  label: string;
  /** 라벨을 눈에도 보일지 (기본은 숨김 — 제목처럼 글자 자체가 내용일 때) */
  showLabel?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 바뀐 값을 저장한다. Promise 를 돌려주면 끝날 때까지 "저장 중", 실패하면 원래 값으로 돌아가고 errorText 를 보인다 (editing 제어 중이면 편집을 연 채 errorText) */
  onSave?: (value: string) => void | Promise<unknown>;
  /** 값이 비었을 때 읽기 모드에 보일 글자 */
  placeholder?: string;
  /** 저장이 실패했을 때 도움말 줄의 글자 */
  errorText?: string;
  help?: ReactNode;
  /** 도움말 줄 자리를 늘 잡아 둘지 (기본 false — 실패 문구가 생기면 아래가 밀린다) */
  reserveHelp?: boolean;
  status?: FieldStatus;
  disabled?: boolean;
  maxLength?: number;
  /** 갤러리용 — 편집 모드의 포커스 모양을 고정으로 보여 준다 */
  focusVisual?: boolean;
  /** 갤러리용 — 편집 모드로 시작한다 (포커스는 주지 않는다) */
  defaultEditing?: boolean;
  /**
   * 편집 중인가 (제어) — 주면 앱이 편집을 열고 닫는다. true 가 되면 입력칸에 포커스를 주고 글자 전체를 고른다.
   * false 가 되면 저장하지 않고 닫는다(저장 중이면 저장이 끝날 때까지 저장 중 칸 유지). 제어 중에는 저장이 실패해도 편집을 닫지 않는다
   */
  editing?: boolean;
  /**
   * 편집이 시작되거나 끝났을 때. reason 은 끝난 방법이지 성공 여부가 아니다. 끝남은 저장이 끝난 뒤에 오고, 같은 값 저장 · Esc 취소에도 온다.
   * 제어 중 저장이 실패하면 알리지 않고 편집을 연 채 두며, 비제어는 읽기로 돌아가며 같은 reason 으로 알린다. 앱이 editing 을 false 로 바꿔 닫은 것은 알리지 않는다
   */
  onEditingChange?: (editing: boolean, reason: InlineEditReason) => void;
  className?: string;
}

// 읽기 · 편집 모드가 같은 상자 크기를 쓰도록 fieldBoxClass 의 자리 잡기만 옮겨 둔다 (테두리 · 바탕 없음)
const readBox = 'relative flex w-full min-w-0 items-center gap-2 px-(--text-field-padding-x) min-h-(--text-field-height) rounded-md admin:rounded-sm';

/**
 * 제자리 편집 — 평소에는 글자로 보이고, 누르거나 Enter 를 치면 같은 자리 같은 크기의 입력칸이 된다.
 * Enter · 칸 밖으로 나가면 저장, Esc 는 취소. 입력기(IME) 변환 중 Enter 는 저장이 아니다. 한 줄 글자만 다룬다.
 */
export function InlineEdit({
  label,
  showLabel,
  value: valueProp,
  defaultValue = '',
  onValueChange,
  onSave,
  placeholder: placeholderProp,
  errorText: errorTextProp,
  help,
  reserveHelp = false,
  status = 'default',
  disabled,
  maxLength,
  focusVisual,
  defaultEditing,
  editing: editingProp,
  onEditingChange,
  className,
}: InlineEditProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const placeholder = placeholderProp ?? ui.inlineEditEmpty;
  const auto = useId();
  const labelId = `${auto}-label`;
  const helpId = `${auto}-help`;
  const inputId = `${auto}-input`;
  const valueId = `${auto}-value`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const controlled = editingProp !== undefined;
  const editingFirst = controlled ? editingProp && !disabled : !!defaultEditing;
  const [s, dispatch] = useReducer(inlineEditReducer, { mode: editingFirst ? 'edit' : 'read', draft: editingFirst ? value : '', failed: false });
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // 사용자나 앱(editing)이 편집을 열었을 때만 입력칸에 포커스를 준다 (갤러리의 defaultEditing 은 포커스를 빼앗지 않는다)
  const focusOnEdit = useRef(controlled && editingFirst);
  const notify = useRef(onEditingChange);
  notify.current = onEditingChange;
  // 저장이 끝난 때의 editing — 저장 중에 앱이 닫았으면 알리지 않고, 실패해도 편집으로 돌아가지 않는다
  const latestEditing = useRef(editingProp);
  latestEditing.current = editingProp;
  // Enter · Esc 로 끝냈으면 읽기 버튼으로 포커스를 돌려준다. 칸 밖을 눌러 끝냈으면 그대로 둔다
  const refocus = useRef(false);
  // 상태는 다음 그림에서야 바뀌므로, Esc 뒤 입력칸이 사라지며 오는 blur 가 저장을 부르지 않도록 편집 중인지를 바로 적어 둔다
  const editingNow = useRef(editingFirst);
  const alive = useRef(true);
  // StrictMode 는 effect 를 한 번 떼었다 다시 붙이므로, 붙을 때마다 살아 있음으로 되돌린다
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    if (s.mode === 'edit' && focusOnEdit.current) {
      focusOnEdit.current = false;
      input.current?.focus();
      input.current?.select();
    } else if (s.mode === 'read' && refocus.current) {
      refocus.current = false;
      button.current?.focus();
    }
  }, [s.mode]);

  // 제어 editing 을 따라간다 — 앱이 열면 포커스와 함께 시작, 앱이 닫으면 저장하지 않고 닫는다 (알림은 앱이 한 일이라 보내지 않는다).
  // 그리기 전에 맞춰 두어 한 프레임이라도 앱과 다른 모드가 보이지 않게 한다
  useLayoutEffect(() => {
    if (!controlled) return;
    if (editingProp && !disabled && s.mode === 'read') {
      focusOnEdit.current = true;
      editingNow.current = true;
      dispatch({ type: 'start', value });
    } else if (!editingProp && s.mode === 'edit') {
      // 포커스가 칸에 있었거나 막 주려던 참이면 읽기 버튼으로 — 앱이 시작을 받지 않거나 부품을 둔 채 닫아도 body 로 떨어지지 않게
      refocus.current = focusOnEdit.current || document.activeElement === input.current;
      focusOnEdit.current = false;
      editingNow.current = false;
      dispatch({ type: 'cancel' });
    }
  }, [controlled, editingProp, disabled, s.mode, value]);

  const start = () => {
    if (disabled) return;
    focusOnEdit.current = true;
    editingNow.current = true;
    dispatch({ type: 'start', value });
    notify.current?.(true, 'start');
  };
  // 알림은 상태를 바꾼 바로 뒤 같은 이벤트 안에서 보낸다 — 앱이 여기서 줄을 거두고 포커스를 옮겨도 Esc 는 이미 막혀 있다
  const cancel = (back: boolean, reason: InlineEditReason) => {
    editingNow.current = false;
    refocus.current = back;
    dispatch({ type: 'cancel' });
    notify.current?.(false, reason);
  };
  const save = (back: boolean, reason: InlineEditReason) => {
    if (!editingNow.current || s.mode !== 'edit') return;
    const next = s.draft;
    if (next === value) return cancel(back, reason);
    editingNow.current = false;
    refocus.current = back;
    dispatch({ type: 'save' });
    const done = () => {
      if (!alive.current) return;
      setValue(next);
      dispatch({ type: 'resolve' });
      if (latestEditing.current !== false) notify.current?.(false, reason);
    };
    const fail = () => {
      if (!alive.current) return;
      haptic('error');
      const latest = latestEditing.current;
      if (latest === true) {
        // 앱이 쥔 편집은 닫지 않는다 — 실패 문구를 편집 칸 아래에 두고, 다시 Enter 로 저장하거나 Esc 로 그만둔다
        editingNow.current = true;
        refocus.current = false;
        dispatch({ type: 'reject', keepEditing: true });
      } else {
        dispatch({ type: 'reject' });
        if (latest === undefined) notify.current?.(false, reason);
      }
    };
    try {
      const r = onSave?.(next);
      if (r && typeof (r as Promise<unknown>).then === 'function') (r as Promise<unknown>).then(done, fail);
      else done();
    } catch {
      fail();
    }
  };

  const editing = s.mode !== 'read';
  const pending = s.mode === 'pending';
  const shown = editing ? s.draft : value;
  const failed = s.failed && !pending;
  const helpText = failed ? (errorTextProp ?? ui.inlineEditFailed) : help;
  const fieldStatus: FieldStatus = failed ? 'error' : status;

  return (
    <FieldFrame
      label={label}
      hideLabel={!showLabel}
      htmlFor={editing ? inputId : undefined}
      labelId={labelId}
      helpId={helpId}
      help={helpText}
      reserveHelp={reserveHelp}
      status={fieldStatus}
      disabled={disabled}
      className={className}
    >
      {editing ? (
        <div className={cn(fieldBoxClass({ status: fieldStatus, focusVisual, autoHeight: true }), 'min-h-(--text-field-height)')}>
          {/* 크기 잡기 — 읽기 모드와 같은 한 줄 글자가 상자 높이를 정한다. 입력칸은 그 위에 겹친다 */}
          <span aria-hidden className="invisible min-w-0 flex-1 truncate whitespace-pre">
            {shown || placeholder}
          </span>
          <input
            ref={input}
            id={inputId}
            value={s.draft}
            maxLength={maxLength}
            readOnly={pending}
            aria-busy={pending || undefined}
            aria-describedby={helpId}
            aria-invalid={fieldStatus === 'error' || undefined}
            placeholder={placeholder}
            autoComplete="off"
            onChange={(e) => dispatch({ type: 'type', draft: e.target.value })}
            onKeyDown={(e) => {
              if (isComposingKey(e)) return;
              if (e.key === 'Enter') {
                e.preventDefault();
                save(true, 'save');
              } else if (e.key === 'Escape' && !pending) {
                e.preventDefault();
                e.stopPropagation();
                cancel(true, 'cancel');
              }
            }}
            onBlur={() => save(false, 'blur')}
            className="absolute inset-0 min-w-0 rounded-[inherit] bg-transparent pr-[calc(var(--text-field-padding-x)+var(--icon-size-sm)+var(--spacing)*2)] pl-(--text-field-padding-x) outline-none placeholder:text-text-subtle"
          />
          {/* 연필 자리와 같은 자리 — 저장 중에는 돌기 표시 */}
          <span className="relative grid size-(--icon-size-sm) shrink-0 place-items-center">{pending && <Spinner size="sm" label={ui.inlineEditSaving} />}</span>
        </div>
      ) : (
        <button
          ref={button}
          type="button"
          disabled={disabled}
          aria-label={fill(ui.inlineEditEdit, { label })}
          aria-describedby={`${valueId} ${helpId}`}
          onClick={start}
          className={cn(
            readBox,
            'group/ie text-left transition-colors duration-fast ease-standard outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
            disabled ? 'cursor-not-allowed text-text-subtle' : 'cursor-text text-text hover:bg-surface-2',
            failed && 'inset-ring inset-ring-danger',
          )}
        >
          <span id={valueId} className={cn('min-w-0 flex-1 truncate whitespace-pre', !value && 'text-text-subtle')}>
            {value || placeholder}
          </span>
          <Icon
            icon={Pencil}
            size={16}
            className={cn('shrink-0 text-text-subtle transition-opacity duration-fast ease-standard', disabled ? 'opacity-0' : 'opacity-0 group-hover/ie:opacity-100 group-focus-visible/ie:opacity-100')}
          />
        </button>
      )}
    </FieldFrame>
  );
}
