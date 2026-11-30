'use client';
import { ChevronDown } from 'lucide-react';
import { useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { Icon } from '../icons/Icon.tsx';
import { cn } from '../lib/cn.ts';
import { usePress } from '../lib/usePress.ts';

export interface AccordionItem {
  id: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  items: AccordionItem[];
  /** 열린 항목 id — 주면 제어 (상태는 부모가 가진다) */
  value?: string[];
  /** 제어하지 않을 때 처음 열린 항목 */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** single = 하나만 열림 (다른 걸 열면 닫힘) · multiple = 여럿 */
  type?: 'single' | 'multiple';
  /** divided = 줄 사이 선 · card = 항목마다 면 · flush = 면(Card padding none) 안을 가장자리까지 채움 — 제목은 안쪽 여백 16, 내용은 여백 없이 목록·표를 바로 */
  variant?: 'divided' | 'card' | 'flush';
  /** 제목 요소 수준 (문서 구조에 맞춰) */
  headingLevel?: 2 | 3 | 4;
}

export interface CollapsibleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  open: boolean;
  /** 내용을 감싼 칸의 클래스 (안쪽 여백 · 글자) */
  contentClassName?: string;
  children: ReactNode;
}

/**
 * 제자리에서 펼치고 접는 칸 — 높이는 grid 0fr → 1fr 로 gentle 스프링, 내용은 투명도(동작 줄이기면 높이는 바로). 닫힌 내용은 inert 로 Tab · 읽기에서 뺀다.
 * Accordion 항목과 Agreement 의 제자리 펼침이 같이 쓴다 (네이티브: animateContentSize / DisclosureGroup)
 */
export function Collapsible({ open, contentClassName, className, children, ...rest }: CollapsibleProps) {
  return (
    <div {...rest} inert={!open} className={cn('grid transition-[grid-template-rows] spring-gentle', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]', className)}>
      <div className="min-h-0 overflow-hidden">
        <div className={cn('text-body text-text-muted transition-opacity duration-base ease-standard', contentClassName, open ? 'opacity-100' : 'opacity-0')}>{children}</div>
      </div>
    </div>
  );
}

function Row({
  item,
  open,
  variant,
  Heading,
  onToggle,
}: {
  item: AccordionItem;
  open: boolean;
  variant: 'divided' | 'card' | 'flush';
  Heading: 'h2' | 'h3' | 'h4';
  onToggle: () => void;
}) {
  const id = useId();
  const { pressProps } = usePress<HTMLButtonElement>({ disabled: item.disabled });
  return (
    <div className={cn('min-w-0', variant === 'card' ? 'rounded-lg bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]' : 'border-b border-border', variant === 'flush' && 'last:border-b-0')}>
      <Heading className="m-0">
        <button
          type="button"
          id={`${id}-h`}
          aria-expanded={open}
          aria-controls={`${id}-p`}
          disabled={item.disabled}
          onClick={onToggle}
          {...pressProps}
          className={cn(
            'flex min-h-(--accordion-min-height) w-full cursor-pointer items-center gap-3 py-3 text-left text-body font-semibold select-none',
            'focus-visible:outline-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-38',
            // 둘 중 하나만 — cn 은 겹치는 클래스를 지우지 않아 둘 다 붙으면 CSS 순서로 바깥 고리가 이겨 flush 의 고리가 잘렸다
            variant === 'flush' ? 'rounded-none -outline-offset-2' : 'rounded-md outline-offset-2',
            'transition-colors duration-instant ease-standard data-[pressed]:text-text-muted',
            variant === 'divided' ? 'px-1' : 'px-4',
          )}
        >
          <span className="min-w-0 flex-1">{item.title}</span>
          <Icon icon={ChevronDown} size={20} className={cn('shrink-0 text-text-subtle transition-[rotate] spring-snappy', open && 'rotate-180')} />
        </button>
      </Heading>
      <Collapsible id={`${id}-p`} role="region" aria-labelledby={`${id}-h`} open={open} contentClassName={variant === 'card' ? 'px-4 pb-4' : variant === 'flush' ? 'border-t border-border' : 'px-1 pr-8 pb-4'}>
        {item.content}
      </Collapsible>
    </div>
  );
}

/** 펼쳐 보는 묶음 (자주 묻는 질문, 설정 설명). 열 때 gentle 스프링으로 높이가 자라고 화살표가 snappy 로 돈다. */
export function Accordion({
  items,
  value,
  defaultValue = [],
  onValueChange,
  type = 'single',
  variant = 'divided',
  headingLevel = 3,
  className,
  ...rest
}: AccordionProps) {
  const [inner, setInner] = useState(defaultValue);
  const open = value ?? inner;
  const toggle = (id: string) => {
    const next = open.includes(id) ? open.filter((x) => x !== id) : type === 'single' ? [id] : [...open, id];
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };
  return (
    <div className={cn('min-w-0', variant === 'card' ? 'flex flex-col gap-2' : variant === 'divided' && 'border-t border-border', className)} {...rest}>
      {items.map((item) => (
        <Row key={item.id} item={item} open={open.includes(item.id)} variant={variant} Heading={`h${headingLevel}`} onToggle={() => toggle(item.id)} />
      ))}
    </div>
  );
}
