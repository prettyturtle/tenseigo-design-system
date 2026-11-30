'use client';
import { useId, type ButtonHTMLAttributes, type Ref } from 'react';
import { cn } from '../lib/cn.ts';
import { ChoiceShell, type ChoiceState } from './ChoiceCard.tsx';
import { useLearnText } from '../theme/UiTextProvider.tsx';
import { fill } from '../lib/uiText.ts';

export interface KanaCardProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'onSelect'> {
  /** 카드의 가나 (か · きゃ · っ …) */
  kana: string;
  /** 카드 번호 (1부터) — 왼쪽 위 작은 글자, 읽어 주는 이름에도 */
  index?: number;
  /** 기본 · 선택 · 정답 · 오답 · 흐림 — ChoiceCard 와 같다 */
  state?: ChoiceState;
  /** 읽어 주는 이름의 앞부분(화면 언어로) — 기본 "카드 2". 가나(일본어로 읽음)와 채점 결과(", 정답")는 늘 뒤에 붙는다 */
  label?: string;
  /** 누를 수 없는 그림 카드 — 「가나 보고 소리 고르기」의 문제 카드처럼 보여 주기만 할 때 */
  readonly?: boolean;
  onSelect?: () => void;
  ref?: Ref<HTMLButtonElement>;
}


/**
 * 가나 카드(かるた) — 「글자 놀이」에서 소리를 듣고 고르는 큰 가나 한 장. 칠·누름·흔들림·도장은 ChoiceCard 와 같고,
 * 모양만 세로로 긴 카드에 가나 하나를 가운데 크게 둔다. 크기는 부모 칸(보통 2열 격자)을 따른다
 */
export function KanaCard({ kana, index, state = 'idle', label, readonly = false, ...rest }: KanaCardProps) {
  const L = useLearnText();
  const resultName: Partial<Record<ChoiceState, string>> = { correct: L.correct, wrong: L.wrong };
  const prefix = label ?? (index != null ? fill(L.cardIndex, { n: index }) : '');
  // 읽어 주는 이름은 글자로 — 가나는 lang=ja 로 일본어 음성이 읽게 하고, 채점 결과는 늘 끝에
  const nameId = useId();
  const name = (
    <span id={nameId}>
      {prefix && <span className="sr-only">{prefix}, </span>}
      <span lang="ja" className="sr-only">
        {kana}
      </span>
      {resultName[state] && <span className="sr-only">, {resultName[state]}</span>}
    </span>
  );
  return (
    <ChoiceShell state={state} layout="card" markAt="corner" readonly={readonly} accessibleName={name} aria-labelledby={readonly ? nameId : undefined} {...rest}>
      {index != null && (
        <span aria-hidden className="absolute top-2 left-3 text-caption font-semibold text-text-muted">
          {index}
        </span>
      )}
      {/* 가나 한두 박은 크게, 낱말·문장(다섯 글자 넘음)은 한 단계 작게 — 카드 안에서 낱말 가운데가 끊기지 않게 */}
      <span aria-hidden lang="ja" className={cn('jp text-center', [...kana].length > 5 ? 'text-title' : 'text-display')}>
        {kana}
      </span>
    </ChoiceShell>
  );
}
