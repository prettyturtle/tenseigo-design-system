import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../lib/cn.ts';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** 화면 제목 — h1 로 그린다 (화면마다 하나) */
  title: ReactNode;
  /** 제목 바로 옆 「?」 (HelpTip) */
  help?: ReactNode;
  /** 제목 위 위치 — Breadcrumb 를 넘긴다 */
  breadcrumb?: ReactNode;
  /** 제목 아래 한두 줄 설명 */
  description?: ReactNode;
  /** 제목 옆 상태 — StatusBadge(fit) 를 넘긴다 */
  status?: ReactNode;
  /** 오른쪽 동작 — 보조 버튼들을 먼저, 주요 버튼(Button · SplitButton)을 맨 끝에. 좁으면 제목 아래 줄로 내려간다 */
  actions?: ReactNode;
  /** 머리 아래에 붙는 탭 줄 (Tabs) */
  tabs?: ReactNode;
}

/**
 * 백오피스 화면 머리 — 위치 · 제목(h1) · 도움말 · 상태 · 설명 · 동작 · 탭. 넓으면 제목과 동작이 한 줄, 좁으면 동작이 제목 아래로 내려간다.
 * 훅을 쓰지 않아 서버 부품에서도 그대로 그린다.
 */
export function PageHeader({ title, help, breadcrumb, description, status, actions, tabs, className, ...rest }: PageHeaderProps) {
  return (
    <header {...rest} className={cn('flex min-w-0 flex-col gap-3', className)}>
      {breadcrumb}
      <div className="flex flex-wrap items-start gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-80">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="flex min-w-0 items-center gap-1.5 text-title font-bold tracking-tight break-words">
              {title}
              {help}
            </h1>
            {status}
          </div>
          {description && <div className="mt-1 text-label font-normal text-text-muted">{description}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {tabs}
    </header>
  );
}
