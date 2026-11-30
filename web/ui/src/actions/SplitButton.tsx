'use client';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { Menu, type MenuEntry } from '../overlays/Menu.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Button, type ButtonProps, type ButtonSize } from './Button.tsx';
import { ButtonGroup } from './ButtonGroup.tsx';

export interface SplitButtonProps extends Omit<ButtonProps, 'href' | 'trailingIcon' | 'block' | 'onSelect'> {
  /** 주요 버튼 글자 */
  children: ReactNode;
  /** 화살표를 누르면 펼쳐지는 다른 동작들 (Menu 항목과 같다) */
  items: MenuEntry[];
  onSelect: (value: string) => void;
  /** 화살표 버튼과 메뉴의 읽어 주는 이름. 기본은 화면 언어의 「더 보기」 — 「저장 방법」처럼 주는 것을 권한다 */
  menuLabel?: string;
  /** 화살표만 막는다 (주요 버튼은 disabled 로) */
  menuDisabled?: boolean;
}

// 화살표 칸은 아이콘 하나라 좌우 여백만 줄인다 — 높이·모서리·색은 주요 버튼과 같은 Button 이 그대로 낸다
const caretPad: Record<ButtonSize, string> = { sm: '!px-2', md: '!px-2', lg: '!px-3' };

/**
 * 주요 버튼 + 붙은 화살표 버튼(「저장 ▾」). 화살표를 누르면 다른 동작 메뉴가 열린다. 두 버튼은 ButtonGroup 처럼 맞닿은 모서리를 편다.
 * 채운 버튼(primary · danger)은 1pt 틈으로 둘을 나누고, 테두리 버튼(secondary)은 테두리를 한 줄로 겹친다.
 */
export function SplitButton({ children, items, onSelect, menuLabel, menuDisabled, variant = 'primary', size = 'md', disabled, loading, className, ...rest }: SplitButtonProps) {
  const t = useUiText();
  const label = menuLabel ?? t.more;
  const filled = variant !== 'secondary';
  return (
    <ButtonGroup attached className={cn(filled && '!gap-px', className)}>
      <Button variant={variant} size={size} disabled={disabled} loading={loading} {...rest}>
        {children}
      </Button>
      {/* Menu 는 열리면 패널을 화살표 옆 형제로 그린다 — 묶음의 「첫·끝 자식」 규칙이 패널에 걸리지 않게 감싸고, 화살표 모서리는 직접 편다 */}
      <span className="contents">
      <Menu
        label={label}
        items={items}
        onSelect={onSelect}
        trigger={(p) => (
          <Button
            {...p}
            // 로딩 중에는 주요 버튼처럼 흐리지 않고 누름만 받지 않는다 — 한쪽만 흐리면 두 덩어리로 보인다
            onClick={(e) => {
              if (!loading) p.onClick(e);
            }}
            aria-disabled={loading || undefined}
            variant={variant}
            size={size}
            aria-label={label}
            disabled={disabled || menuDisabled}
            trailingIcon={ChevronDown}
            className={cn(caretPad[size], '!rounded-s-none focus-visible:z-1 data-pressed:z-1', !filled && '-ms-px', loading && 'cursor-progress')}
          />
        )}
      />
      </span>
    </ButtonGroup>
  );
}
