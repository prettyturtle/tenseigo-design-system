// 기본 문구 사전 — 두 언어가 같은 키를 갖고, 다른 언어는 messages 로 넣는다. 한국어 글자는 옮기기 전과 같다
import { readFile } from 'node:fs/promises';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AuditLog } from '../src/backoffice/AuditLog.tsx';
import { BulkActionBar } from '../src/backoffice/BulkActionBar.tsx';
import { ContentDiff } from '../src/backoffice/ContentDiff.tsx';
import { DataTable } from '../src/backoffice/DataTable.tsx';
import { DateRangePicker } from '../src/backoffice/DateRangePicker.tsx';
import { FileDropzone } from '../src/backoffice/FileDropzone.tsx';
import { StatCard } from '../src/backoffice/StatCard.tsx';
import { STATUS_LABEL, StatusBadge } from '../src/backoffice/StatusBadge.tsx';
import { CalendarHeatmap } from '../src/data-display/CalendarHeatmap.tsx';
import { DatePicker, formatDate, formatKoreanDate } from '../src/inputs/DatePicker.tsx';
import { NumberStepper } from '../src/inputs/NumberStepper.tsx';
import { Flashcard } from '../src/learning/Flashcard.tsx';
import { check, hanamaru, maru, Stamp } from '../src/learning/Stamp.tsx';
import { dayLabel, relativeTime } from '../src/lib/relativeTime.ts';
import { builtinLocale, defineUiMessages, LEARN_TEXT, resolveUiText, STAMP_TEXT, STATUS_TEXT, UI_MESSAGES, UI_TEXT, type UiMessages } from '../src/lib/uiText.ts';
import { Steps } from '../src/navigation/Steps.tsx';
import { TopBar } from '../src/navigation/TopBar.tsx';
import { radioStampSet, placeStampSet, schoolStampSet, sealStampSet, seasonStampSet, teacherMarkSet } from '../src/stamps/sets.ts';
import { RadioTaisoCard } from '../src/stamps/RadioTaisoCard.tsx';
import { UiTextProvider, type UiTextProviderProps } from '../src/theme/UiTextProvider.tsx';

const ko = (el: ReactElement) => renderToStaticMarkup(el);
const within = (props: Omit<UiTextProviderProps, 'children'>, el: ReactElement) => renderToStaticMarkup(h(UiTextProvider, { ...props, children: el }));
const ja = (el: ReactElement) => within({ locale: 'ja' }, el);
const noop = () => {};

describe('사전 — 두 언어가 같은 키를 빈칸 없이 갖는다', () => {
  for (const [name, dict] of [
    ['UI_TEXT', UI_TEXT],
    ['LEARN_TEXT', LEARN_TEXT],
    ['STATUS_TEXT', STATUS_TEXT],
    ['STAMP_TEXT', STAMP_TEXT],
  ] as const) {
    it(name, () => {
      expect(Object.keys(dict.ja).sort()).toEqual(Object.keys(dict.ko).sort());
      for (const loc of ['ko', 'ja'] as const)
        for (const [k, v] of Object.entries(dict[loc])) {
          if (Array.isArray(v)) expect(v.length, `${loc}.${k}`).toBe(7);
          else expect(String(v).trim(), `${loc}.${k}`).not.toBe('');
        }
    });
  }
  it('일본어 사전에는 한글이 없다', () => {
    for (const m of [UI_TEXT.ja, LEARN_TEXT.ja, STATUS_TEXT.ja, STAMP_TEXT.ja]) expect(JSON.stringify(m)).not.toMatch(/[가-힣]/);
  });
  it('한국어 상태 이름은 STATUS_LABEL 과 같은 것', () => expect(STATUS_LABEL).toBe(STATUS_TEXT.ko));
  it('기본 도장의 한국어 이름은 도장 정의의 label 과 같다 (△ 는 부분 정답으로 읽어 오던 그대로)', () => {
    const defs = [maru, check, hanamaru, ...Object.values({ ...schoolStampSet, ...sealStampSet, ...radioStampSet, ...seasonStampSet, ...placeStampSet, ...teacherMarkSet })];
    const byId: Partial<Record<string, string>> = STAMP_TEXT.ko;
    for (const d of defs) expect(byId[d.id], d.id).toBe(d.id === 'sankaku' ? '부분 정답' : d.label);
  });
});

