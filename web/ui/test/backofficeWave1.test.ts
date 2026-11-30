// 백오피스 중복 정리 — ActorChip · AuditLog 더 보기 · 그래프 키보드 · 저장 상태 · 순서 바꾸기 알림 (DOM 없이 서버 그림 · 순수 함수 · 소스)
import { readFile } from 'node:fs/promises';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import * as audit from '../src/backoffice/AuditLog.tsx';
import * as review from '../src/backoffice/ReviewThread.tsx';
import { SaveStatus } from '../src/backoffice/SaveStatus.tsx';
import { SortableList } from '../src/backoffice/SortableList.tsx';
import { StatusBadge } from '../src/backoffice/StatusBadge.tsx';
import { VersionHistory } from '../src/backoffice/VersionHistory.tsx';
import { chartKey } from '../src/lib/chart.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ko = (el: ReactElement) => renderToStaticMarkup(el);
const ja = (el: ReactElement) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));
const text = (html: string) => html.replace(/<[^>]+>/g, '');
const src = (name: string) => readFile(new URL(`../src/backoffice/${name}`, import.meta.url), 'utf8');
const noop = () => {};

describe('ActorChip — 누가 (사람 · 에이전트 · 자동 작업)', () => {
  const chip = (props: Record<string, unknown>) => {
    const ActorChip = (review as Record<string, unknown>).ActorChip as ((p: never) => ReactElement) | undefined;
    expect(ActorChip, 'ReviewThread 가 ActorChip 을 내보낸다').toBeTypeOf('function');
    return h(ActorChip as never, props as never);
  };
  it('사람 — 머리글자 회색 얼굴 + 이름, 마우스를 올리면 이름', () => {
    const out = ko(chip({ author: { name: '김지은' } }));
    expect(out).toContain('title="김지은"');
    expect(out).toContain('bg-surface-2');
    expect(out).toContain('size-(--avatar-size-sm)');
    expect(text(out)).toBe('김김지은');
  });
  it('에이전트 — 로봇 · 계절 색 얼굴, 이름 앞에 「에이전트 · 」 (사전)', () => {
    const out = ko(chip({ author: { name: '정리', kind: 'agent' } }));
    expect(out).toContain('title="에이전트 · 정리"');
    expect(out).toContain('bg-accent-soft');
    expect(out).toContain('<svg');
    expect(text(out)).toBe('에이전트 · 정리');
    expect(text(ja(chip({ author: { name: '整理', kind: 'agent' } })))).toBe('エージェント · 整理');
  });
  it('자동 작업 — 반짝이 회색 얼굴', () => {
    const out = ko(chip({ author: { name: '음성 인식', kind: 'system' } }));
    expect(out).toContain('bg-surface-2');
    expect(out).toContain('<svg');
    expect(text(out)).toBe('음성 인식');
  });
  it('size md · 사람 그림 주소 · showName=false 면 얼굴만', () => {
    expect(ko(chip({ author: { name: 'A' }, size: 'md' }))).toContain('size-(--avatar-size-md)');
    expect(ko(chip({ author: { name: 'A', src: '/a.png' } }))).toContain('src="/a.png"');
    expect(ko(chip({ author: { name: 'B', kind: 'agent', src: '/b.png' } }))).not.toContain('src="/b.png"');
    const face = ko(chip({ author: { name: '김지은' }, showName: false }));
    expect(face).not.toContain('title=');
    expect(text(face)).toBe('김');
  });
});

