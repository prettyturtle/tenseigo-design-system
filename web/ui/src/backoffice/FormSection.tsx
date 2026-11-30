'use client';
import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../lib/cn.ts';

export interface FormSectionProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: string;
  /** 왼쪽 제목 아래 설명 — 이 묶음이 무엇을 정하는지 */
  description?: ReactNode;
  /** 입력칸 칸 수. 2 면 넓을 때 두 줄로 나란히, 좁으면 한 줄 */
  columns?: 1 | 2;
  /** 아래 막대 (저장 · 취소 버튼 등) */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * 설정·편집 폼의 한 묶음 — 넓으면 왼쪽에 제목·설명, 오른쪽에 입력칸 카드. 좁으면 위아래로 쌓인다.
 * 폭 기준은 화면이 아니라 이 묶음이 놓인 칸(container query)이라 사이드 패널 안에서도 맞게 접힌다.
 */
export function FormSection({ title, description, columns = 1, footer, className, children, ...rest }: FormSectionProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} {...rest} className={cn('@container w-full', className)}>
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] @3xl:gap-8">
        <div className="min-w-0">
          <h3 id={id} className="text-headline">
            {title}
          </h3>
          {description && <div className="mt-1 text-caption text-text-muted">{description}</div>}
        </div>
        <div className="min-w-0 overflow-hidden rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]">
          <div className={cn('grid gap-4 p-5', columns === 2 && '@xl:grid-cols-2')}>{children}</div>
          {footer && <div className="flex flex-wrap items-center justify-end gap-2 bg-bg px-5 py-3 shadow-[inset_0_1px_0_var(--color-border)]">{footer}</div>}
        </div>
      </div>
    </section>
  );
}
