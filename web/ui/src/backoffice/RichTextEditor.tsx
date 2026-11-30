'use client';
import { Bold, Code, Heading, Italic, Link2, List, ListOrdered, Quote } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { IconButton } from '../actions/IconButton.tsx';
import { Link } from '../actions/Link.tsx';
import { Toolbar } from '../actions/Toolbar.tsx';
import { Prose } from '../data-display/Prose.tsx';
import type { LucideIcon } from '../icons/Icon.tsx';
import { useControllable } from '../inputs/hooks.ts';
import { FieldFrame, fieldBoxClass, type FieldStatus } from '../inputs/TextField.tsx';
import { cn } from '../lib/cn.ts';
import type { UiText } from '../lib/uiText.ts';
import { safeHref } from '../lib/url.ts';
import { Tabs } from '../navigation/Tabs.tsx';
import { useUiText } from '../theme/UiTextProvider.tsx';

// hako-debt: Markdown 부분 집합 + textarea, 표·이미지·동시 편집이 필요해지면 Tiptap/Lexical 검토

// ───── 읽기 — Markdown 부분 집합 → 나무 → React (HTML 문자열을 만들지 않아 글자는 늘 글자로 그려진다) ─────

export type MdInline =
  | { type: 'text'; text: string }
  | { type: 'strong'; children: MdInline[] }
  | { type: 'em'; children: MdInline[] }
  | { type: 'code'; text: string }
  | { type: 'link'; href: string; children: MdInline[] };

export type MdBlock =
  | { type: 'heading'; level: 1 | 2 | 3; children: MdInline[] }
  | { type: 'paragraph'; lines: MdInline[][] }
  | { type: 'list'; ordered: boolean; items: MdInline[][] }
  | { type: 'quote'; lines: MdInline[][] };

// 규칙은 lib/url 한 곳 — 이 자리는 옛 가져오기 경로를 위해 남긴다
export { safeHref };

const LINK = /\[([^\]]{1,500})\]\(([^)\s]{0,2048})\)/y;

