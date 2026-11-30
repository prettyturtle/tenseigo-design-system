// 새 부품 C7 — 화면 머리 · 저장 상태 · 저장 막대 · 의견 묶음 · 검사 결과 · 버전 목록 · 할 일 목록 (DOM 없이 서버 그림과 순수 함수로)
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { PageHeader } from '../src/backoffice/PageHeader.tsx';
import { groupProblems, ProblemsPanel, type Problem } from '../src/backoffice/ProblemsPanel.tsx';
import { authorName, ReviewThread, type ReviewComment } from '../src/backoffice/ReviewThread.tsx';
import { blockUnload, SaveBar } from '../src/backoffice/SaveBar.tsx';
import { SaveStatus, splitSlot } from '../src/backoffice/SaveStatus.tsx';
import { VersionHistory, type VersionEntry } from '../src/backoffice/VersionHistory.tsx';
import { Checklist, checklistProgress } from '../src/data-display/Checklist.tsx';
import { UI_TEXT } from '../src/lib/uiText.ts';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ko = (el: ReactElement) => renderToStaticMarkup(el);
const ja = (el: ReactElement) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));
const text = (html: string) => html.replace(/<[^>]+>/g, '');
const noop = () => {};

describe('PageHeader', () => {
  it('위치 → 제목(h1) · 도움말 · 상태 → 설명 → 동작 → 탭 순서로 그린다', () => {
    const out = ko(
      h(PageHeader, {
        title: '어휘 목록',
        help: h('span', null, 'HELP'),
        breadcrumb: h('nav', null, 'CRUMB'),
        status: h('span', null, 'STATUS'),
        description: '설명 한 줄',
        actions: h('button', null, 'ACT'),
        tabs: h('div', null, 'TABS'),
      }),
    );
    expect(out).toMatch(/<h1[^>]*>어휘 목록<span>HELP<\/span><\/h1>/);
    const order = ['CRUMB', '어휘 목록', 'STATUS', '설명 한 줄', 'ACT', 'TABS'].map((s) => out.indexOf(s));
    expect(order.every((n) => n >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
  it('빈 자리는 그리지 않는다', () => {
    const out = ko(h(PageHeader, { title: '홈' }));
    expect(out).not.toContain('text-text-muted');
    expect(out.match(/<div/g)).toHaveLength(3);
  });
});

describe('SaveStatus', () => {
  it('splitSlot — 틀 한가운데 자리의 앞뒤 글자', () => {
    expect(splitSlot(UI_TEXT.ko.saveSavedAt, 'time')).toEqual(['', ' 저장했어요']);
    expect(splitSlot(UI_TEXT.ja.saveSavedAt, 'time')).toEqual(['保存しました（', '）']);
    expect(splitSlot('저장했어요', 'time')).toBeNull();
  });
  it('저장했어요 — 서버 시각을 주면 첫 그림부터 「방금」, 없으면 날짜 (기기 시각을 읽지 않는다)', () => {
    expect(text(ko(h(SaveStatus, { state: 'saved', savedAt: '2026-11-05T14:59:40+09:00', serverNow: '2026-11-05T15:00:00+09:00' })))).toContain('방금 저장했어요');
    const noNow = text(ko(h(SaveStatus, { state: 'saved', savedAt: '2026-11-05T14:59:40+09:00' })));
    expect(noNow).toContain('2026년 11월 5일 저장했어요');
    expect(noNow).not.toMatch(/방금|분 전/);
    expect(text(ja(h(SaveStatus, { state: 'saved', savedAt: '2026-11-05T14:59:40+09:00', serverNow: '2026-11-05T15:00:00+09:00' })))).toContain('保存しました（たった今）');
    expect(text(ko(h(SaveStatus, { state: 'saved' })))).toBe('저장했어요저장했어요');
  });
  it('오류는 「다시 시도」, 충돌은 「새로고침」 — 처리기를 줄 때만', () => {
    const err = ko(h(SaveStatus, { state: 'error', onRetry: noop }));
    expect(text(err)).toContain('저장하지 못했어요. 다시 시도해 주세요.');
    expect(err).toContain('다시 시도</span></button>');
    expect(ko(h(SaveStatus, { state: 'error' }))).not.toContain('<button');
    const conflict = ko(h(SaveStatus, { state: 'conflict', onReload: noop }));
    expect(text(conflict)).toContain('다른 곳에서 바뀌었어요');
    expect(conflict).toContain('새로고침</span></button>');
    expect(text(ko(h(SaveStatus, { state: 'error', errorText: '연결을 확인해 주세요.' })))).toContain('연결을 확인해 주세요.');
  });
  it('읽어 주는 줄은 늘 있고, 저장 대기 · 숨김 상태에서는 비어 있다', () => {
    for (const state of ['idle', 'dirty'] as const) expect(ko(h(SaveStatus, { state }))).toContain('<span role="status" class="sr-only"></span>');
    expect(ko(h(SaveStatus, { state: 'saving' }))).toContain('<span role="status" class="sr-only">저장 중…</span>');
    expect(text(ko(h(SaveStatus, { state: 'idle' })))).toBe('');
  });
});

describe('SaveBar', () => {
  it('blockUnload — 브라우저가 나가기 전에 묻게 한다', () => {
    const e = { preventDefault: vi.fn(), returnValue: undefined as unknown };
    blockUnload(e);
    expect(e.preventDefault).toHaveBeenCalledOnce();
    expect(e.returnValue).toBe('');
  });
  it('변경이 있을 때만 막대 — 취소 왼쪽, 저장 오른쪽', () => {
    expect(ko(h(SaveBar, { dirty: false, onSave: noop }))).toBe('');
    const out = ko(h(SaveBar, { dirty: true, onSave: noop, onCancel: noop }));
    expect(out).toContain('role="region"');
    expect(out).toContain('aria-label="저장하지 않은 변경"');
    expect(text(out)).toBe('저장하지 않은 변경이 있어요취소저장');
    expect(text(ko(h(SaveBar, { dirty: true, onSave: noop })))).toBe('저장하지 않은 변경이 있어요저장');
    expect(text(ja(h(SaveBar, { dirty: true, onSave: noop, onCancel: noop })))).toBe('保存していない変更がありますキャンセル保存');
  });
  it('편집 잠금 — 저장 막대 대신 「○○ 님이 편집 중이에요 · 읽기 전용」 띠', () => {
    const out = ko(h(SaveBar, { dirty: true, onSave: noop, lockedBy: { name: '미오' }, onReload: noop }));
    expect(text(out)).toContain('미오 님이 편집 중이에요');
    expect(text(out)).toContain('읽기 전용으로 열었어요');
    expect(text(out)).toContain('새로고침');
    expect(out).not.toContain('저장하지 않은 변경');
    expect(text(ja(h(SaveBar, { dirty: false, onSave: noop, lockedBy: { name: 'ミオ' } })))).toContain('ミオさんが編集中です');
  });
});

const thread: ReviewComment[] = [
  { id: 'c1', author: { name: '佐藤 花子' }, at: '2026-11-05T14:00:00+09:00', body: '少し硬いです。', suggestion: { current: 'よろしくお願いいたします。', proposed: 'よろしくね。', speaker: '하루' } },
  { id: 'c2', author: { name: '정리', kind: 'agent' }, at: '2026-11-05T14:10:00+09:00', body: '친구 사이라 반말이 맞아요.' },
  { id: 'c3', author: { name: '음성 인식', kind: 'system' }, at: '2026-11-05T14:20:00+09:00', body: '다시 검사했어요.' },
];

describe('ReviewThread', () => {
  it('누가 — 에이전트는 「에이전트 · 이름」, 자동 작업은 「자동」 표시', () => {
    expect(authorName({ name: '정리', kind: 'agent' }, UI_TEXT.ko)).toBe('에이전트 · 정리');
    expect(authorName({ name: '정리', kind: 'agent' }, UI_TEXT.ja)).toBe('エージェント · 정리');
    const out = ko(h(ReviewThread, { location: '대사 3', comments: thread, serverNow: '2026-11-05T15:00:00+09:00' }));
    expect(out).toContain('aria-label="대사 3 의견"');
    expect(text(out)).toContain('에이전트 · 정리');
    expect(text(out)).toContain('음성 인식자동');
    expect(text(out)).toContain('1시간 전');
  });
  it('수정 제안 — 지금 문장과 나란히 비교하고 받아들이기 · 거절', () => {
    const out = ko(h(ReviewThread, { comments: thread, onAccept: noop, onReject: noop }));
    expect(out).toContain('aria-label="지금 문장 과 수정 제안 비교"');
    expect(text(out)).toContain('よろしくね。');
    expect(text(out)).toContain('받아들이기');
    expect(text(out)).toContain('거절');
    const resolvedOne = ko(h(ReviewThread, { comments: [{ ...thread[0]!, resolution: 'accepted' }], onAccept: noop, onReject: noop }));
    expect(text(resolvedOne)).toContain('받아들임');
    expect(text(resolvedOne)).not.toContain('받아들이기');
  });
  it('받아들일 수 없으면 버튼이 꺼지고 이유가 버튼의 설명이 된다', () => {
    const out = ko(h(ReviewThread, { comments: thread, onAccept: noop, canAccept: false, acceptHint: '편집 중일 때 받아들일 수 있어요' }));
    const btn = /<button[^>]*>(?:(?!<\/button>).)*받아들이기/.exec(out)![0];
    expect(btn).toContain('disabled=""');
    const describedBy = /aria-describedby="([^"]+)"/.exec(btn)![1]!;
    expect(out).toContain(`id="${describedBy}" class="text-caption text-text-muted">편집 중일 때 받아들일 수 있어요`);
  });
  it('해결한 묶음은 한 줄로 접힌다 — 첫 의견 · 답글 수 · 펼치기', () => {
    const out = ko(h(ReviewThread, { location: '대사 3', comments: thread, resolved: true, onReopen: noop, onReply: noop }));
    expect(text(out)).toContain('해결됨');
    expect(out).toMatch(/aria-expanded="false"[^>]*>.*펼치기/);
    expect(text(out)).toContain('佐藤 花子少し硬いです。답글 2개');
    expect(out).toMatch(/<div id="[^"]+-body" hidden="">/);
    expect(text(out)).not.toContain('다시 열기');
    expect(text(out)).not.toContain('답글 추가');
    const open = ko(h(ReviewThread, { comments: thread, resolved: true, expanded: true, onReopen: noop }));
    expect(text(open)).toContain('다시 열기');
    expect(text(open)).toContain('접기');
  });
  it('열린 묶음 — 해결 · 답글 추가 (일본어 화면)', () => {
    const out = text(ja(h(ReviewThread, { location: 'セリフ3', comments: thread, onResolve: noop, onReply: noop, onAccept: noop, onReject: noop })));
    for (const s of ['解決', '返信する', '採用する', '却下', '修正提案', '現在の文']) expect(out).toContain(s);
    expect(out).not.toMatch(/받아들|거절|해결|답글/);
  });
});

const problems: Problem[] = [
  { id: 'p1', severity: 'warning', message: '새 어휘가 많아요', location: '대사 2' },
  { id: 'p2', severity: 'error', message: '한국어 뜻이 비었어요', location: '대사 3' },
  { id: 'p3', severity: 'error', message: '정답 위치가 같아요' },
];

describe('ProblemsPanel', () => {
  it('groupProblems — 오류 → 경고 → 안내, 빈 묶음 뺌, 묶음 안은 넘긴 순서', () => {
    const { counts, groups } = groupProblems(problems);
    expect(counts).toEqual({ error: 2, warning: 1, info: 0 });
    expect(groups.map((g) => [g.severity, g.items.map((p) => p.id)])).toEqual([
      ['error', ['p2', 'p3']],
      ['warning', ['p1']],
    ]);
    expect(groupProblems(problems, 'warning').groups.map((g) => g.severity)).toEqual(['warning']);
    expect(groupProblems(problems, 'warning').counts).toEqual(counts);
  });
  it('머리에 종류별 개수, 줄마다 「이동」 (위치가 있으면 그 위치로 읽음)', () => {
    const out = ko(h(ProblemsPanel, { problems, onNavigate: noop }));
    expect(text(out)).toContain('검사 결과오류 2경고 1');
    expect(out).toContain('aria-label="대사 3 위치로 이동"');
    expect(out.match(/>이동<\/span><\/button>/g)).toHaveLength(3);
    expect(out).toContain('role="radiogroup" aria-label="문제 종류"');
    expect(out).toMatch(/role="radio" aria-checked="false"[^>]*disabled=""[^>]*>.*?안내 0/);
  });
  it('문제가 없으면 「문제 없어요」, 이동 처리기가 없으면 버튼 없음, 한 종류면 거르기 없음', () => {
    expect(text(ko(h(ProblemsPanel, { problems: [] })))).toContain('문제 없어요');
    expect(ko(h(ProblemsPanel, { problems }))).not.toContain('<button type="button" class="hit-area');
    expect(ko(h(ProblemsPanel, { problems: [problems[0]!] }))).not.toContain('radiogroup');
  });
  it('고른 종류가 사라지면 전체로 본다', () => {
    const out = text(ko(h(ProblemsPanel, { problems: problems.filter((p) => p.severity === 'error'), filter: 'warning' })));
    expect(out).toContain('한국어 뜻이 비었어요');
    expect(out).not.toContain('문제 없어요');
  });
});

const lines = (ja: string) => [{ speaker: '하루', ja, ko: '안녕' }];
const versions: VersionEntry[] = [
  { id: 'v5', version: 5, status: 'polishing', author: '미오', at: '2026-11-05T14:00:00+09:00', lines: lines('こんにちは。') },
  { id: 'v4', version: 4, status: 'published', author: '김지은', at: '2026-11-04T10:00:00+09:00', note: '인사 말투 수정', lines: lines('こんにちは！') },
  { id: 'v3', version: 3, status: 'superseded', author: '김지은', at: '2026-11-01T10:00:00+09:00' },
];

describe('VersionHistory', () => {
  it('줄마다 v3 · 상태 · 누가 · 메모, 현재 버전 표시', () => {
    const out = ko(h(VersionHistory, { versions, currentId: 'v5', serverNow: '2026-11-05T15:00:00+09:00' }));
    expect(out).toContain('aria-label="버전 목록"');
    expect(text(out)).toContain('v5편집 중현재 버전미오 · 1시간 전');
    expect(text(out)).toContain('인사 말투 수정');
    expect(out.match(/aria-current="true"/g)).toHaveLength(1);
  });
  it('현재 버전에는 되돌리기 · 비교가 없고, 비교는 두 버전 모두 본문이 있을 때만', () => {
    const out = ko(h(VersionHistory, { versions, currentId: 'v5', onRestore: noop, onPreview: noop }));
    expect(out.match(/이 버전으로 되돌리기/g)).toHaveLength(2);
    expect(out.match(/비교하기/g)).toHaveLength(1);
    expect(out.match(/미리보기/g)).toHaveLength(3);
    expect(ko(h(VersionHistory, { versions, onRestore: noop }))).not.toContain('비교하기');
  });
  it('되돌리기 글은 바꿀 수 있다 (장면은 「이 버전으로 초안 만들기」)', () => {
    const out = ko(h(VersionHistory, { versions, currentId: 'v5', onRestore: noop, restoreLabel: '이 버전으로 초안 만들기' }));
    expect(out).toContain('이 버전으로 초안 만들기');
    expect(out).not.toContain('이 버전으로 되돌리기');
    expect(text(ja(h(VersionHistory, { versions, currentId: 'v5', onRestore: noop })))).toContain('このバージョンに戻す');
  });
});

describe('Checklist', () => {
  const items = [
    { id: 'a', label: '오늘의 복습', done: true },
    { id: 'b', label: '새 장면 1개', description: '첫 등교', href: '/scene/1' },
    { id: 'c', label: '단어장 보기' },
  ];
  it('checklistProgress — 끝낸 수 · 전체 수', () => {
    expect(checklistProgress(items)).toEqual({ done: 1, total: 3 });
    expect(checklistProgress([])).toEqual({ done: 0, total: 0 });
  });
  it('읽기 전용 — 끝냄 상태를 글로 읽고, 번호 목록이면 ○ 안 번호', () => {
    const out = ko(h(Checklist, { items, title: '오늘의 할 일', ordered: true, showProgress: true }));
    expect(out).toContain('<ol aria-labelledby=');
    expect(text(out)).toContain('오늘의 복습 (끝냄)');
    expect(text(out)).toContain('새 장면 1개 (아직 안 함)첫 등교바로 가기');
    expect(text(out)).toContain('단어장 보기 (아직 안 함)');
    expect(out).toMatch(/>2<\/span>/);
    expect(text(out)).toContain('1/3');
    expect(out).toContain('aria-valuetext="3개 중 1개 끝냄"');
    expect(out).toContain('href="/scene/1"');
    expect(text(ja(h(Checklist, { items })))).toContain('오늘의 복습(完了)');
  });
  it('제목 없으면 「할 일」 로 읽고 진행 요약은 고를 때만', () => {
    const out = ko(h(Checklist, { items }));
    expect(out).toContain('<ul aria-label="할 일"');
    expect(out).not.toContain('progressbar');
  });
  it('onItemChange 를 주면 줄마다 체크 상자', () => {
    const out = ko(h(Checklist, { items, onItemChange: noop }));
    expect(out.match(/type="checkbox"/g)).toHaveLength(3);
    expect(out.match(/checked=""/g)).toHaveLength(1);
    expect(out).not.toContain('(끝냄)');
  });
});
