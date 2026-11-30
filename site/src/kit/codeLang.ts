import { useSyncExternalStore } from 'react';

/** 사이트 전체에서 고른 코드 언어 — 한 번 SwiftUI 를 고르면 다른 예제도 SwiftUI 로 열린다 */
export type CodeLangId = 'web' | 'swift' | 'kotlin';

const KEY = 'tenseigo-design:code-lang';
const listeners = new Set<() => void>();

function read(): CodeLangId {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'swift' || v === 'kotlin' ? v : 'web';
  } catch {
    return 'web';
  }
}

let current: CodeLangId = typeof window === 'undefined' ? 'web' : read();

export function setCodeLang(id: CodeLangId) {
  current = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* 저장이 막혀도 이번 화면에서는 동작한다 */
  }
  listeners.forEach((l) => l());
}

export function useCodeLang(): CodeLangId {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
    () => 'web',
  );
}
