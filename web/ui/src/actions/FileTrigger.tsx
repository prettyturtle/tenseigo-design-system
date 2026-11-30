'use client';
import { cloneElement, useRef, type ChangeEvent, type MouseEvent, type ReactElement } from 'react';

export interface FileTriggerProps {
  /** 누를 것 하나 — 보통 Button · IconButton. 키보드 · 읽어 주기는 이것이 그대로 맡는다 */
  // 메서드 꼴로 적어 Button(HTMLButtonElement) · 링크 같은 요소별 onClick 을 모두 받는다
  children: ReactElement<{ onClick?(e: MouseEvent<HTMLElement>): void }>;
  /** 받을 형식 (예: ['image/*', '.pdf']) — 파일 창의 거르기일 뿐이라 받은 뒤에도 확인한다 */
  accept?: string[];
  multiple?: boolean;
  /** 모바일에서 바로 카메라로 — user(앞) · environment(뒤) */
  capture?: 'user' | 'environment';
  /** 고른 파일들 (고르지 않고 닫으면 부르지 않는다) */
  onSelect: (files: File[]) => void;
  /** 폼으로 보낼 때의 이름 */
  name?: string;
}

/**
 * 파일 고르기 버튼 — 눈에 보이는 버튼이 숨긴 파일 입력을 연다. 끌어다 놓기까지 필요하면 백오피스 FileDropzone.
 * 같은 파일을 다시 골라도 알리도록 고를 때마다 입력을 비운다 (name 을 주면 폼 전송을 위해 비우지 않는다).
 * accept 는 파일 창의 거르기일 뿐이다 — 형식 · 크기는 받는 서버에서 다시 확인한다.
 */
export function FileTrigger({ children, accept, multiple = false, capture, onSelect, name }: FileTriggerProps) {
  const input = useRef<HTMLInputElement>(null);
  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.currentTarget.files ?? [])];
    // name 이 있으면 폼이 이 입력의 파일을 보내야 하므로 비우지 않는다 — 그때는 같은 파일을 다시 고르면 알리지 않는다
    if (!name) e.currentTarget.value = '';
    if (files.length) onSelect(files);
  };
  return (
    <>
      {cloneElement(children, {
        onClick: (e: MouseEvent<HTMLElement>) => {
          children.props.onClick?.(e);
          if (!e.defaultPrevented) input.current?.click();
        },
      })}
      <input ref={input} type="file" accept={accept?.length ? accept.join(',') : undefined} multiple={multiple || undefined} capture={capture} name={name} hidden tabIndex={-1} onChange={onChange} />
    </>
  );
}
