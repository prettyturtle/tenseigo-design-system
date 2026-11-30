'use client';
import { Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn.ts';
import { fill } from '../lib/uiText.ts';
import { HelpTip } from '../overlays/HelpTip.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { Badge } from './Badge.tsx';

export type AiLabelVariant = 'inline' | 'block';

export interface AiLabelProps {
  /** inline: 글 · 제목 옆의 작은 표시 + "?" 도움말 · block: 내용 맨 위의 머리 줄(설명을 글자로 보여 준다) */
  variant?: AiLabelVariant;
  /** 표시 글자. 기본은 사전의 「AI 생성」 */
  label?: string;
  /** 무엇을 AI 가 만들었는지 · 믿어도 되는지 한두 문장. 기본은 사전의 설명 */
  help?: ReactNode;
  className?: string;
}

/**
 * AI 가 만든 내용이라는 표시. Badge 와 HelpTip 을 묶은 것으로, 새 색 없이 soft 칠을 쓴다.
 * 표시는 내용과 같은 묶음 안(바로 앞 · 위)에 두어 읽기 프로그램도 내용과 함께 읽게 한다.
 */
export function AiLabel({ variant = 'inline', label: labelProp, help: helpProp, className }: AiLabelProps) {
  const t = useUiText();
  const label = labelProp ?? t.aiLabel;
  const help = helpProp ?? t.aiLabelHelp;
  if (variant === 'block') {
    return (
      <div className={cn('flex min-w-0 items-start gap-2 border-b border-border pb-3', className)}>
        <Badge tone="soft" icon={Sparkles}>
          {label}
        </Badge>
        <span className="min-w-0 flex-1 text-caption text-text-muted">{help}</span>
      </div>
    );
  }
  return (
    <span className={cn('inline-flex items-center gap-1 align-middle', className)}>
      <Badge tone="soft" icon={Sparkles}>
        {label}
      </Badge>
      <HelpTip label={fill(t.helpOf, { label })}>{help}</HelpTip>
    </span>
  );
}
