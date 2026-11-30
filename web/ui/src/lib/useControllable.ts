'use client';
import { useCallback, useRef, useState } from 'react';

/**
 * 제어(value 를 줌) · 비제어(defaultValue 만 줌) 둘 다 받는 상태. 값을 바꾸면 늘 onChange 를 부른다 (undefined 만 비제어, null 은 제어 값).
 * 상태는 부모가 가질 수 있어야 SwiftUI @Binding · Compose state hoisting 으로 1:1 옮겨진다.
 * onChange 는 마지막으로 받은 것을 부르고, set 은 제어 여부가 바뀔 때만 새 함수다 — 부모가 매번 새 onChange 를 넘겨도 set 에 걸린 효과가 다시 돌지 않게.
 */
export function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const notify = useRef(onChange);
  notify.current = onChange;
  const set = useCallback(
    (v: T) => {
      if (!controlled) setInner(v);
      notify.current?.(v);
    },
    [controlled],
  );
  return [controlled ? value : inner, set];
}
