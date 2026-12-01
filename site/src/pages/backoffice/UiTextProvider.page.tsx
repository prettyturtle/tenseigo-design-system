import { DataTable } from '@tenseigo/ui/backoffice/DataTable';
import { StatusBadge } from '@tenseigo/ui/backoffice/StatusBadge';
import { Spinner } from '@tenseigo/ui/feedback/Spinner';
import { DatePicker } from '@tenseigo/ui/inputs/DatePicker';
import { Select } from '@tenseigo/ui/inputs/Select';
import { LEARN_TEXT, STAMP_TEXT, STATUS_TEXT, UI_TEXT, type UiLocale, type UiMessageOverrides } from '@tenseigo/ui/lib/uiText';
import { Pagination } from '@tenseigo/ui/navigation/Pagination';
import { UiTextProvider } from '@tenseigo/ui/theme/UiTextProvider';
import { useState } from 'react';
import { CodeTabs, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'UiTextProvider',
  category: 'backoffice',
  order: 40,
  description: '공유 부품 기본 문구의 화면 언어. 한국어와 일본어 사전이 들어 있고, 다른 언어는 messages 로 넣습니다. 감싸면 닫기 · 취소 · 쪽 이동 · 빈 표 같은 기본 글자가 그 언어로 바뀝니다. 부품에 넘긴 문구는 그대로이고, 감싸지 않으면 한국어입니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'locale', type: 'string', required: true, description: "화면 언어(BCP-47). 'ja-JP' 처럼 기본 언어가 ko · ja 면 그 사전을 쓰고, 그 밖의 언어는 fallback 사전 위에 messages 를 덮는다. 백오피스는 계정의 화면 언어(ui_locale)를 넘긴다" },
  { name: 'messages', type: 'UiMessageOverrides', description: '사전 위에 덮을 문구 — { ui, learn, status, stamps } 마다 바꿀 키만. 새 언어는 defineUiMessages 로 만든 사전 전체를 넘긴다' },
  { name: 'fallback', type: "'ko' | 'ja'", default: "'ko'", description: '내장 사전이 없는 언어일 때 바탕으로 쓸 사전' },
  { name: 'children', type: 'ReactNode', required: true, description: '이 언어로 그릴 부분' },
];

/** 이름에 한국어가 박힌 도우미 — 예전 코드와 맞추려고 남겼고, 화면 언어를 따르지 않는다 */
const KOREAN_ONLY = [
  'STATUS_LABEL — 한국어 상태 이름 (STATUS_TEXT.ko 와 같습니다)',
  'DEFAULT_PRESETS — DateRangePicker 의 한국어 빠른 선택. presets 를 넘기지 않으면 부품은 화면 언어로 고릅니다',
  'formatKoreanDate — 한국어 날짜 글자. 다른 언어는 formatDate(date, text)',
  'HEAT_LEVEL_LABELS — 학습 기록 달력의 단계 이름을 한국어로 고정한 예전 상수. 부품은 사전 키 heatLevel0–3 을 쓰고, 화면 언어를 따르려면 heatLevelLabels(useUiText())',
];

/** 내장 사전이 없는 언어 — 바꿀 키만 넘기면 나머지는 fallback 사전(한국어) 글자입니다 */
const ENGLISH_PART: UiMessageOverrides = { ui: { ok: 'OK', cancel: 'Cancel', select: 'Select…', noRows: 'No matching rows', count: '{n} rows' } };
/** 요일 이름과 날짜 틀도 사전에 있다 — 코드를 고치지 않고 날짜 글자가 바뀐다 */
const ENGLISH_DATES: UiMessageOverrides = { ui: { weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], dateFull: '{w}, {m}/{d}/{y}', yearMonth: '{m}/{y}', prevMonth: 'Previous month', nextMonth: 'Next month', datePlaceholder: 'Pick a date' } };

/** 같은 부품을 두 언어로 나란히 — 바꿔 누르는 대신 함께 보여 준다(누를 때 화면이 들썩이지 않게) */
function Side({ locale }: { locale: UiLocale }) {
  const [page, setPage] = useState(2);
  return (
    <UiTextProvider locale={locale}>
      <div className="flex min-w-0 flex-col gap-3" lang={locale}>
        <p className="text-caption font-semibold text-text-muted">{locale === 'ja' ? '日本語' : '한국어'}</p>
        <Select label={locale === 'ja' ? '担当者' : '검수자'} options={[{ value: 'a', label: '森川 葵' }]} />
        <div className="flex flex-wrap items-center gap-3">
          <Spinner />
          <StatusBadge status="native_review" locale={locale} fit />
          <StatusBadge status="ready" locale={locale} fit />
        </div>
        <Pagination page={page} pageCount={5} onChange={setPage} />
        <DataTable label={locale === 'ja' ? 'シーン' : '장면'} rows={[] as { id: string }[]} rowId={(r) => r.id} columns={[{ key: 'id', header: 'ID' }]} height={140} />
      </div>
    </UiTextProvider>
  );
}

