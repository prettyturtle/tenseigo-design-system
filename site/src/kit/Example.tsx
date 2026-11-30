import { cn } from '@tenseigo/ui/lib/cn';
import type { ReactNode } from 'react';
import { CodeBlock } from './CodeBlock.tsx';
import { CodeTabs, toTabs, type ExampleCode } from './CodeTabs.tsx';

export interface ExampleProps {
  /** 실제로 누르고 입력해 볼 수 있는 미리보기 */
  children: ReactNode;
  /** 미리보기와 같은 코드 (복사용). 앱 코드까지 있으면 { web, swift, kotlin } — 언어별 탭으로 보인다 */
  code?: string | ExampleCode;
  title?: string;
  description?: ReactNode;
  /** 미리보기 칸 정렬. 기본 center */
  align?: 'center' | 'start' | 'stretch';
  className?: string;
}

/** 라이브 예제 — 위는 미리보기, 아래는 코드 조각과 복사 버튼 */
export function Example({ children, code, title, description, align = 'center', className }: ExampleProps) {
  return (
    <figure className={cn('mt-6 first:mt-0', className)}>
      {(title || description) && (
        <figcaption className="mb-2.5 wrap-break-word">
          {title && <span className="block text-[15px] leading-[22px] font-semibold">{title}</span>}
          {description && <span className="mt-0.5 block text-[14px] leading-[22px] text-text-muted">{description}</span>}
        </figcaption>
      )}
      <div className="overflow-hidden rounded-xl border border-border bg-surface">
        <div
          // 스모크가 미리보기 칸을 이 표시로 찾는다
          data-preview
          className={cn(
            'flex min-h-36 flex-wrap gap-3 p-6 sm:p-8',
            align === 'center' && 'items-center justify-center',
            align === 'start' && 'items-start justify-start',
            align === 'stretch' && 'flex-col items-stretch',
          )}
        >
          {children}
        </div>
        {typeof code === 'string' && <CodeBlock code={code} className="rounded-none border-t border-border" />}
        {code && typeof code === 'object' && <CodeTabs items={toTabs(code)} embedded />}
      </div>
    </figure>
  );
}
