'use client';
import { WrapText } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CopyButton } from '../actions/CopyButton.tsx';
import { IconButton } from '../actions/IconButton.tsx';
import { cn } from '../lib/cn.ts';
import { plainLines, type CodeLines, type CodeToken, type Highlighter } from '../lib/highlight.ts';
import { useUiText } from '../theme/UiTextProvider.tsx';

/** 기록 줄의 수준 — error · warning 은 줄 바탕을 옅게 칠하고, debug 는 글자를 흐리게 한다 (색만으로 알리지 않게 줄 글에도 수준을 적는다) */
export type CodeLineLevel = 'debug' | 'info' | 'warning' | 'error';

const levelClass: Record<CodeLineLevel, string | undefined> = {
  debug: 'text-text-subtle',
  info: undefined,
  warning: 'bg-warning-soft',
  error: 'bg-danger-soft',
};

export interface CodeBlockProps {
  /** 보여 줄 코드 — 앞뒤 공백도 그대로 그린다 */
  code: string;
  /** 문법 색 언어 (tsx, css, swift …). 오른쪽 위 언어 표시에도 쓴다 */
  lang?: string;
  /** 언어 표시 글자 — 기본은 lang 그대로 */
  langLabel?: string;
  /** 미리 칠한 줄 (서버에서 칠해 넘기면 첫 그림부터 색이 있다). 주면 highlight 보다 이긴다 */
  tokens?: CodeLines | null;
  /** 화면이 뜬 뒤 칠할 엔진. 색은 늦게 도착해도 글자 폭·줄 수가 같아서 자리가 움직이지 않는다 */
  highlight?: Highlighter;
  /** 줄 번호 — 복사·선택에는 들어가지 않는다 */
  lineNumbers?: boolean;
  /** 줄 바꿈 버튼을 보인다 */
  wrapToggle?: boolean;
  /** 처음부터 긴 줄을 칸 너비에서 바꾼다 */
  defaultWrap?: boolean;
  /** 기본 복사 버튼(CopyButton) 대신 둘 버튼. null 이면 복사 버튼이 없다 */
  copyButton?: ReactNode;
  /** 탭으로 바꿔 끼울 때 높이가 출렁이지 않도록 잡아 둘 최소 줄 수 */
  minLines?: number;
  /**
   * 기록 보기 — 새 줄이 붙으면 맨 아래로 따라간다. 사용자가 위로 굴려 읽는 중이면 멈추고, 다시 맨 아래로 내리면 이어서 따라간다.
   * 코드 칸에 높이(classNames.box 의 max-h-*)를 줄 때 쓴다. 칸이 키보드로 굴러가도록 Tab 멈춤이 된다
   */
  follow?: boolean;
  /** 줄마다 수준 (기록 보기) — 줄 글과 번호(0부터)를 받아 수준을 돌려준다 */
  lineLevel?: (line: string, index: number) => CodeLineLevel | undefined;
  /** 부분 겉모양 바꾸기 — box(코드 칸 높이), text(코드 글자), label(언어 표시 글자)의 기본 클래스를 갈아 끼운다 */
  classNames?: { box?: string; text?: string; label?: string };
  className?: string;
}

function Tokens({ line }: { line: CodeToken[] }) {
  return line.map((t, j) => (
    <span key={j} style={t.htmlStyle as CSSProperties}>
      {t.content}
    </span>
  ));
}

/**
 * 코드 조각 — 문법 색 · 언어 표시 · 복사 버튼, 원하면 줄 번호와 줄 바꿈 버튼. 가로로 넘치면 코드 칸 안에서만 굴러간다.
 * 색칠 엔진은 부품에 들어 있지 않다 — tokens(미리 칠한 줄)나 highlight(엔진)를 넘긴다.
 */
export function CodeBlock({
  code,
  lang,
  langLabel,
  tokens,
  highlight,
  lineNumbers = false,
  wrapToggle = false,
  defaultWrap = false,
  copyButton,
  minLines,
  follow = false,
  lineLevel,
  classNames,
  className,
}: CodeBlockProps) {
  const t = useUiText();
  const [wrap, setWrap] = useState(defaultWrap);
  const box = useRef<HTMLPreElement>(null);
  // 맨 아래에 붙어 있는지 — 굴릴 때만 바뀌므로 다시 그리지 않게 ref 로 둔다
  const stuck = useRef(true);
  useLayoutEffect(() => {
    const el = box.current;
    if (follow && el && stuck.current) el.scrollTop = el.scrollHeight;
  }, [follow, code]);
  const [painted, setPainted] = useState<CodeLines | null>(null);
  useEffect(() => {
    if (!highlight || !lang) return;
    let live = true;
    setPainted(null);
    highlight(code, lang).then((v) => live && setPainted(v), () => {});
    return () => {
      live = false;
    };
  }, [code, lang, highlight]);
  const lines = tokens ?? painted;
  const digits = lineNumbers ? String(code.split('\n').length).length : 0;
  const rawLines = lineLevel ? code.split('\n') : [];
  const level = (i: number) => (lineLevel ? levelClass[lineLevel(rawLines[i] ?? '', i) ?? 'info'] : undefined);

  return (
    // 코드와 라벨·버튼을 나란히 둔다 — 버튼이 코드 위에 겹치지 않고, 가로 스크롤은 코드 칸 안에서만 생긴다
    <div className={cn('flex min-w-0 items-start rounded-lg bg-surface-2', className)}>
      <pre
        {...(follow
          ? {
              ref: box,
              tabIndex: 0,
              onScroll: () => {
                const el = box.current;
                // 한 줄(약 16px)보다 덜 남았으면 맨 아래로 본다
                if (el) stuck.current = el.scrollHeight - el.scrollTop - el.clientHeight < 16;
              },
            }
          : {})}
        style={minLines ? { minHeight: `calc(${minLines} * 1lh + 2rem)` } : undefined}
        className={cn(
          classNames?.box,
          'min-w-0 flex-1 overflow-auto py-4 pl-4 font-mono',
          classNames?.text ?? 'text-caption',
          'tracking-normal text-text',
          wrap && 'whitespace-pre-wrap wrap-anywhere',
          follow && 'rounded-lg outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus',
        )}
      >
        <code className="code-hl">
          {lineNumbers || lineLevel
            ? (lines ?? plainLines(code)).map((line, i) => (
                <span key={i} className={cn('flex', lineLevel && 'min-h-lh', level(i))}>
                  {/* 번호는 읽어 주지도, 끌어 고르지도 않는다 — 복사한 코드에 섞이지 않게 */}
                  {lineNumbers && (
                    <span aria-hidden className="me-4 shrink-0 text-right text-text-subtle tabular-nums select-none" style={{ minWidth: `${digits}ch` }}>
                      {i + 1}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <Tokens line={line} />
                  </span>
                </span>
              ))
            : lines
              ? lines.map((line, i) => (
                  <span key={i}>
                    <Tokens line={line} />
                    {i < lines.length - 1 ? '\n' : null}
                  </span>
                ))
              : code}
        </code>
      </pre>
      <div className="flex shrink-0 items-center gap-1 py-2 pr-2 pl-1">
        {lang && <span className={cn('font-mono', classNames?.label ?? 'text-caption', 'text-text-subtle select-none max-sm:hidden')}>{langLabel ?? lang}</span>}
        {wrapToggle && <IconButton label={t.codeWrap} icon={WrapText} size="sm" pressed={wrap} onPressedChange={setWrap} />}
        {copyButton === undefined ? <CopyButton text={code} label={t.codeCopy} size="sm" /> : copyButton}
      </div>
    </div>
  );
}
