'use client';
import type { ReactNode } from 'react';
import { useOpenState } from './floating.ts';
import { MenuSheet, type MenuEntry, type MenuItem } from './Menu.tsx';

/** 행동 하나 — Menu 항목과 같다 (아이콘 · 이름 · 설명 · 위험 · 비활성) */
export type ActionSheetItem = MenuItem;

export interface ActionSheetProps {
  /** 행동 목록. 'separator' 는 묶음 사이 가는 선 */
  actions: MenuEntry[];
  onSelect: (value: string) => void;
  /** 읽어 주는 이름 — 행동 목록의 이름이고, title 이 없으면 시트의 이름도 된다 */
  label: string;
  title?: ReactNode;
  description?: ReactNode;
  /** 주면 제어 모드 */
  open?: boolean;
  defaultOpen?: boolean;
  /** 고르거나 「취소」·바깥 누름·끌어내림·Esc 로 닫힐 때 false */
  onOpenChange?: (open: boolean) => void;
  /** 「취소」 대신 쓸 말 */
  cancelLabel?: string;
  /** 화면이 아니라 가장 가까운 relative 부모 안에 띄운다 (휴대폰 틀 미리보기) */
  contained?: boolean;
  onClosed?: () => void;
}

/**
 * 아래에서 올라오는 행동 목록. Sheet 위에 Menu 와 같은 줄(아이콘 + 이름, 설명)을 늘어놓고, 맨 아래에 떨어진 「취소」를 둔다.
 * 되돌리기 어려운 행동은 빨간 글자. 고르면 닫히고 포커스는 연 요소로 돌아간다. 키보드는 메뉴와 같다 (↑ ↓ · Home · End · Enter).
 */
export function ActionSheet({ actions, onSelect, label, title, description, open: openProp, defaultOpen = false, onOpenChange, cancelLabel, contained, onClosed }: ActionSheetProps) {
  const [open, setOpen] = useOpenState(openProp, defaultOpen, onOpenChange);
  return (
    <MenuSheet
      open={open}
      label={label}
      title={title}
      description={description}
      items={actions}
      onChoose={(value) => {
        onSelect(value);
        setOpen(false);
      }}
      onClose={() => setOpen(false)}
      cancelLabel={cancelLabel}
      contained={contained}
      onClosed={onClosed}
    />
  );
}