describe('AuditLog — 공유 부품으로', () => {
  const entries = [{ id: '1', at: '2026-11-04T02:00:00Z', kind: 'edit' as const, actor: '정리', action: '고쳤어요', system: true }];
  it('「더 보기」는 LoadMore(manual) — 불러오는 중이면 버튼에 로딩', () => {
    const out = ko(h(audit.AuditLog, { entries, now: '2026-11-05T03:00:00Z', hasMore: true, onLoadMore: noop }));
    expect(out).toMatch(/<p role="status" class="[^"]*sr-only[^"]*"><\/p>/);
    expect(text(out)).toContain('더 보기');
    const loading = ko(h(audit.AuditLog, { entries, now: '2026-11-05T03:00:00Z', hasMore: true, loadingMore: true, onLoadMore: noop }));
    expect(loading).toMatch(/<button[^>]*aria-busy="true"/);
    expect(ko(h(audit.AuditLog, { entries, hasMore: false, onLoadMore: noop }))).not.toContain('더 보기');
    expect(ko(h(audit.AuditLog, { entries, hasMore: true }))).not.toContain('더 보기');
  });
  it('「자동」은 Tag(sm)', () => {
    const out = ko(h(audit.AuditLog, { entries, now: '2026-11-05T03:00:00Z' }));
    expect(out).toMatch(/<span class="[^"]*h-6 px-2[^"]*bg-surface-2 text-text-muted[^"]*"><span class="min-w-0 truncate">자동<\/span><\/span>/);
  });
  it('예전 날짜 도우미를 다시 내보내지 않는다 (lib/relativeTime 이 정본)', () => {
    expect(Object.keys(audit).sort()).toEqual(['AuditLog']);
  });
});

describe('그래프 키보드 — chartKey 하나로', () => {
  it('칸이 없으면 어떤 키도 고르지 않는다 (예전 BarChart 는 -1 을 골랐다)', () => {
    for (const key of ['ArrowRight', 'ArrowLeft', 'Home', 'End']) expect(chartKey(key, null, 0)).toBeUndefined();
  });
  it('BarChart · LineChart · FunnelChart 가 chartKey 를 쓴다', async () => {
    for (const [file, axis] of [
      ['BarChart.tsx', ''],
      ['LineChart.tsx', ''],
      ['FunnelChart.tsx', ", 'xy'"],
    ] as const) {
      const s = await src(file);
      expect(s, file).toContain(`chartKey(e.key, active, n${axis})`);
      expect(s, file).not.toMatch(/\}\[e\.key\]/);
    }
  });
  it('Bar · Line · Donut 의 기본 숫자 글자는 lib/format (화면 언어)', async () => {
    for (const file of ['BarChart.tsx', 'LineChart.tsx', 'DonutChart.tsx']) {
      const s = await src(file);
      expect(s, file).toContain("from '../lib/format.ts'");
      expect(s, file).not.toMatch(/from '\.\/chart\.ts'/);
    }
  });
});

describe('SaveStatus — 장면 편집기의 다섯 상태', () => {
  const at = '2026-11-05T15:30:00Z';
  it('idle 은 비고, dirty · saving · saved · error 는 글자', () => {
    expect(text(ko(h(SaveStatus, { state: 'idle' })))).toBe('');
    expect(text(ko(h(SaveStatus, { state: 'dirty' })))).toBe('저장하지 않은 변경이 있어요');
    expect(text(ko(h(SaveStatus, { state: 'saving' })))).toBe('저장 중…저장 중…');
    expect(text(ko(h(SaveStatus, { state: 'saved', savedAt: at, serverNow: '2026-11-05T15:33:00Z' })))).toContain('3분 전 저장했어요');
    expect(text(ko(h(SaveStatus, { state: 'error', errorText: '연결을 확인해 주세요.', onRetry: noop })))).toContain('연결을 확인해 주세요.다시 시도');
    expect(text(ko(h(SaveStatus, { state: 'conflict', onReload: noop })))).toContain('다른 곳에서 바뀌었어요새로고침');
  });
  it('저장 시각 글자는 정한 시간대로 — 기기 시간대를 읽지 않는다', async () => {
    expect(text(ko(h(SaveStatus, { state: 'saved', savedAt: at, timeZone: 'Asia/Seoul' })))).toContain('2026년 11월 6일 저장했어요');
    expect(text(ko(h(SaveStatus, { state: 'saved', savedAt: at, timeZone: 'America/Los_Angeles' })))).toContain('2026년 11월 5일 저장했어요');
    expect(ko(h(SaveStatus, { state: 'saved', savedAt: at }))).toContain('title="2026년 11월 6일 00:30"');
    expect(await src('SaveStatus.tsx')).not.toMatch(/toLocale(Time|Date)?String/);
  });
});

