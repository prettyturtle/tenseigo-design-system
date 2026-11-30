'use client';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

/** 톡 짧게 쳐도 눌린 모양이 한 번은 보이도록, 누름 상태를 최소 이 시간 동안 유지한다. */
const MIN_PRESS_MS = 100;

interface PressHandlers<T extends HTMLElement> {
  onPointerDown?: (e: PointerEvent<T>) => void;
  onKeyDown?: (e: KeyboardEvent<T>) => void;
  onKeyUp?: (e: KeyboardEvent<T>) => void;
  disabled?: boolean;
  /** 눌림 모양을 내는 키 — 링크는 Space 로 눌리지 않으므로(스크롤) Enter 만 */
  keys?: readonly string[];
}

const BUTTON_KEYS = [' ', 'Enter'] as const;

/**
 * 누름 상태(`data-pressed`)를 만든다. 스타일은 `pressable` 유틸리티가 맡는다 (styles.css).
 * 포인터는 요소 밖에서 떼도 풀리고, Space·Enter 키 누름도 같은 모양을 낸다.
 */
export function usePress<T extends HTMLElement>({ onPointerDown, onKeyDown, onKeyUp, disabled, keys = BUTTON_KEYS }: PressHandlers<T> = {}) {
  const [pressed, setPressed] = useState(false);
  const startedAt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const detachKey = useRef<(() => void) | undefined>(undefined);

  const start = useCallback(() => {
    clearTimeout(timer.current);
    startedAt.current = performance.now();
    setPressed(true);
  }, []);
  const end = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setPressed(false), Math.max(0, MIN_PRESS_MS - (performance.now() - startedAt.current)));
  }, []);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      detachKey.current?.();
    },
    [],
  );

  return {
    pressed,
    pressProps: {
      'data-pressed': pressed ? '' : undefined,
      onPointerDown: (e: PointerEvent<T>) => {
        onPointerDown?.(e);
        if (disabled || e.button !== 0 || e.defaultPrevented) return;
        start();
        const up = () => {
          removeEventListener('pointerup', up, true);
          removeEventListener('pointercancel', up, true);
          end();
        };
        addEventListener('pointerup', up, true);
        addEventListener('pointercancel', up, true);
      },
      onKeyDown: (e: KeyboardEvent<T>) => {
        onKeyDown?.(e);
        if (disabled || e.repeat || !keys.includes(e.key)) return;
        start();
        // Enter 로 누르면 click 안에서 포커스가 옮겨 가 keyup 이 다른 요소에 떨어질 수 있다 — 문서에서 받고, 포커스를 잃어도 푼다
        detachKey.current?.();
        const el = e.currentTarget;
        const release = (ev: Event) => {
          if (ev.type === 'keyup' && !keys.includes((ev as globalThis.KeyboardEvent).key)) return;
          detachKey.current?.();
          end();
        };
        document.addEventListener('keyup', release, true);
        el.addEventListener('blur', release);
        detachKey.current = () => {
          document.removeEventListener('keyup', release, true);
          el.removeEventListener('blur', release);
          detachKey.current = undefined;
        };
      },
      onKeyUp: (e: KeyboardEvent<T>) => {
        onKeyUp?.(e);
        if (keys.includes(e.key)) end();
      },
    },
  };
}
