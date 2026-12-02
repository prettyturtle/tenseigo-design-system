'use client';
import type { ReactNode } from 'react';
import type { LucideIcon } from '../icons/Icon.tsx';
import { editMasked, groupDigits, toHalfWidthDigits, type DigitMask } from './mask.ts';
import { TextField, type FieldStatus } from './TextField.tsx';

/** 숫자만 — 전각 숫자(일본어 입력기)는 반각으로, +82 는 0 으로 */
const allDigits = (s: string) => {
  const t = toHalfWidthDigits(s.trim());
  const d = t.replace(/\D/g, '');
  return t.startsWith('+82') ? `0${d.slice(2).replace(/^0/, '')}` : d;
};

const phoneMax = (d: string) => (d.startsWith('050') ? 12 : 11);

/** 숫자만 남긴다. +82 는 0 으로 바꾸고, 11자리(050 은 12자리)를 넘으면 자른다 */
export function phoneDigits(s: string): string {
  const d = allDigits(s);
  return d.slice(0, phoneMax(d));
}

/** 한국 전화번호 모양 — 010-1234-5678 · 02-123-4567 · 031-1234-5678 · 1588-1234 · 0507-1234-5678. 치는 중에도 있는 자리까지 하이픈을 넣는다 */
export function formatKrPhone(s: string): string {
  const d = phoneDigits(s);
  if (/^1[5-9]/.test(d)) return groupDigits(d, [4, 4]);
  if (d.startsWith('02')) return groupDigits(d, d.length <= 9 ? [2, 3, 4] : [2, 4, 4]);
  if (d.startsWith('050')) return groupDigits(d, d.length <= 11 ? [4, 3, 4] : [4, 4, 4]);
  if (d.startsWith('010')) return groupDigits(d, [3, 4, 4]);
  if (d.startsWith('0')) return groupDigits(d, d.length <= 10 ? [3, 3, 4] : [3, 4, 4]);
  return d;
}

/** 걸 수 있는 한국 전화번호인가 — 하이픈은 있어도 없어도 된다. mobileOnly 면 휴대폰(010 · 011 · 016~019)만 */
export function isValidKrPhone(s: string, { mobileOnly = false }: { mobileOnly?: boolean } = {}): boolean {
  // 자르지 않고 본다 — 자리 수가 넘치면 틀린 번호다
  const d = allDigits(s);
  if (/^010\d{8}$/.test(d) || /^01[16-9]\d{7,8}$/.test(d)) return true;
  if (mobileOnly) return false;
  return (
    /^02\d{7,8}$/.test(d) ||
    // 지역 번호(경기·강원·충청·경상·전라·제주)
    /^0(3[1-3]|4[1-4]|5[1-5]|6[1-4])\d{7,8}$/.test(d) ||
    /^070\d{8}$/.test(d) ||
    /^050\d{8,9}$/.test(d) ||
    // 대표 번호 (1588 · 1600 · 1899 …)
    /^1[5-9]\d{6}$/.test(d)
  );
}

/** 한국 전화번호 형식 — TextField 의 mask 로 넘긴다 */
export const krPhoneMask: DigitMask = { format: formatKrPhone, digits: phoneDigits, maxLength: phoneMax };

/** 입력칸이 바뀐 뒤의 숫자 · 모양 · 커서 자리 (forward 는 Delete 키). 계산은 TextField mask 와 같은 editMasked */
export function editKrPhone(prevDigits: string, raw: string, caret: number, forward = false): { digits: string; formatted: string; caret: number } {
  return editMasked(krPhoneMask, prevDigits, raw, caret, forward);
}

export interface PhoneFieldProps {
  label: string;
  /** 숫자만 (01012345678) */
  value?: string;
  defaultValue?: string;
  /** 숫자만 + 하이픈을 넣은 모양 */
  onValueChange?: (digits: string, formatted: string) => void;
  placeholder?: string;
  help?: ReactNode;
  reserveHelp?: boolean;
  status?: FieldStatus;
  hideLabel?: boolean;
  leadingIcon?: LucideIcon;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** 폼에는 숫자만 보낸다 (숨은 칸) */
  name?: string;
  id?: string;
  autoFocus?: boolean;
  focusVisual?: boolean;
  labelHelp?: ReactNode;
  className?: string;
}

/**
 * 전화번호 칸 — TextField 위에 한국 번호 모양(010-1234-5678 · 02-123-4567 · 031-…)을 치는 대로 입힌다. 값은 숫자만 주고받는다.
 * 숫자 키패드(inputMode=tel)와 기기 자동 채우기(tel-national)를 켠다. 검사는 isValidKrPhone 으로 부모가 하고 status 로 알린다.
 */
export function PhoneField({ value, defaultValue = '', onValueChange, ...field }: PhoneFieldProps) {
  return (
    <TextField
      {...field}
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      mask={krPhoneMask}
      value={value}
      defaultValue={phoneDigits(defaultValue)}
      onValueChange={onValueChange && ((d) => onValueChange(d, formatKrPhone(d)))}
    />
  );
}
