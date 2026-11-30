'use client';
import { motion} from 'motion/react';
import { useEffect, useId, useRef, useState, type HTMLAttributes } from 'react';
import { Badge, badgeLabel } from '../feedback/Badge.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { haptic } from '../lib/haptics.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { usePress } from '../lib/usePress.ts';
import { useElementAnimate } from '../lib/useElementAnimate.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

export interface TabBarItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** 새 소식 — true 면 점, 숫자면 개수 (99+ 로 줄임) */
  badge?: boolean | number;
}

export interface TabBarProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  items: TabBarItem[];
  /** 지금 탭 id (제어) */
  value?: string;
  /** 처음 탭 id (비제어) — 기본은 첫 탭 */
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** 이미 고른 탭을 다시 눌렀을 때 (맨 위로 스크롤 등) */
  onReselect?: (id: string) => void;
  /** 읽어 주는 이름 */
  label?: string;
  /** 아래 안전 영역(홈 막대)만큼 띄운다 */
  safeArea?: boolean;
}

/** 아이콘 오른쪽 위에 걸치고, 바탕과 떨어져 보이게 면 색 테두리 */
const badgeSpot = 'absolute top-0 left-1/2 ml-2 shadow-[0_0_0_2px_var(--color-surface)]';

function TabBarButton({
  item,
  selected,
  layoutId,
  onPress,
}: {
  item: TabBarItem;
  selected: boolean;
  layoutId: string;
  onPress: (reselect: boolean) => void;
}) {
  const m = useMotionTokens();
  const t = useUiText();
  const { pressProps } = usePress<HTMLButtonElement>();
  const [scope, animate] = useElementAnimate<HTMLSpanElement>();
  const was = useRef(selected);

  // 고른 순간 아이콘이 bouncy 로 톡 — 동작 줄이기에선 투명도만
  useEffect(() => {
    if (selected && !was.current && scope.current) {
      if (m.reduced) animate(scope.current, { opacity: [0.4, 1] }, m.fade);
      else animate(scope.current, { scale: [0.82, 1] }, m.spring('bouncy'));
    }
    was.current = selected;
  }, [selected, animate, scope, m]);

  const badge = item.badge === true ? '' : typeof item.badge === 'number' && item.badge > 0 ? badgeLabel(item.badge) : null;
  const badgeName = item.badge === true ? t.tabNew : badge ? fill(t.tabNewCount, { n: badge }) : '';

  return (
    <button
      type="button"
      aria-current={selected ? 'page' : undefined}
      aria-label={`${item.label}${badgeName}`}
      onClick={() => {
        if (selected && scope.current) {
          // 다시 누름 — 작게 눌렸다 돌아오는 반응만
          if (m.reduced) animate(scope.current, { opacity: [0.55, 1] }, m.fade);
          else animate(scope.current, { scale: [0.88, 1] }, m.spring('snappy'));
        }
        onPress(selected);
      }}
      {...pressProps}
      className={cn(
        'pressable relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg select-none',
        'text-caption font-semibold',
        '-outline-offset-4 focus-visible:outline-2 focus-visible:outline-focus',
        selected ? 'text-accent-strong' : 'text-text-subtle hover:text-text-muted',
      )}
    >
      <span className="relative grid h-(--tab-bar-indicator-height) w-(--tab-bar-indicator-width) place-items-center">
        {m.reduced ? (
          <span aria-hidden className={cn('absolute inset-0 rounded-full bg-accent-soft transition-opacity duration-base ease-standard', !selected && 'opacity-0')} />
        ) : (
          selected && <motion.span aria-hidden layoutId={layoutId} transition={m.spring('snappy')} className="absolute inset-0 rounded-full bg-accent-soft" />
        )}
        <span ref={scope} className="relative grid place-items-center">
          <Icon icon={item.icon} size={24} />
        </span>
        {/* 이름은 버튼이 읽으므로 배지에는 label 을 주지 않는다. 크기만 탭 막대 토큰으로 — Badge 기본 크기를 이겨야 해서 ! */}
        {item.badge === true ? (
          <Badge tone="danger" dot className={cn(badgeSpot, 'size-(--tab-bar-dot)!')} />
        ) : (
          badge && <Badge tone="danger" count={item.badge as number} className={cn(badgeSpot, 'h-(--tab-bar-badge) min-h-(--tab-bar-badge)! min-w-(--tab-bar-badge)! px-1! leading-none')} />
        )}
      </span>
      <span className="max-w-full truncate px-1">{item.label}</span>
    </button>
  );
}

/**
 * 앱 아래 탭 막대. 고른 탭의 아이콘 뒤 알약이 snappy 스프링으로 미끄러지고 아이콘은 bouncy 로 톡 튄다.
 * 이미 고른 탭을 다시 누르면 아이콘이 살짝 눌렸다 돌아오고 onReselect 를 부른다.
 */
export function TabBar({ items, value, defaultValue, onChange, onReselect, label: labelProp, safeArea = true, className, ...rest }: TabBarProps) {
  const t = useUiText();
  const label = labelProp ?? t.tabBar;
  const layoutId = `tabbar-ind-${useId()}`;
  const [inner, setInner] = useState(defaultValue ?? items[0]?.id);
  const current = value ?? inner;
  return (
    <nav aria-label={label} className={cn('border-t border-border bg-surface', safeArea && 'pb-[env(safe-area-inset-bottom)]', className)} {...rest}>
      <div className="grid h-(--tab-bar-height) auto-cols-fr grid-flow-col px-1">
        {items.map((item) => (
          <TabBarButton
            key={item.id}
            item={item}
            selected={item.id === current}
            layoutId={layoutId}
            onPress={(reselect) => {
              haptic('selection');
              if (reselect) return onReselect?.(item.id);
              if (value === undefined) setInner(item.id);
              onChange?.(item.id);
            }}
          />
        ))}
      </div>
    </nav>
  );
}