describe('resolveUiText — 내장 사전 고르기와 덮어쓰기', () => {
  it('기본 언어로 고르고, 내장에 없으면 fallback', () => {
    expect(builtinLocale('ja-JP')).toBe('ja');
    expect(builtinLocale('JA_jp')).toBe('ja');
    expect(builtinLocale('ko-KR')).toBe('ko');
    expect(builtinLocale('en')).toBe('ko');
    expect(builtinLocale('en', 'ja')).toBe('ja');
    expect(resolveUiText('ja-JP')).toBe(UI_MESSAGES.ja);
    expect(resolveUiText('en')).toBe(UI_MESSAGES.ko);
    expect(resolveUiText('fr', undefined, 'ja')).toBe(UI_MESSAGES.ja);
  });
  it('넘긴 키만 덮고 나머지는 바탕 사전 그대로, undefined 는 덮지 않는다', () => {
    const m = resolveUiText('en', { ui: { ok: 'OK!', cancel: 'Cancel', close: undefined }, status: { draft: 'Draft' } });
    expect(m.ui.ok).toBe('OK!');
    expect(m.ui.cancel).toBe('Cancel');
    expect(m.ui.close).toBe('닫기');
    expect(m.ui.save).toBe('저장');
    expect(m.status.draft).toBe('Draft');
    expect(m.status.review).toBe('검수 중');
    expect(m.learn).toBe(LEARN_TEXT.ko);
    expect(UI_TEXT.ko.ok).toBe('확인');
  });
  it('defineUiMessages — 새 언어는 모든 키를 채워야 한다', () => {
    const en: UiMessages = defineUiMessages({
      ui: { ...UI_TEXT.ko, ok: 'OK', cancel: 'Cancel', weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], dateFull: '{w}, {m}/{d}/{y}' },
      learn: LEARN_TEXT.ko,
      status: STATUS_TEXT.ko,
      stamps: STAMP_TEXT.ko,
    });
    // @ts-expect-error — stamps 가 빠지면 타입 오류
    defineUiMessages({ ui: UI_TEXT.ko, learn: LEARN_TEXT.ko, status: STATUS_TEXT.ko });
    expect(resolveUiText('en-US', en).ui.ok).toBe('OK');
    expect(formatDate(new Date(2026, 10, 5), resolveUiText('en', en).ui)).toBe('Thu, 11/5/2026');
  });
});

describe('UiTextProvider — 아무 언어나, 부품에 넘긴 문구가 가장 앞선다', () => {
  it('ja-JP 는 일본어 사전, 내장에 없는 언어는 messages 를 한국어 위에 덮는다', () => {
    const bar = h(TopBar, { title: 'x', onBack: noop });
    expect(ko(bar)).toContain('aria-label="뒤로"');
    expect(within({ locale: 'ja-JP' }, bar)).toContain('aria-label="戻る"');
    expect(within({ locale: 'en', messages: { ui: { back: 'Back' } } }, bar)).toContain('aria-label="Back"');
    expect(within({ locale: 'en', fallback: 'ja' }, bar)).toContain('aria-label="戻る"');
    expect(within({ locale: 'en', messages: { ui: { back: 'Back' } } }, h(TopBar, { title: 'x', onBack: noop, backLabel: '이전' }))).toContain('aria-label="이전"');
  });
  it('StatusBadge 는 문맥 없이 locale · messages 속성으로', () => {
    expect(ko(h(StatusBadge, { status: 'inquiry_open' }))).toContain('>답변 대기</span>');
    expect(ko(h(StatusBadge, { status: 'inquiry_open', locale: 'ja-JP' }))).toContain('>回答待ち</span>');
    expect(ko(h(StatusBadge, { status: 'draft', locale: 'en', messages: { status: { draft: 'Draft' } } }))).toContain('>Draft</span>');
  });
});

describe('날짜 글자 — 시간대·Intl 없이 사전의 틀로', () => {
  const d = new Date(2026, 10, 5);
  it('한국어는 옮기기 전과 같다', () => {
    expect(formatKoreanDate(d)).toBe('2026년 11월 5일 (목)');
    expect(formatDate(d)).toBe('2026년 11월 5일 (목)');
    expect(formatDate(new Date(2027, 0, 31))).toBe('2027년 1월 31일 (일)');
    expect(ko(h(DatePicker, { label: '날짜', defaultValue: '2026-11-05' }))).toContain('2026년 11월 5일 (목)');
    expect(ko(h(DatePicker, { label: '날짜' }))).toContain('날짜를 선택해 주세요');
  });
  it('일본어', () => {
    expect(formatDate(d, UI_TEXT.ja)).toBe('2026年11月5日(木)');
    expect(ja(h(DatePicker, { label: 'Date', defaultValue: '2026-11-05' }))).toContain('2026年11月5日(木)');
    expect(ja(h(DatePicker, { label: 'Date' }))).toContain('日付を選択してください');
    expect(ja(h(DatePicker, { label: 'Date', placeholder: 'pick' }))).toContain('pick');
  });
  it('AuditLog 의 날짜·상대 시간', () => {
    const at = new Date('2026-11-01T02:00:00Z');
    expect(dayLabel(at, null)).toBe('11월 1일 (일)');
    expect(dayLabel(at, null, 'Asia/Seoul', UI_TEXT.ja)).toBe('11月1日(日)');
    expect(relativeTime(new Date(0), new Date(7200e3))).toBe('2시간 전');
    expect(relativeTime(new Date(0), new Date(7200e3), UI_TEXT.ja)).toBe('2時間前');
  });
});