function EnglishDemo() {
  return (
    <UiTextProvider locale="en" messages={ENGLISH_PART}>
      <div className="flex w-full max-w-md min-w-0 flex-col gap-3" lang="en">
        <Select label="Reviewer" options={[{ value: 'a', label: 'Aoi Morikawa' }]} />
        <DataTable label="Scenes" rows={[] as { id: string }[]} rowId={(r) => r.id} columns={[{ key: 'id', header: 'ID' }]} height={140} />
      </div>
    </UiTextProvider>
  );
}

function EnglishDateDemo() {
  return (
    <UiTextProvider locale="en" messages={ENGLISH_DATES}>
      {/* 달을 넘기면 날짜 칸이 다시 놓이는 것이 원래 동작이라 스모크의 들썩임 검사에서 뺀다(DatePicker 페이지와 같음) */}
      <div data-smoke-dynamic className="w-full max-w-xs" lang="en">
        <DatePicker label="Due date" defaultValue="2026-11-05" />
      </div>
    </UiTextProvider>
  );
}

function DictTable({ ko, ja }: { ko: Record<string, unknown>; ja: Record<string, unknown> }) {
  return (
    <div className="overflow-x-auto rounded-md shadow-[inset_0_0_0_1px_var(--color-border)]">
      <table className="w-full text-label">
        <thead>
          <tr className="text-left text-caption text-text-muted">
            <th className="px-3 py-2 font-semibold">이름</th>
            <th className="px-3 py-2 font-semibold">한국어</th>
            <th className="px-3 py-2 font-semibold">日本語</th>
          </tr>
        </thead>
        <tbody>
          {Object.keys(ko).map((k) => (
            <tr key={k} className="border-t border-border">
              <td className="px-3 py-2 font-mono text-caption">{k}</td>
              <td className="px-3 py-2">{String(ko[k])}</td>
              <td lang="ja" className="px-3 py-2 font-ja">
                {String(ja[k])}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Demo() {
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <Side locale="ko" />
      <Side locale="ja" />
    </div>
  );
}

export default function UiTextProviderPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { UiTextProvider } from '@tenseigo/ui/theme/UiTextProvider';" />
      <Section title="예제">
        <Example
          description="같은 부품을 한국어와 일본어로 감싸 나란히 놓았습니다. Select 의 안내, 불러오는 중, 쪽 이동, 빈 표 글자가 그 언어로 바뀝니다. StatusBadge 는 서버에서도 그리므로 문맥 대신 locale 속성으로 받습니다."
          code={`<UiTextProvider locale={me.uiLocale}>
  <Select label="担当者" options={…} />   // 안내: 選択してください
  <Pagination page={page} pageCount={5} onChange={setPage} />
</UiTextProvider>
<StatusBadge status="ready" locale="ja" />  // 配信待ち`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="새 언어 넣기">
        <Example
          title="바꿀 키만 넘기기"
          description="내장 사전이 없는 언어(en)는 fallback 사전(기본 한국어) 위에 messages 를 덮고, 넘기지 않은 키는 사전 글자 그대로입니다. 한국어 화면에서 확인 · 취소만 바꿀 때도 같은 방법입니다. 부품에 넘긴 문구(label · placeholder 등)는 messages 보다 앞섭니다."
          code={`<UiTextProvider locale="en" messages={{ ui: { ok: 'OK', cancel: 'Cancel', select: 'Select…', noRows: 'No matching rows', count: '{n} rows' } }}>
  <Select label="Reviewer" options={…} />
  <DataTable label="Scenes" rows={[]} … />
</UiTextProvider>`}
        >
          <EnglishDemo />
        </Example>
        <Example
          title="사전 전체 만들기"
          description="defineUiMessages 로 감싸면 키가 하나라도 빠졌을 때 TypeScript 오류가 납니다. 요일 이름과 날짜 틀({y} · {m} · {d} · {w})도 사전에 있어 코드를 고치지 않고 새 언어를 넣을 수 있습니다. 미리보기는 날짜에 쓰는 키(요일 이름 · 날짜 틀 · 달 제목 · 안내 등)만 넘긴 DatePicker 입니다. 서버 부품에서는 resolveUiText(locale, messages) 로 같은 글자를 꺼냅니다."
          code={`import { defineUiMessages } from '@tenseigo/ui/lib/uiText';

export const EN = defineUiMessages({
  ui: { ok: 'OK', cancel: 'Cancel', weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], dateFull: '{w}, {m}/{d}/{y}', /* … 모든 키 */ },
  learn: { /* … */ },
  status: { /* … */ },
  stamps: { /* … */ },
});

<UiTextProvider locale="en-US" messages={EN}>…</UiTextProvider>
<StatusBadge status="ready" locale="en-US" messages={EN} />  // 서버 부품은 속성으로`}
        >
          <EnglishDateDemo />
        </Example>
      </Section>
      <Section title="앱(SwiftUI)" description="같은 사전(한국어 · 일본어)이 SwiftUI 패키지에 들어 있습니다. 언어는 .tenseigo(language:) 로 정하고, 정하지 않으면 앱이 실행 중인 언어(일본어가 아니면 한국어)입니다. 몇 개만 바꾸기와 새 언어 넣기는 아직 앱에 없어 부품에 문구를 직접 넘깁니다.">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React)', lang: 'tsx', code: `const t = useUiText();
<p>{t.cancel}</p>
<p>{fill(t.paletteCount, { n: 12 })}</p>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `@Environment(\\.tenseigo) private var ts

Text(ts.messages.ui.cancel)                                         // 취소 · キャンセル
Text(TenseigoMessages.fill(ts.messages.ui.paletteCount, ["n": 12]))  // {n} 자리 채우기
Text(TenseigoMessages.fillJosa("{f:이/가} 비어 있음", ["f": field]))  // 받침에 맞는 조사
Text(ts.messages.status["ready"] ?? "")                              // 상태 코드 → 이름` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `// Compose 는 Android 작업 때 같은 사전(uiText.ts)에서 만든다 — 아직 없음` },
          ]}
        />
      </Section>
      <Section title="기본 문구" description="lib/uiText.ts 의 UI_TEXT, 부품 안에서는 useUiText(). {이름} 자리는 fill() 로 채웁니다. 새 부품에 기본 글자를 넣으면 이 표에 두 언어를 함께 더합니다.">
        <DictTable ko={UI_TEXT.ko as unknown as Record<string, unknown>} ja={UI_TEXT.ja as unknown as Record<string, unknown>} />
      </Section>
      <Section title="학습 부품 문구" description="학습 부품(learning/* · stamps/*)의 읽어 주는 이름과 기본 글자 — LEARN_TEXT, 부품 안에서는 useLearnText().">
        <DictTable ko={LEARN_TEXT.ko as unknown as Record<string, unknown>} ja={LEARN_TEXT.ja as unknown as Record<string, unknown>} />
      </Section>
      <Section title="상태 이름" description="StatusBadge 의 상태 이름 — STATUS_TEXT. StatusBadge 는 서버에서도 그리므로 locale · messages 속성으로 받습니다.">
        <DictTable ko={STATUS_TEXT.ko} ja={STATUS_TEXT.ja} />
      </Section>
      <Section title="도장 이름" description="기본 도장의 읽어 주는 이름 — STAMP_TEXT, 도장 id 마다. 여기 없는 도장은 정의의 label 을 읽습니다.">
        <DictTable ko={STAMP_TEXT.ko} ja={STAMP_TEXT.ja} />
      </Section>
      <Section title="아직 한국어만" description="부품의 기본 글자는 모두 사전에 있습니다. 아래는 이름에 한국어가 박힌 내보내기라 화면 언어를 따르지 않습니다.">
        <ul className="list-disc space-y-1 pl-5 text-label">
          {KOREAN_ONLY.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <A11yNotes items={['locale 은 문구만 바꿉니다. 문서 언어(<html lang>)는 화면이 따로 맞춥니다(백오피스는 계정의 화면 언어).', '문구 사전은 SwiftUI 패키지에도 같은 것이 들어 있습니다(위 「앱(SwiftUI)」). UiTextProvider 자체는 웹 전용이라 플랫폼 계약 파일이 없습니다.']} />
    </>
  );
}
