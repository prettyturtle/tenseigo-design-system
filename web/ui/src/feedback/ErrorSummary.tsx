'use client';
import { useEffect, useId, type MouseEvent } from 'react';
import { Link } from '../actions/Link.tsx';
import { cn } from '../lib/cn.ts';
import { focusTarget } from '../lib/focus.ts';
import { useMotionTokens } from '../lib/motion.ts';
import { fill } from '../lib/uiText.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';
import { InlineAlert } from './InlineAlert.tsx';

export interface ErrorSummaryItem {
  /** 고칠 칸의 id — TextField 등의 id 와 같은 값 (FieldFrame 의 라벨이 가리키는 요소) */
  id: string;
  /** 그 칸의 오류 문구 — 칸 아래 도움말 줄과 같은 말 */
  message: string;
}

export interface ErrorSummaryProps {
  errors: ErrorSummaryItem[];
  /** 제목. 기본은 사전의 「{n}개 항목을 확인해 주세요」 */
  title?: string;
  /** 제출할 때마다 바꾼다 — 열린 채 다시 제출해도 포커스를 다시 받고 주의 움직임을 한 번 더 한다 */
  focusKey?: string | number;
  /** 제목 단계 (기본 2) — 폼 제목이 h1 이면 2 */
  headingLevel?: 2 | 3;
  className?: string;
}

/**
 * 칸으로 포커스를 옮기고, 무엇을 고치라는지 보이게 라벨(없으면 칸)까지 화면을 맞춘다.
 * 포커스를 못 받는 요소(묶음)는 tabindex=-1 을 달아 받게 한다 — SkipLink 와 같은 방식.
 */
export function focusField(id: string, reduced: boolean) {
  const el = document.getElementById(id);
  if (!el) return;
  const labelledBy = el.getAttribute('aria-labelledby')?.split(' ')[0];
  const label = document.querySelector(`label[for="${CSS.escape(id)}"]`) ?? (labelledBy ? document.getElementById(labelledBy) : null);
  focusTarget(el, { scrollIntoView: label ?? el, reduced });
}

/**
 * 긴 폼 맨 위의 오류 모음(GOV.UK error summary). 제출이 막히면 나타나 스스로 포커스를 받아 제목과 목록을 읽히고,
 * 목록의 링크를 누르면 그 칸으로 포커스가 간다. 모양 · 움직임은 InlineAlert(danger) 그대로다.
 */
export function ErrorSummary({ errors, title: titleProp, focusKey, headingLevel = 2, className }: ErrorSummaryProps) {
  const t = useUiText();
  const m = useMotionTokens();
  const id = useId();
  const headId = `${id}-title`;
  const shown = errors.length > 0;
  const title = titleProp ?? fill(t.errorSummaryTitle, { n: errors.length });
  const Heading = headingLevel === 3 ? 'h3' : 'h2';

  useEffect(() => {
    if (shown) document.getElementById(id)?.focus();
  }, [shown, focusKey, id]);

  const go = (e: MouseEvent<HTMLAnchorElement>, field: string) => {
    if (!document.getElementById(field)) return;
    // 주소의 # 를 바꾸지 않는다 — 앱 라우터를 건드리지 않게 (SkipLink 와 같음)
    e.preventDefault();
    focusField(field, m.reduced);
  };
  return (
    // 늘 그려 두고 open 으로 여닫는다 — 닫혀 있다가 열릴 때 InlineAlert 의 오류 움직임 · 진동이 한 번 난다
    <InlineAlert tone="danger" open={shown} id={id} tabIndex={-1} aria-labelledby={headId} pulseKey={focusKey} className={cn('outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus', className)}>
      <Heading id={headId} className="text-label text-danger">
        {title}
      </Heading>
      <ul className="mt-2 flex flex-col gap-1">
        {errors.map((err) => (
          <li key={err.id}>
            <Link href={`#${err.id}`} onClick={(e) => go(e, err.id)} className="text-danger!">
              {err.message}
            </Link>
          </li>
        ))}
      </ul>
    </InlineAlert>
  );
}
