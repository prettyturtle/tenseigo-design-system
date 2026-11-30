import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../lib/cn.ts';

export interface ButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'role'> {
  children: ReactNode;
  /** 읽어 주는 묶음 이름 (도구 막대처럼 뜻이 있는 묶음일 때) */
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  /** 붙여 놓기 — 맞닿은 모서리를 펴고 테두리를 한 줄로 겹친다 (이전 · 다음 같은 도구 묶음) */
  attached?: boolean;
  /** 부모 너비를 버튼들이 똑같이 나눠 채운다 (모바일 대화 상자 아래) */
  block?: boolean;
  /** 가로 묶음의 정렬. 대화 상자 버튼은 end — 순서는 세 플랫폼 모두 "취소 왼쪽, 확인 오른쪽" */
  align?: 'start' | 'center' | 'end' | 'between';
  ref?: Ref<HTMLDivElement>;
}

const alignClass = { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between' };

/**
 * 버튼 묶음. 떨어진 묶음은 간격 space.2, 붙인 묶음은 맞닿은 모서리를 펴고 테두리를 겹친다.
 * 세로 묶음은 버튼이 셋일 때 (저장하고 나가기 / 저장 안 하고 나가기 / 취소). 묶음 자체는 상태가 없다.
 */
export function ButtonGroup({ children, label, orientation = 'horizontal', attached = false, block = false, align = 'start', className, ref, ...rest }: ButtonGroupProps) {
  const vertical = orientation === 'vertical';
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      aria-orientation={vertical ? 'vertical' : undefined}
      {...rest}
      className={cn(
        'flex min-w-0',
        vertical ? 'flex-col items-stretch' : cn('flex-row items-center', !attached && 'flex-wrap', alignClass[align]),
        attached ? 'gap-0' : 'gap-2',
        block && (vertical ? 'w-full' : 'w-full [&>*]:min-w-0 [&>*]:flex-1'),
        attached &&
          (vertical
            ? '[&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none'
            : '[&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none'),
        attached && '[&>*:focus-visible]:z-1 [&>*[data-pressed]]:z-1',
        className,
      )}
    >
      {children}
    </div>
  );
}