describe('옮긴 부품의 기본 글자가 화면 언어를 따른다', () => {
  const cases: [string, ReactElement][] = [
    ['Flashcard', h(Flashcard, { word: '先輩', meaning: 'senpai', flipped: false, onFlippedChange: noop, onAnswer: noop })],
    ['Stamp', h(Stamp, { stamp: seasonStampSet.sakura, animate: false })],
    ['CalendarHeatmap', h(CalendarHeatmap, { data: [{ date: '2026-11-03', value: 20 }], today: '2026-11-05', onSelect: noop })],
    ['CalendarHeatmap weeks', h(CalendarHeatmap, { data: [], today: '2026-11-05', layout: 'weeks', weeks: 4 })],
    ['RadioTaisoCard', h(RadioTaisoCard, { days: [{ label: '21', date: '7/21', stamped: true }] })],
    ['NumberStepper', h(NumberStepper, { label: 'n', labelHelp: 'h' })],
    ['Steps', h(Steps, { steps: [{ id: 'a', label: 'a' }, { id: 'b', label: 'b' }], current: 1, onStepPress: noop })],
    ['DataTable', h(DataTable<{ id: string }>, { label: 'T', rows: [{ id: 'a' }, { id: 'b' }], rowId: (r) => r.id, columns: [{ key: 'id', header: 'ID' }], selectable: true, selected: [], onSelectedChange: noop, pageSize: 1 })],
    ['DateRangePicker', h(DateRangePicker, { value: { start: '2026-11-01', end: '2026-11-05' }, onChange: noop, today: '2026-11-05' })],
    ['AuditLog', h(AuditLog, { now: '2026-11-05T03:00:00Z', hasMore: true, onLoadMore: noop, entries: [{ id: '1', at: '2026-11-04T02:00:00Z', kind: 'delete', actor: 'A', action: 'x', system: true }] })],
    ['BulkActionBar', h(BulkActionBar, { count: 2, onClear: noop, children: null })],
    ['ContentDiff', h(ContentDiff, { before: { label: 'v1', lines: [{ speaker: 'A', ja: 'a', ko: 'a' }] }, after: { label: 'v2', lines: [{ speaker: 'A', ja: 'b', ko: 'b' }, { speaker: 'B', ja: 'c', ko: 'c' }] } })],
    ['FileDropzone', h(FileDropzone, { onFiles: noop, accept: ['.csv'], maxSize: 1e6, multiple: true })],
    ['StatCard', h(StatCard, { label: 's', value: 1, delta: 2 })],
  ];
  for (const [name, el] of cases) it(`${name}: 일본어 화면에 한글이 남지 않는다`, () => expect(ja(el)).not.toMatch(/[가-힣]/));
  it('한국어 기본은 그대로', () => {
    expect(ko(cases[0]![1])).toContain('다시 볼래요');
    expect(ko(cases[2]![1])).toContain('11월 5일 (오늘), 기록 없음');
    expect(ko(cases[7]![1])).toContain('1–1 / 2개');
    expect(ko(cases[13]![1])).toContain('증가 ');
    expect(ja(cases[7]![1])).toContain('1–1 / 2件');
  });
});

describe('입력 부품의 겹침도 층 목록에 오른다 — 팝오버 안의 목록이면 Esc 가 목록만 닫는다', () => {
  it('useDismiss 가 useLayer 로 층에 오르고 맨 위일 때만 Esc 를 받는다 (isEscapeKey)', async () => {
    // 입력 부품의 useDismiss 는 overlays/floating.ts 의 useDismiss 로 넘긴다 — 층 규칙은 그쪽 useEscapeLayer 한 곳
    const hooks = await readFile(new URL('../src/inputs/hooks.ts', import.meta.url), 'utf8');
    expect(hooks.slice(hooks.indexOf('export function useDismiss'), hooks.indexOf('export function useTopLayer'))).toMatch(/useFloatingDismiss\(open, inside\[0\]/);
    const src = await readFile(new URL('../src/overlays/floating.ts', import.meta.url), 'utf8');
    const body = src.slice(src.indexOf('export function useEscapeLayer'), src.indexOf('export interface DismissOptions'));
    expect(body).toMatch(/const isTop = useLayer\(open[,)]/);
    expect(body).toMatch(/!isEscapeKey\(e\) \|\| e\.defaultPrevented \|\| !isTop\(\)/);
  });
});
