'use client';
import { motion} from 'motion/react';
import { useEffect, useId, useRef, useState, type HTMLAttributes } from 'react';
import { Badge, badgeLabel } from '../feedback/Badge.tsx';
import { Icon, type LucideIcon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { isProduction } from '../lib/env.ts';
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
  /** 가운데 강조 탭 — 막대 위로 솟은 포인트 색 원. 탭이 홀수(3 · 5)개일 때 가운데 탭에만, 아니면 보통 탭으로 그린다 */
  prominent?: boolean;
  /** 주면 탭이 아니라 동작 — 눌러도 고른 탭이 바뀌지 않고 aria-current 도 없다 (가운데 「글쓰기」 등) */
  onPress?: () => void;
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
/** 가운데 원의 배지는 원 오른쪽 위에 */
const centerBadgeSpot = 'absolute top-1 right-1 shadow-[0_0_0_2px_var(--color-surface)]';

const warned = new Set<string>();
function warnOnce(message: string) {
  if (isProduction() || warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

function TabBarButton({
  item,
  selected,
  prominent,
  layoutId,
  onPress,
}: {
  item: TabBarItem;
  selected: boolean;
  prominent: boolean;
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
  const icon = (
    <span ref={scope} className="relative grid place-items-center">
      <Icon icon={item.icon} size={24} />
    </span>
  );
  // 이름은 버튼이 읽으므로 배지에는 label 을 주지 않는다. 크기만 탭 막대 토큰으로 — Badge 기본 크기를 이겨야 해서 !
  const badgeAt = (spot: string) =>
    item.badge === true ? (
      <Badge tone="danger" dot className={cn(spot, 'size-(--tab-bar-dot)!')} />
    ) : (
      badge && <Badge tone="danger" count={item.badge as number} className={cn(spot, 'h-(--tab-bar-badge) min-h-(--tab-bar-badge)! min-w-(--tab-bar-badge)! px-1! leading-none')} />
    );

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
        // 가운데 원은 칸 위로 솟아 칸 안쪽 고리 · 칸 전체 올림 겹이 원을 가로지르므로 둘 다 원에 그린다. z-1 은 이웃 칸의 올림 겹이 고리를 덮지 않게
        prominent ? 'group/tabbar z-1 outline-none after:hidden' : '-outline-offset-4 focus-visible:outline-2 focus-visible:outline-focus',
        selected ? 'text-accent-strong' : 'text-text-subtle hover:text-text-muted',
      )}
    >
      <span className="relative grid h-(--tab-bar-indicator-height) w-(--tab-bar-indicator-width) place-items-center">
        {prominent ? (
          // 아래 끝을 알약 자리 아래 끝에 맞춰 위로 솟는다 — 라벨과의 간격 · 라벨 자리가 다른 탭과 같다. 원이 곧 강조라 알약은 없다
          <span
            className={cn(
              'absolute bottom-0 left-1/2 grid size-(--tab-bar-center-size) -translate-x-1/2 place-items-center rounded-full bg-accent text-on-accent',
              'shadow-[0_0_0_var(--tab-bar-center-ring)_var(--color-surface),var(--elevation-2)]',
              'outline-offset-2 group-focus-visible/tabbar:outline-2 group-focus-visible/tabbar:outline-solid group-focus-visible/tabbar:outline-focus',
            )}
          >
            <span aria-hidden className="pointer-events-none absolute inset-0 rounded-full bg-current opacity-0 transition-opacity duration-fast ease-standard group-hover/tabbar:opacity-(--state-hover)" />
            {icon}
            {badgeAt(centerBadgeSpot)}
          </span>
        ) : m.reduced ? (
          <span aria-hidden className={cn('absolute inset-0 rounded-full bg-accent-soft transition-opacity duration-base ease-standard', !selected && 'opacity-0')} />
        ) : (
          selected && <motion.span aria-hidden layoutId={layoutId} transition={m.spring('snappy')} className="absolute inset-0 rounded-full bg-accent-soft" />
        )}
        {!prominent && icon}
        {!prominent && badgeAt(badgeSpot)}
      </span>
      <span className="max-w-full truncate px-1">{item.label}</span>
    </button>
  );
}

/**
 * 앱 아래 탭 막대. 고른 탭의 아이콘 뒤 알약이 snappy 스프링으로 미끄러지고 아이콘은 bouncy 로 톡 튄다.
 * 이미 고른 탭을 다시 누르면 아이콘이 살짝 눌렸다 돌아오고 onReselect 를 부른다.
 * 홀수 개의 가운데 탭에 prominent 를 주면 막대 위로 솟은 원이 되고, onPress 를 주면 탭 대신 동작이 된다.
 */
export function TabBar({ items, value, defaultValue, onChange, onReselect, label: labelProp, safeArea = true, className, ...rest }: TabBarProps) {
  const t = useUiText();
  const label = labelProp ?? t.tabBar;
  const layoutId = `tabbar-ind-${useId()}`;
  const [inner, setInner] = useState(defaultValue ?? items.find((i) => !i.onPress)?.id);
  const current = value ?? inner;
  const middle = items.length % 2 === 1 ? (items.length - 1) / 2 : -1;
  const hasProminent = !!items[middle]?.prominent;
  return (
    <nav aria-label={label} className={cn('border-t border-border bg-surface', safeArea && 'pb-[env(safe-area-inset-bottom)]', className)} {...rest}>
      <div className={cn('grid h-(--tab-bar-height) auto-cols-fr grid-flow-col px-1', hasProminent && 'isolate')}>
        {items.map((item, i) => {
          const prominent = !!item.prominent && i === middle;
          if (item.prominent && !prominent) {
            warnOnce(`TabBar: prominent 는 탭이 홀수(3 · 5)개일 때 가운데 탭에만 줄 수 있습니다 — 보통 탭으로 그립니다: "${item.id}"`);
          }
          return (
            <TabBarButton
              key={item.id}
              item={item}
              selected={!item.onPress && item.id === current}
              prominent={prominent}
              layoutId={layoutId}
              onPress={(reselect) => {
                haptic('selection');
                if (item.onPress) return item.onPress();
                if (reselect) return onReselect?.(item.id);
                if (value === undefined) setInner(item.id);
                onChange?.(item.id);
              }}
            />
          );
        })}
      </div>
    </nav>
  );
}
