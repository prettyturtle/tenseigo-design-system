import { useState } from 'react';
import { Tabs } from '@tenseigo/ui/navigation/Tabs';
import { cn } from '@tenseigo/ui/lib/cn';
import { lineCount } from '@tenseigo/ui/lib/highlight';
import { CodeBlock } from './CodeBlock.tsx';
import { setCodeLang, useCodeLang, type CodeLangId } from './codeLang.ts';

export interface CodeTab {
  /** 웹·SwiftUI·Compose 셋 중 하나면 사이트 전체에서 고른 언어를 따른다 */
  id?: CodeLangId;
  /** 탭 이름 — 예: 웹 (React · Tailwind), SwiftUI, Compose */
  label: string;
  /** 문법 색 언어 — tsx, css, swift, kotlin … */
  lang: string;
  code: string;
}

/** 예제 코드 — 웹만 있으면 문자열, 앱 코드까지 있으면 언어별로 */
export interface ExampleCode {
  web: string;
  swift?: string;
  kotlin?: string;
}

export function toTabs(code: ExampleCode): CodeTab[] {
  const tabs: CodeTab[] = [{ id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: code.web }];
  if (code.swift) tabs.push({ id: 'swift', label: 'SwiftUI', lang: 'swift', code: code.swift });
  if (code.kotlin) tabs.push({ id: 'kotlin', label: 'Compose', lang: 'kotlin', code: code.kotlin });
  return tabs;
}

/** 같은 내용을 여러 언어로 보여 줄 때 — 언어마다 탭 하나, 탭마다 제 문법 색과 복사 버튼. */
export function CodeTabs({ items, label = '코드 언어', embedded = false }: { items: CodeTab[]; label?: string; embedded?: boolean }) {
  const chosen = useCodeLang();
  // 언어 탭은 페이지의 모든 예제가 한꺼번에 바뀌므로 가장 긴 탭 높이로 고정해 아래가 들썩이지 않게 한다.
  // 언어가 아닌 탭(npm · pnpm, 일반 · 관리 화면 등)은 하나씩만 바뀌므로 고른 코드 높이만 쓴다 — 짧은 탭 아래가 비지 않게
  const langTabs = items.every((t) => t.id);
  const minLines = langTabs ? Math.max(...items.map((t) => lineCount(t.code.trim()))) : undefined;
  const ids = items.map((t, i) => t.id ?? `tab-${i}`);
  // 언어 탭이 아닌 칸(npm · pnpm, 일반 · 관리 화면 등)은 사이트 전체 언어와 따로 이 칸 안에서만 기억한다
  const [own, setOwn] = useState(ids[0]);
  const value = ids.includes(chosen) ? chosen : own;
  return (
    <div className={cn(embedded && 'border-t border-border bg-surface-2 pt-2')}>
      <Tabs
        label={label}
        variant="soft"
        panelHeight={langTabs ? 'tallest' : 'selected'}
        value={value}
        onChange={(id) => {
          if (id === 'web' || id === 'swift' || id === 'kotlin') setCodeLang(id);
          else setOwn(id);
        }}
        className={cn(embedded && 'px-2')}
        items={items.map((t, i) => ({
          id: ids[i]!,
          label: t.label,
          content: (
            <CodeBlock code={t.code} lang={t.lang} minLines={minLines} className={embedded ? 'rounded-none' : 'mt-3'} />
          ),
        }))}
      />
    </div>
  );
}
