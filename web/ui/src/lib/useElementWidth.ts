'use client';
import { useLayoutEffect, useRef, useState } from 'react';

/** 그래프 칸의 너비 — 축 글자가 늘어나지 않게 SVG 를 실제 픽셀 크기로 그린다 */
export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}
