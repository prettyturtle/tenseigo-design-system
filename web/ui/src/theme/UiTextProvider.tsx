'use client';
// 화면 언어 문맥 — 앱이 서버에서 정한 언어를 그대로 내려 보낸다(서버·브라우저 첫 그림이 같다). 없으면 한국어
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { builtinLocale, resolveUiText, UI_MESSAGES, type LearnText, type UiLocale, type UiMessageOverrides, type UiMessages, type UiText } from '../lib/uiText.ts';

interface UiTextContext {
  locale: string;
  builtin: UiLocale;
  messages: UiMessages;
}

const LocaleContext = createContext<UiTextContext>({ locale: 'ko', builtin: 'ko', messages: UI_MESSAGES.ko });

export interface UiTextProviderProps {
  /** 화면 언어(BCP-47). 내장 사전은 ko · ja — 'ja-JP' 처럼 기본 언어가 같으면 그 사전, 아니면 fallback */
  locale: string;
  /** 내장 사전 위에 덮을 문구. 새 언어는 defineUiMessages 로 만든 사전 전체를 넘긴다 */
  messages?: UiMessageOverrides;
  /** 내장 사전이 없는 언어일 때 바탕으로 쓸 사전 (기본 ko) */
  fallback?: UiLocale;
  children: ReactNode;
}

export function UiTextProvider({ locale, messages, fallback = 'ko', children }: UiTextProviderProps) {
  const value = useMemo(() => ({ locale, builtin: builtinLocale(locale, fallback), messages: resolveUiText(locale, messages, fallback) }), [locale, messages, fallback]);
  return <LocaleContext value={value}>{children}</LocaleContext>;
}

/** 바탕이 된 내장 사전의 언어(ko · ja) — 앱이 자기 ko·ja 사전을 고를 때. 넘긴 언어 태그 그대로는 useUiLocaleTag */
export const useUiLocale = (): UiLocale => useContext(LocaleContext).builtin;
/** UiTextProvider 에 넘긴 언어 태그 그대로 (예: 'en-US') */
export const useUiLocaleTag = (): string => useContext(LocaleContext).locale;
export const useUiMessages = (): UiMessages => useContext(LocaleContext).messages;
export const useUiText = (): UiText => useContext(LocaleContext).messages.ui;
export const useLearnText = (): LearnText => useContext(LocaleContext).messages.learn;
