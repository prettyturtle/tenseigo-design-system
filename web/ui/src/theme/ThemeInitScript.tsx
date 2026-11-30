'use client';
import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * 서버에서 그리는 앱(Next)의 <head> 에 넣는 첫 화면 스크립트(makeThemeInitScript 의 결과).
 * 서버 그림과 하이드레이션에서만 <script> 를 둔다 — 없는 주소(404)처럼 브라우저가 처음부터 그리는 화면에서는 그리지 않아
 * React 의 "Encountered a script tag" 오류가 나지 않는다(그때는 이미 ThemeProvider 가 <html> 속성을 건다).
 */
export function ThemeInitScript({ script }: { script: string }) {
  // 서버·하이드레이션은 server 스냅숏(true), 하이드레이션 없이 처음부터 그리는 경우는 클라이언트 스냅숏(false)
  const fromServer = useSyncExternalStore(never, () => false, () => true);
  return fromServer ? <script dangerouslySetInnerHTML={{ __html: script }} /> : null;
}