/** 한 줄 안의 꾸밈 — **굵게** · *기울임*(_기울임_) · `코드` · [글자](주소). \ 뒤 글자는 그대로 */
export function parseInline(src: string): MdInline[] {
  const out: MdInline[] = [];
  let text = '';
  const flush = () => {
    if (text) out.push({ type: 'text', text });
    text = '';
  };
  let i = 0;
  while (i < src.length) {
    const ch = src[i]!;
    if (ch === '\\' && i + 1 < src.length) {
      text += src[i + 1];
      i += 2;
      continue;
    }
    if (ch === '`') {
      const end = src.indexOf('`', i + 1);
      if (end > i + 1) {
        flush();
        out.push({ type: 'code', text: src.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }
    if (src.startsWith('**', i)) {
      const end = src.indexOf('**', i + 2);
      if (end > i + 2) {
        flush();
        out.push({ type: 'strong', children: parseInline(src.slice(i + 2, end)) });
        i = end + 2;
        continue;
      }
    }
    if ((ch === '*' || ch === '_') && src[i + 1] !== ch) {
      const end = src.indexOf(ch, i + 1);
      if (end > i + 1) {
        flush();
        out.push({ type: 'em', children: parseInline(src.slice(i + 1, end)) });
        i = end + 1;
        continue;
      }
    }
    if (ch === '[') {
      // 길이를 묶어 [ 가 수만 개여도 자리마다 끝까지 훑지 않는다
      LINK.lastIndex = i;
      const m = LINK.exec(src);
      if (m) {
        const href = safeHref(m[2]!);
        if (href) {
          flush();
          out.push({ type: 'link', href, children: parseInline(m[1]!) });
        } else text += m[1];
        i += m[0].length;
        continue;
      }
    }
    text += ch;
    i++;
  }
  flush();
  return out;
}

const HEADING = /^(#{1,3})\s+(.*)$/;
const BULLET = /^[-*]\s+(.*)$/;
const NUMBERED = /^\d+[.)]\s+(.*)$/;
const QUOTE = /^>\s?(.*)$/;

/** 문단 나누기 — 제목(# ~ ###) · 글머리 목록(- ) · 번호 목록(1. ) · 인용(> ) · 문단. 빈 줄이 블록을 나눈다 */
export function parseMarkdown(src: string): MdBlock[] {
  const blocks: MdBlock[] = [];
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i++;
      continue;
    }
    const h = HEADING.exec(line);
    if (h) {
      blocks.push({ type: 'heading', level: h[1]!.length as 1 | 2 | 3, children: parseInline(h[2]!) });
      i++;
      continue;
    }
    const group = (re: RegExp) => {
      const got: MdInline[][] = [];
      for (let m; i < lines.length && (m = re.exec(lines[i]!)); i++) got.push(parseInline(m[1]!));
      return got;
    };
    if (BULLET.test(line)) blocks.push({ type: 'list', ordered: false, items: group(BULLET) });
    else if (NUMBERED.test(line)) blocks.push({ type: 'list', ordered: true, items: group(NUMBERED) });
    else if (QUOTE.test(line)) blocks.push({ type: 'quote', lines: group(QUOTE) });
    else {
      const para: MdInline[][] = [];
      for (; i < lines.length; i++) {
        const l = lines[i]!;
        if (!l.trim() || HEADING.test(l) || BULLET.test(l) || NUMBERED.test(l) || QUOTE.test(l)) break;
        para.push(parseInline(l));
      }
      blocks.push({ type: 'paragraph', lines: para });
    }
  }
  return blocks;
}

function renderInline(nodes: MdInline[]): ReactNode {
  return nodes.map((n, i) => {
    switch (n.type) {
      case 'text':
        return n.text;
      case 'strong':
        return <strong key={i}>{renderInline(n.children)}</strong>;
      case 'em':
        return <em key={i}>{renderInline(n.children)}</em>;
      case 'code':
        return <code key={i}>{n.text}</code>;
      case 'link':
        return (
          <Link key={i} href={n.href} external={!n.href.toLowerCase().startsWith('mailto:')}>
            {renderInline(n.children)}
          </Link>
        );
    }
  });
}

const withBreaks = (lines: MdInline[][]) => lines.map((l, i) => [i > 0 && <br key={`br${i}`} />, <span key={i}>{renderInline(l)}</span>]);

const headingTag = { 1: 'h3', 2: 'h4', 3: 'h5' } as const;
// 쪽 목차를 깨지 않게 h3 부터 쓰므로, 글자 크기만 Prose sm 의 h1 · h2 크기로 올린다 (h5 는 Prose 가 꾸미지 않아 직접 준다)
const headingClass = { 1: 'text-headline!', 2: 'text-body!', 3: 'mt-4 mb-1 font-semibold text-body text-balance' } as const;

/** Markdown 부분 집합을 React 로 그린다 — 꾸밈은 감싸는 Prose 가 맡는다. 글자는 React 가 이스케이프하므로 HTML·스크립트가 섞여도 글자로만 보인다 */
export function renderMarkdown(src: string): ReactNode {
  return parseMarkdown(src).map((b, i) => {
    switch (b.type) {
      case 'heading': {
        const H = headingTag[b.level];
        return (
          <H key={i} className={headingClass[b.level]}>
            {renderInline(b.children)}
          </H>
        );
      }
      case 'paragraph':
        return <p key={i}>{withBreaks(b.lines)}</p>;
      case 'list': {
        const L = b.ordered ? 'ol' : 'ul';
        return (
          <L key={i}>
            {b.items.map((it, k) => (
              <li key={k}>{renderInline(it)}</li>
            ))}
          </L>
        );
      }
      case 'quote':
        return (
          <blockquote key={i}>
            {withBreaks(b.lines)}
          </blockquote>
        );
    }
  });
}

// ───── 쓰기 — 고른 곳을 감싸거나 줄 앞에 표시를 넣는다 ─────

export type MdFormat = 'bold' | 'italic' | 'heading' | 'bullet' | 'numbered' | 'link' | 'code' | 'quote';

export interface MdEdit {
  value: string;
  /** 바뀐 뒤 고를 곳 */
  start: number;
  end: number;
}

const WRAP: Partial<Record<MdFormat, string>> = { bold: '**', italic: '*', code: '`' };
const PREFIX: Partial<Record<MdFormat, { add: (n: number) => string; has: RegExp }>> = {
  heading: { add: () => '## ', has: /^#{1,3}\s+/ },
  bullet: { add: () => '- ', has: /^[-*]\s+/ },
  numbered: { add: (n) => `${n}. `, has: /^\d+[.)]\s+/ },
  quote: { add: () => '> ', has: /^>\s?/ },
};

/** 꾸밈 하나를 적용한 결과. 이미 같은 꾸밈이면 벗긴다 (굵게 · 기울임 · 코드 · 줄 앞 표시) */
export function applyFormat(value: string, start: number, end: number, format: MdFormat): MdEdit {
  const sel = value.slice(start, end);
  const mark = WRAP[format];
  if (mark) {
    const before = value.slice(start - mark.length, start);
    const after = value.slice(end, end + mark.length);
    // 굵게(**) 안의 * 를 기울임 표시로 잘못 읽지 않게, 기울임은 바로 앞뒤가 * 가 아닐 때만 벗긴다
    const lone = mark !== '*' || (value[start - 2] !== '*' && value[end + 1] !== '*');
    if (before === mark && after === mark && lone) {
      return { value: value.slice(0, start - mark.length) + sel + value.slice(end + mark.length), start: start - mark.length, end: end - mark.length };
    }
    return { value: value.slice(0, start) + mark + sel + mark + value.slice(end), start: start + mark.length, end: end + mark.length };
  }
  if (format === 'link') {
    const url = 'https://';
    const text = `[${sel}](${url})`;
    const next = value.slice(0, start) + text + value.slice(end);
    // 글자를 골랐으면 주소 자리를, 아니면 글자 자리를 고른다
    return sel ? { value: next, start: start + sel.length + 3, end: start + sel.length + 3 + url.length } : { value: next, start: start + 1, end: start + 1 };
  }
  const p = PREFIX[format]!;
  const lineStart = value.lastIndexOf('\n', start - 1) + 1;
  const nl = value.indexOf('\n', Math.max(end - (end > start && value[end - 1] === '\n' ? 1 : 0), start));
  const lineEnd = nl === -1 ? value.length : nl;
  const lines = value.slice(lineStart, lineEnd).split('\n');
  const all = lines.every((l) => p.has.test(l));
  const strip = (l: string) => l.replace(/^#{1,3}\s+|^[-*]\s+|^\d+[.)]\s+|^>\s?/, '');
  const changed = lines.map((l, i) => (all ? l.replace(p.has, '') : p.add(i + 1) + strip(l))).join('\n');
  const next = value.slice(0, lineStart) + changed + value.slice(lineEnd);
  if (start === end) {
    const caret = Math.max(lineStart, start + (changed.split('\n')[0]!.length - lines[0]!.length));
    return { value: next, start: caret, end: caret };
  }
  return { value: next, start: lineStart, end: lineStart + changed.length };
}

/** 단축키 — ⌘B · ⌘I · ⌘K (Windows·Linux 는 Ctrl) */
export function shortcutFormat(e: { key: string; metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }): MdFormat | null {
  if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return null;
  const k = e.key.toLowerCase();
  return k === 'b' ? 'bold' : k === 'i' ? 'italic' : k === 'k' ? 'link' : null;
}

// ───── 부품 ─────

const TOOLS: { format: MdFormat; icon: LucideIcon; text: keyof UiText; keys?: string }[] = [
  { format: 'bold', icon: Bold, text: 'mdBold', keys: 'Meta+B Control+B' },
  { format: 'italic', icon: Italic, text: 'mdItalic', keys: 'Meta+I Control+I' },
  { format: 'heading', icon: Heading, text: 'mdHeading' },
  { format: 'bullet', icon: List, text: 'mdBullet' },
  { format: 'numbered', icon: ListOrdered, text: 'mdNumbered' },
  { format: 'quote', icon: Quote, text: 'mdQuote' },
  { format: 'code', icon: Code, text: 'mdCode' },
  { format: 'link', icon: Link2, text: 'mdLink', keys: 'Meta+K Control+K' },
];

/** 서식 단추 줄 — 공유 도구 막대(Tab 으로는 한 번만 들어오고, 안에서는 ←→ · Home · End) */
function FormatToolbar({ label, disabled, onFormat }: { label: string; disabled?: boolean; onFormat: (f: MdFormat) => void }) {
  const t = useUiText();
  return (
    <Toolbar label={label}>
      {TOOLS.map((tool, i) => (
        <IconButton
          key={tool.format}
          label={t[tool.text] as string}
          icon={tool.icon}
          size="sm"
          disabled={disabled}
          // 서버 그림부터 탭 멈춤은 첫 단추 하나 — 그 뒤로는 Toolbar 가 마지막으로 머문 단추로 옮긴다
          tabIndex={i === 0 ? 0 : -1}
          aria-keyshortcuts={tool.keys}
          // 단추를 눌러도 글 칸의 고른 곳이 풀리지 않게 포커스를 옮기지 않는다
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => onFormat(tool.format)}
        />
      ))}
    </Toolbar>
  );
}

export interface RichTextEditorProps {
  label: string;
  hideLabel?: boolean;
  /** Markdown 글 (제어) */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  help?: ReactNode;
  status?: FieldStatus;
  /** tabs = 편집 · 미리보기를 탭으로 바꿔 본다(기본) · split = 나란히 */
  view?: 'tabs' | 'split';
  /** 글 칸 처음 줄 수 */
  rows?: number;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
}

/**
 * 가벼운 서식 편집기 — 글 칸에 Markdown 부분 집합(굵게 · 기울임 · 제목 · 목록 · 링크 · 코드 · 인용)을 쓰고, 서식 단추와 ⌘B · ⌘I · ⌘K 로 넣는다.
 * 미리보기는 HTML 을 끼워 넣지 않고 React 로 그려 스크립트가 섞여도 글자로만 보인다. 링크는 http · https · mailto 만.
 */
export function RichTextEditor({ label, hideLabel, value: valueProp, defaultValue = '', onValueChange, placeholder, help, status = 'default', view = 'tabs', rows = 8, disabled, name, id, className }: RichTextEditorProps) {
  const t = useUiText();
  const auto = useId();
  const inputId = id ?? `${auto}-input`;
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const area = useRef<HTMLTextAreaElement>(null);
  const pendingSel = useRef<[number, number] | null>(null);

  useLayoutEffect(() => {
    const s = pendingSel.current;
    if (!s || !area.current) return;
    pendingSel.current = null;
    area.current.focus({ preventScroll: true });
    area.current.setSelectionRange(s[0], s[1]);
  }, [value]);

  const format = (f: MdFormat) => {
    const el = area.current;
    if (!el || disabled) return;
    const r = applyFormat(el.value, el.selectionStart, el.selectionEnd, f);
    // 바뀐 부분만 insertText 로 넣으면 브라우저 되돌리기(⌘Z)가 이어진다. 안 되는 브라우저는 값을 바로 바꾼다
    let p = 0;
    while (p < el.value.length && p < r.value.length && el.value[p] === r.value[p]) p++;
    let s = 0;
    while (s < el.value.length - p && s < r.value.length - p && el.value[el.value.length - 1 - s] === r.value[r.value.length - 1 - s]) s++;
    el.focus({ preventScroll: true });
    el.setSelectionRange(p, el.value.length - s);
    const inserted = typeof document.execCommand === 'function' && document.execCommand('insertText', false, r.value.slice(p, r.value.length - s));
    if (inserted && el.value === r.value) {
      el.setSelectionRange(r.start, r.end);
      if (el.value !== value) setValue(el.value);
      return;
    }
    pendingSel.current = [r.start, r.end];
    setValue(r.value);
  };

  const showWrite = view === 'split' || tab === 'write';
  const showPreview = view === 'split' || tab === 'preview';
  // 미리보기는 글 칸 높이 안에서 굴린다 — 탭을 바꾸거나 글이 늘어도 아래가 들썩이지 않는다(나란히 보기에서 위아래로 쌓일 때도 같은 높이)
  const preview = (
    <div className={cn('relative min-w-0', view === 'tabs' && '[grid-area:1/1]', !showPreview && 'invisible')} style={{ minHeight: `calc(${rows} * var(--text-field-area-line-height) + var(--spacing) * 6)` }}>
      <Prose size="sm" measure={false} aria-label={t.mdPreview} role="region" tabIndex={showPreview ? 0 : -1} className="absolute inset-0 overflow-y-auto rounded-sm -outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus px-(--text-field-padding-x) py-3">
        {showPreview && (value.trim() ? renderMarkdown(value) : <p className="text-text-subtle">{t.mdEmpty}</p>)}
      </Prose>
    </div>
  );

  return (
    <FieldFrame label={label} hideLabel={hideLabel} htmlFor={inputId} labelId={`${auto}-label`} helpId={`${auto}-help`} help={help} status={status} disabled={disabled} className={className}>
      <div className={fieldBoxClass({ status, disabled, autoHeight: true, inner: 'p-0' })}>
        <div className="@container flex w-full min-w-0 flex-col self-stretch">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-border px-2 py-1">
            {/* 미리보기 탭에서도 자리는 남긴다 — 단추 줄이 두 줄로 접힌 좁은 칸에서 탭을 바꿔도 높이가 그대로 */}
            <div className={cn('min-w-0', !showWrite && 'invisible')}>
              <FormatToolbar label={t.mdToolbar} disabled={disabled} onFormat={format} />
            </div>
            {view === 'tabs' && (
              <Tabs
                variant="soft"
                label={t.mdView}
                value={tab}
                onChange={(v) => setTab(v as 'write' | 'preview')}
                items={[
                  { id: 'write', label: t.mdWrite },
                  { id: 'preview', label: t.mdPreview },
                ]}
              />
            )}
          </div>
          <div className={cn('grid min-w-0', view === 'split' && 'grid-cols-1 @xl:grid-cols-2 @xl:divide-x divide-border')}>
            {/* 미리보기 탭에서도 글 칸은 같은 자리에 숨겨 둔다 — 라벨이 가리킬 곳 · 되돌리기 기록 · 높이가 그대로 */}
            <textarea
                ref={area}
                id={inputId}
                name={name}
                rows={rows}
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                aria-invalid={status === 'error' || undefined}
                aria-describedby={`${auto}-help`}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => {
                  const f = shortcutFormat(e);
                  if (!f) return;
                  e.preventDefault();
                  format(f);
                }}
                className={cn('block w-full min-w-0 resize-y bg-transparent px-(--text-field-padding-x) py-3 font-mono text-body leading-(--text-field-area-line-height) text-text outline-none placeholder:text-text-subtle disabled:cursor-not-allowed', view === 'tabs' && '[grid-area:1/1]', !showWrite && 'invisible')}
              />
            {preview}
          </div>
        </div>
      </div>
    </FieldFrame>
  );
}
