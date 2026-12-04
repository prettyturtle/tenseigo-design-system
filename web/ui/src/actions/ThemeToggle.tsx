'use client';
import { Moon, Sun } from 'lucide-react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { IconButton, type IconButtonProps } from './IconButton.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface ThemeToggleProps extends Omit<IconButtonProps, 'label' | 'icon' | 'pressed' | 'onPressedChange' | 'children'> {
  label?: string;
}

/**
 * 밝은 화면 ↔ 어두운 화면 전환. ThemeProvider 의 상태를 바꾸므로 누르면 사이트 전체가 바뀐다.
 * 해가 돌며 사라지고 달이 돌며 나타난다 (동작 줄이기에서는 겹쳐 사라지기만).
 * 기기 밝기를 따라가는 중(themeMode 'system')이면 지금 보이는 밝기를 보여 주고, 누르면 그 반대로 고정된다.
 */
export function ThemeToggle({ label: labelProp, variant = 'outline', size = 'md', ...rest }: ThemeToggleProps) {
  // 훅은 늘 같은 순서로 부른다 — 속성 유무에 따라 건너뛰면 그 사이 속성이 바뀔 때 React 가 깨진다
  const ui = useUiText();
  const label = labelProp ?? ui.darkMode;
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  const glyph = 'col-start-1 row-start-1 transition-[opacity,rotate,scale] duration-(--motion-spring-snappy-duration) ease-snappy';
  return (
    <IconButton {...rest} label={label} variant={variant} size={size} pressed={dark} onPressedChange={toggleTheme}>
      <span className="grid place-items-center">
        <Icon icon={Sun} size={size} className={cn(glyph, dark ? 'scale-50 -rotate-90 opacity-0' : 'opacity-100')} />
        <Icon icon={Moon} size={size} className={cn(glyph, dark ? 'opacity-100' : 'scale-50 rotate-90 opacity-0')} />
      </span>
    </IconButton>
  );
}
