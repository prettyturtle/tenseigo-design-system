'use client';
import { useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { usePress } from '../lib/usePress.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface SidebarItem {
  id: string;
  label: string;
  icon?: LucideIcon;
  /** 오른쪽 개수 — 글자도 된다 (예: "실패 2", "1,240") */
  count?: number | string;
  /** 개수 색 — danger 는 주의가 필요한 개수 (굵게, 위험 색) */
  countTone?: 'default' | 'danger';
  /** 주면 링크(<a>)가 된다 */
  href?: string;
  /** 아직 쓸 수 없는 메뉴 — 자리만 보이고 누를 수 없다 */
  disabled?: boolean;
  /** 마우스를 올리면 보이는 설명 (예: 왜 쓸 수 없는지) */
  hint?: string;
}

export interface SidebarSection {
  id: string;
  /** 묶음 제목 (없으면 제목 없이) */
  label?: string;
  /** 제목 오른쪽의 작은 표지 (예: "2차 · 출시 전") */
  badge?: string;
  items: SidebarItem[];
}

export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  sections: SidebarSection[];
  /** 지금 항목 id (제어) */
  value?: string;
  /** 처음 항목 id (비제어) */
  defaultValue?: string;
  onChange?: (id: string, e: MouseEvent<HTMLElement>) => void;
  /** 아이콘만 보이는 좁은 막대 (64) — 접힘 상태도 부모가 가진다 */
  collapsed?: boolean;
  /** 위쪽 칸 (로고 · 작업 공간) */
  header?: ReactNode;
  /** 아래쪽 칸 (사용자 · 설정) */
  footer?: ReactNode;
  /** 읽어 주는 이름 */
  label?: string;
}

function SidebarLink({ item, selected, collapsed, onChange }: { item: SidebarItem; selected: boolean; collapsed: boolean; onChange: (id: string, e: MouseEvent<HTMLElement>) => void }) {
  const { pressProps } = usePress<HTMLElement>({ disabled: item.disabled });
  const cls = cn(
    'pressable relative flex min-h-(--sidebar-item-height) w-full min-w-0 cursor-pointer items-center rounded-md pr-3 text-label select-none',
    'outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
    selected ? 'bg-accent-soft text-accent-strong' : 'text-text-muted hover:bg-surface-2 hover:text-text',
  );
  const body = (
    <>
      {/* 아이콘 칸은 접힌 막대의 안쪽 폭(48)과 같아서, 접고 펼쳐도 아이콘이 제자리에 있다 */}
      <span className="grid w-12 shrink-0 place-items-center">{item.icon && <Icon icon={item.icon} size={20} />}</span>
      <span className={cn('min-w-0 flex-1 truncate text-left', collapsed && 'sr-only')}>{item.label}</span>
      {item.count !== undefined && !collapsed && (
        <span className={cn('text-caption tabular-nums', item.countTone === 'danger' ? 'font-bold text-danger' : 'text-text-subtle')}>{item.count}</span>
      )}
    </>
  );
  if (item.disabled) {
    return (
      <span aria-disabled="true" title={item.hint ?? (collapsed ? item.label : undefined)} className={cn(cls, 'cursor-not-allowed text-text-subtle opacity-(--state-disabled) hover:bg-transparent hover:text-text-subtle')}>
        {body}
      </span>
    );
  }
  const common = {
    'aria-current': selected ? ('page' as const) : undefined,
    title: item.hint ?? (collapsed ? item.label : undefined),
    className: cls,
    onClick: (e: MouseEvent<HTMLElement>) => onChange(item.id, e),
    ...pressProps,
  };
  return item.href ? (
    <a href={item.href} {...common}>
      {body}
    </a>
  ) : (
    <button type="button" {...common}>
      {body}
    </button>
  );
}

/** 사이트·백오피스의 옆 메뉴. 고른 항목은 옅은 포인트 바탕 — 굵기를 바꾸지 않아 글자 폭이 그대로다. */
export function Sidebar({ sections, value, defaultValue, onChange, collapsed = false, header, footer, label: labelProp, className, ...rest }: SidebarProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const label = labelProp ?? ui.menu;
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const select = (id: string, e: MouseEvent<HTMLElement>) => {
    if (value === undefined) setInner(id);
    onChange?.(id, e);
  };
  return (
    <nav
      aria-label={label}
      className={cn('flex min-h-0 flex-col gap-4 bg-surface p-2 transition-[width] duration-slow ease-emphasized', collapsed ? 'w-(--sidebar-collapsed-width)' : 'w-(--sidebar-width)', className)}
      {...rest}
    >
      {header && <div className={cn('min-w-0', collapsed ? 'flex justify-center' : 'px-2 pt-2')}>{header}</div>}
      <div data-scroll-region="y" className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto">
        {sections.map((s) => (
          <div key={s.id} className="min-w-0">
            {s.label && (
              <h3 className={cn('px-3 pb-1 text-caption font-semibold text-text-subtle', collapsed && 'sr-only', s.badge && 'flex items-center gap-2')}>
                {s.label}
                {s.badge && <span className="ml-auto rounded-full px-2 font-semibold shadow-[inset_0_0_0_1px_var(--color-border-strong)]">{s.badge}</span>}
              </h3>
            )}
            <ul className="flex flex-col gap-1">
              {s.items.map((item) => (
                <li key={item.id}>
                  <SidebarLink item={item} selected={item.id === current} collapsed={collapsed} onChange={select} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {footer && <div className={cn('min-w-0 border-t border-border pt-2', collapsed && 'flex justify-center')}>{footer}</div>}
    </nav>
  );
}
