'use client';
import { Languages } from 'lucide-react';
import { IconButton } from '../actions/IconButton.tsx';
import { fill } from '../lib/uiText.ts';
import { Menu } from '../overlays/Menu.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Select } from './Select.tsx';

export interface LanguageOption {
  /** BCP 47 언어 태그 (ko · ja · en · zh-TW …) — 고르면 이 값이 나간다 */
  locale: string;
  /** 그 언어 자신의 이름 (日本語 · English) */
  name: string;
}

/**
 * 언어 이름은 화면 언어로 옮기지 않고 그 언어 자신의 말로 쓴다 — 지금 화면 글을 못 읽는 사람도 자기 언어를 찾을 수 있게.
 * 그래서 문구 사전이 아니라 여기에 둔다. 표에 없는 언어는 LanguageOption 으로 이름을 넘긴다.
 */
export const NATIVE_LANGUAGE_NAMES: Readonly<Record<string, string>> = { ko: '한국어', ja: '日本語', en: 'English' };

/** 언어 태그 · 이름 짝 목록. 문자열만 주면 NATIVE_LANGUAGE_NAMES 에서 이름을 찾고, 없으면 태그를 그대로 이름으로 */
export function languageOptions(list: readonly (string | LanguageOption)[]): LanguageOption[] {
  return list.map((l) => (typeof l === 'string' ? { locale: l, name: NATIVE_LANGUAGE_NAMES[l] ?? l } : l));
}

export type LanguageSelectVariant = 'compact' | 'field';

export interface LanguageSelectProps {
  /** 지금 언어 태그 */
  value: string;
  /** 고른 언어 태그를 넘긴다. 저장(쿠키 · 계정 설정)과 화면 언어 바꾸기는 부르는 쪽이 한다 */
  onValueChange: (locale: string) => void;
  /** 고를 수 있는 언어. 기본은 내장 사전이 있는 ko · ja */
  languages?: readonly (string | LanguageOption)[];
  /** compact: 위 막대의 아이콘 버튼 + 메뉴 · field: 설정 화면의 Select 칸 */
  variant?: LanguageSelectVariant;
  /** 칸 이름 · 메뉴 이름. 기본은 사전의 「화면 언어」 */
  label?: string;
  /** field 에서 라벨을 눈에서만 숨긴다 */
  hideLabel?: boolean;
  disabled?: boolean;
  className?: string;
}

const DEFAULT_LANGUAGES = ['ko', 'ja'] as const;

/**
 * 화면 언어 고르기. 아무것도 저장하지 않고 고른 언어 태그만 넘긴다 — 저장 · 화면 언어 적용은 앱이 한다.
 * compact 는 IconButton + Menu(고른 언어에 체크), field 는 Select 그대로다.
 */
export function LanguageSelect({ value, onValueChange, languages = DEFAULT_LANGUAGES, variant = 'compact', label: labelProp, hideLabel, disabled, className }: LanguageSelectProps) {
  const t = useUiText();
  const label = labelProp ?? t.languageLabel;
  const options = languageOptions(languages);
  const current = options.find((o) => o.locale === value)?.name ?? value;
  if (variant === 'field') {
    return (
      <Select
        label={label}
        hideLabel={hideLabel}
        disabled={disabled}
        className={className}
        options={options.map((o) => ({ value: o.locale, label: o.name, lang: o.locale }))}
        value={value}
        onValueChange={onValueChange}
      />
    );
  }
  return (
    <Menu
      label={label}
      items={options.map((o) => ({ value: o.locale, label: o.name, lang: o.locale }))}
      selectedValue={value}
      onSelect={onValueChange}
      trigger={(p) => <IconButton {...p} label={fill(t.languageOf, { name: current })} icon={Languages} disabled={disabled} className={className} />}
    />
  );
}