describe('SortableList — 바뀐 자리는 공용 알림 영역으로', () => {
  it('부품 안에 따로 aria-live 칸을 두지 않는다', () => {
    const out = ko(h(SortableList, { items: [{ id: 'a', label: 'A' }], onReorder: noop, renderItem: (it: { label: string }) => it.label, label: '순서' }));
    expect(out).not.toContain('aria-live');
  });
});

describe('VersionHistory — 줄은 ListItem(trailingAction)', () => {
  const versions = [
    { id: 'v2', version: 2, status: 'polishing' as const, author: '미오', at: '2026-11-05T14:00:00+09:00', note: '메모', lines: [{ speaker: 'A', ja: 'a', ko: 'a' }] },
    { id: 'v1', version: 1, status: 'published' as const, author: '김지은', at: '2026-11-04T10:00:00+09:00', lines: [{ speaker: 'A', ja: 'b', ko: 'b' }] },
  ];
  it('줄 높이 · 선은 ListItem, 동작 버튼은 줄 밖 뒤 칸', () => {
    const out = ko(h(VersionHistory, { versions, currentId: 'v2', previewId: 'v1', onPreview: noop, onRestore: noop, serverNow: '2026-11-05T15:00:00+09:00' }));
    expect(out.match(/min-h-\(--list-min-height\)/g)).toHaveLength(2);
    expect(out).toMatch(/<li class="min-w-0 flex items-stretch bg-accent-soft"/);
    expect(out.match(/aria-current="true"/g)).toHaveLength(1);
    expect(text(out)).toContain('v2편집 중현재 버전미오 · 1시간 전메모');
  });
  it('previewLabel · canRestore 로 버튼 글과 되돌리기 줄을 정한다 (없으면 예전 그대로)', () => {
    const base = ko(h(VersionHistory, { versions, onPreview: noop, onRestore: noop }));
    expect(base.match(/미리보기/g)).toHaveLength(2);
    expect(base.match(/이 버전으로 되돌리기/g)).toHaveLength(2);
    const out = ko(h(VersionHistory, { versions, onPreview: noop, previewLabel: '비교하기', onRestore: noop, canRestore: (v: { status?: string }) => v.status === 'published' } as never));
    expect(out.match(/>비교하기</g)).toHaveLength(2);
    expect(out).not.toContain('미리보기');
    expect(out.match(/이 버전으로 되돌리기/g)).toHaveLength(1);
    expect(ko(h(VersionHistory, { versions, currentId: 'v2', onRestore: noop, canRestore: () => true } as never)).match(/이 버전으로 되돌리기/g)).toHaveLength(1);
  });
  it('restoreConfirmLabel 은 확인 창의 확인 버튼 글', async () => {
    const s = await src('VersionHistory.tsx');
    expect(s).toContain('label: restoreConfirmLabel ?? t.versionRestoreConfirm');
  });
});

describe('StatusBadge — 칠은 lib/tones 와 같은 글자', () => {
  it('기본 넷과 검수 · 음성 · 배포 대기', () => {
    const cls = (status: string) => /class="([^"]+)"/.exec(ko(h(StatusBadge, { status: status as never })))![1]!;
    expect(cls('draft')).toContain('bg-surface-2 text-text-muted');
    expect(cls('review')).toContain('bg-warning-soft text-warning');
    expect(cls('published')).toContain('bg-success-soft text-success');
    expect(cls('failed')).toContain('bg-danger-soft text-danger');
    expect(cls('native_review')).toContain('bg-warning-soft text-warning');
    expect(cls('audio')).toContain('bg-warning-soft text-warning');
    expect(cls('ready')).toContain('bg-accent-soft text-accent-strong');
    expect(cls('polishing')).toContain('text-text shadow-[inset_0_0_0_1px_var(--color-border-strong)]');
  });
});
