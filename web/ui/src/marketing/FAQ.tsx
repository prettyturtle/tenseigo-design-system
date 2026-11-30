'use client';
import { useId, type ReactNode } from 'react';
import { Accordion } from '../data-display/Accordion.tsx';
import { cn } from '../lib/cn.ts';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface FAQProps {
  items: FAQItem[];
  title?: string;
  description?: string;
  /** 열린 질문 id — 주면 제어, 안 주면 defaultValue 로 비제어 */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** 목록 아래 한 줄 (예: 더 궁금하면 문의) */
  footer?: ReactNode;
  className?: string;
}

/** 자주 묻는 질문 — 제목 + data-display/Accordion (여러 개 동시에 열림). 열림 상태는 부모가 가질 수 있다 */
export function FAQ({ items, title = '자주 묻는 질문', description, value, defaultValue, onValueChange, footer, className }: FAQProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cn('@container mx-auto w-full max-w-3xl', className)}>
      <h2 id={titleId} className="text-center text-title text-text">
        {title}
      </h2>
      {description && <p className="mt-2 text-center text-body text-text-muted">{description}</p>}
      <Accordion
        className="mt-8"
        type="multiple"
        variant="divided"
        headingLevel={3}
        items={items.map((it) => ({ id: it.id, title: it.question, content: <p className="text-body text-text-muted">{it.answer}</p> }))}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      />
      {footer && <div className="mt-6 text-center text-caption text-text-muted">{footer}</div>}
    </section>
  );
}
