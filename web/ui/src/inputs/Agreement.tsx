'use client';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '../actions/Button.tsx';
import { Collapsible } from '../data-display/Accordion.tsx';
import { Divider } from '../data-display/Divider.tsx';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { Sheet } from '../overlays/Sheet.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Checkbox } from './Checkbox.tsx';
import { useControllable } from './hooks.ts';

export interface AgreementItem {
  id: string;
  /** 약관 이름 (예: 이용약관) */
  label: string;
  /** 꼭 동의해야 가입할 수 있는 항목 — 앞에 (필수), 아니면 (선택) */
  required?: boolean;
  /** 약관 이름 아래 한 줄 설명 */
  description?: ReactNode;
  /** 주면 「보기」가 이 내용을 아래 시트로 연다 (expand="inline" 이면 항목 아래에 펼친다) */
  detail?: ReactNode;
  /** false 면 이 항목에는 「보기」를 두지 않는다 (detail · onView 가 있어도) */
  viewable?: boolean;
}

export interface AgreementProps {
  items: AgreementItem[];
  /** 동의한 항목 id (제어) */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 「보기」를 눌렀을 때 — 약관 페이지로 옮기는 등. detail 이 있는 항목은 시트가 먼저 열린다 */
  onView?: (id: string) => void;
  /** detail 을 여는 곳 — sheet(기본): 아래 시트 · inline: 항목 바로 아래에 펼치고 「보기」가 「접기」로 바뀐다 */
  expand?: 'sheet' | 'inline';
  /** 가입을 눌렀는데 필수 동의가 빠졌을 때 — 빠진 필수 항목만 오류 테두리 */
  invalid?: boolean;
  /** 「전체 동의」 대신 쓸 글자 */
  allLabel?: string;
  /** 전체 동의 아래 한 줄 (예: 선택 항목에 동의하지 않아도 가입할 수 있어요) */
  allDescription?: string;
  disabled?: boolean;
  className?: string;
}

/** 필수 항목을 모두 동의했는가 — 가입 단추를 켜고 끌 때 */
export function allRequiredAgreed<T extends Pick<AgreementItem, 'id' | 'required'>>(items: readonly T[], value: readonly string[]): boolean {
  return items.every((it) => !it.required || value.includes(it.id));
}

/** 전체 동의 상자의 상태 — 모두 · 일부 · 없음 */
export function masterState<T extends Pick<AgreementItem, 'id'>>(items: readonly T[], value: readonly string[]): 'all' | 'some' | 'none' {
  const n = items.filter((it) => value.includes(it.id)).length;
  return n === 0 ? 'none' : n === items.length ? 'all' : 'some';
}

/** 전체 동의를 켜고 끈 값 — 목록 밖 id 는 그대로 둔다 */
export function toggleAll<T extends Pick<AgreementItem, 'id'>>(items: readonly T[], value: readonly string[], on: boolean): string[] {
  const ids = items.map((it) => it.id);
  const rest = value.filter((v) => !ids.includes(v));
  return on ? [...rest, ...ids] : rest;
}

/**
 * 가입할 때 약관 동의 — 「전체 동의」 + 항목 목록. 항목마다 (필수)/(선택)과 「보기」.
 * 전체 동의는 모두 · 일부(―) · 없음 세 상태이고, 누르면 모두 켜거나 모두 끈다. 체크 상자는 Checkbox 를 그대로 쓴다.
 */
export function Agreement({ items, value: valueProp, defaultValue = [], onValueChange, onView, expand = 'sheet', invalid, allLabel, allDescription, disabled, className }: AgreementProps) {
  const t = useUiText();
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [viewing, setViewing] = useState<AgreementItem | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [expanded, setExpanded] = useState<readonly string[]>([]);
  const state = masterState(items, value);

  return (
    <div role="group" aria-label={t.agreeGroup} className={cn('flex min-w-0 flex-col', className)}>
      <Checkbox
        label={<span className="font-semibold">{allLabel ?? t.agreeAll}</span>}
        description={allDescription}
        checked={state === 'all'}
        indeterminate={state === 'some'}
        disabled={disabled}
        // 일부일 때 누르면 모두 켠다 (Checkbox 의 일부 → 켜짐 규칙)
        onCheckedChange={(on) => setValue(toggleAll(items, value, state === 'some' ? true : on))}
      />
      <Divider className="my-1" />
      <ul className="flex min-w-0 flex-col">
        {items.map((it) => {
          const viewable = it.viewable !== false && (it.detail !== undefined || onView !== undefined);
          const inline = expand === 'inline' && it.detail !== undefined;
          const open = inline && expanded.includes(it.id);
          const row = (panelId?: string) => (
            <>
              <Checkbox
                className="min-w-0 flex-1"
                label={
                  <>
                    <span className={it.required ? 'text-accent-strong' : 'text-text-muted'}>{it.required ? t.agreeRequired : t.agreeOptional}</span> {it.label}
                  </>
                }
                description={it.description}
                checked={value.includes(it.id)}
                invalid={invalid && it.required && !value.includes(it.id)}
                disabled={disabled}
                onCheckedChange={(on) => setValue(on ? [...value.filter((v) => v !== it.id), it.id] : value.filter((v) => v !== it.id))}
              />
              {viewable && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mt-2"
                  aria-label={fill(open ? t.agreeHideOf : t.agreeViewOf, { label: it.label })}
                  aria-haspopup={it.detail !== undefined && !inline ? 'dialog' : undefined}
                  aria-expanded={inline ? open : undefined}
                  aria-controls={panelId}
                  onClick={() => {
                    if (inline) return setExpanded((now) => (now.includes(it.id) ? now.filter((x) => x !== it.id) : [...now, it.id]));
                    if (it.detail === undefined) return onView?.(it.id);
                    setViewing(it);
                    setSheetOpen(true);
                  }}
                >
                  {open ? t.agreeHide : t.agreeView}
                </Button>
              )}
            </>
          );
          if (!inline || !viewable)
            return (
              <li key={it.id} className="flex min-w-0 items-start gap-2">
                {row()}
              </li>
            );
          return (
            <InlineDetail key={it.id} open={open} detail={it.detail}>
              {row}
            </InlineDetail>
          );
        })}
      </ul>
      {viewing && (
        <Sheet open={sheetOpen} title={viewing.label} showClose onRequestClose={() => setSheetOpen(false)} onClosed={() => setViewing(null)}>
          <div className="text-body text-text">{viewing.detail}</div>
        </Sheet>
      )}
    </div>
  );
}

/** 제자리 펼침 항목 — Accordion 과 같은 Collapsible. id 는 펼침을 쓸 때만 만든다(기본 그림의 자동 id 를 밀지 않게) */
function InlineDetail({ open, detail, children }: { open: boolean; detail: ReactNode; children: (panelId: string) => ReactNode }) {
  const panelId = useId();
  return (
    <li className="flex min-w-0 flex-col">
      <div className="flex min-w-0 items-start gap-2">{children(panelId)}</div>
      <Collapsible id={panelId} open={open} contentClassName="pb-3 pl-[calc(var(--checkbox-size)+--spacing(3))]">
        {detail}
      </Collapsible>
    </li>
  );
}
