// JsonViewer — 경로 글자 · 펼친 줄만 납작하게 · 큰 배열 나눠 그리기 · 복사 글 · 글자로만 그리기
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { expandedToDepth, jsonCopyText, jsonKind, jsonPath, jsonRows, JsonViewer } from '../src/data-display/JsonViewer.tsx';

const scene = { id: 'sc-001', title: '첫 인사', 'line count': 3, published: true, voice: null, lines: [{ ja: 'はじめまして', ko: '처음 뵙겠습니다' }, { ja: 'よろしく', ko: '잘 부탁해' }] };

describe('jsonPath', () => {
  it('식별자는 .이름, 아니면 ["이름"], 배열은 [n]', () => {
    expect(jsonPath([])).toBe('$');
    expect(jsonPath(['lines', 0, 'ja'])).toBe('$.lines[0].ja');
    expect(jsonPath(['line count'])).toBe('$["line count"]');
    expect(jsonPath(['a"b'])).toBe('$["a\\"b"]');
  });
});

describe('jsonRows — 펼친 줄만', () => {
  it('맨 위만 펼치면 맨 위 + 자식 한 겹', () => {
    const rows = jsonRows(scene, new Set(['$']));
    expect(rows.map((r) => r.id)).toEqual(['$', '$.id', '$.title', '$["line count"]', '$.published', '$.voice', '$.lines']);
    expect(rows[6]).toMatchObject({ kind: 'array', size: 2, level: 2, posinset: 6, setsize: 6, parentId: '$' });
    expect(rows.map((r) => r.kind)).toEqual(['object', 'string', 'string', 'number', 'boolean', 'null', 'array']);
  });
  it('부모가 닫히면 자식이 펼쳐져 있어도 숨는다', () => expect(jsonRows(scene, new Set(['$.lines'])).map((r) => r.id)).toEqual(['$']));
  it('expandedToDepth — 깊이만큼 묶음을 펼친다', () => {
    expect([...expandedToDepth(scene, 0)]).toEqual([]);
    expect([...expandedToDepth(scene, 1)]).toEqual(['$']);
    expect([...expandedToDepth(scene, 2)]).toEqual(['$', '$.lines']);
    expect(expandedToDepth(scene, 3).has('$.lines[1]')).toBe(true);
  });
  it('큰 배열은 pageSize 칸 + 「더 보기」 줄 하나, shown 만큼 이어 그린다', () => {
    const big = Array.from({ length: 250 }, (_, i) => i);
    const rows = jsonRows(big, new Set(['$']), new Map(), 100);
    expect(rows).toHaveLength(1 + 100 + 1);
    expect(rows.at(-1)).toMatchObject({ id: '$#more', more: 150, next: '$[100]', posinset: 101, setsize: 101, parentId: '$' });
    const more = jsonRows(big, new Set(['$']), new Map([['$', 200]]), 100);
    expect(more.at(-1)).toMatchObject({ more: 50, next: '$[200]' });
    expect(jsonRows(big, new Set(['$']), new Map([['$', 300]]), 100)).toHaveLength(251);
  });
});

describe('값', () => {
  it('종류', () => {
    expect([jsonKind(null), jsonKind([]), jsonKind({}), jsonKind('a'), jsonKind(1), jsonKind(false), jsonKind(undefined)]).toEqual(['null', 'array', 'object', 'string', 'number', 'boolean', 'other']);
  });
  it('복사 글 — 글자는 따옴표 없이, 묶음은 들여 쓴 JSON', () => {
    expect(jsonCopyText('첫 인사')).toBe('첫 인사');
    expect(jsonCopyText(3)).toBe('3');
    expect(jsonCopyText(null)).toBe('null');
    expect(jsonCopyText({ a: [1] })).toBe('{\n  "a": [\n    1\n  ]\n}');
  });
});

describe('서버 그림', () => {
  const html = (value: unknown, extra: Record<string, unknown> = {}) => renderToStaticMarkup(h(JsonViewer, { value, label: '장면 원본', ...extra }));
  it('tree · treeitem 과 깊이 · 자리 · 펼침', () => {
    const out = html(scene);
    expect(out).toContain('role="tree"');
    expect(out).toContain('aria-label="장면 원본"');
    expect(out.match(/role="treeitem"/g)).toHaveLength(7);
    expect(out).toContain('aria-expanded="true"');
    expect(out).toContain('aria-expanded="false"');
    expect(out).toContain('2개');
    expect(out).toContain('경로 복사');
  });
  it('값 안의 HTML 은 글자로만', () => {
    const out = html({ note: '<img src=x onerror=alert(1)>' });
    expect(out).not.toContain('<img');
    expect(out).toContain('&lt;img src=x onerror=alert(1)&gt;');
  });
  it('copyable=false 면 위 줄이 없다 · 큰 배열은 더 보기', () => {
    expect(html(scene, { copyable: false })).not.toContain('경로 복사');
    expect(html(Array.from({ length: 5 }, (_, i) => i), { pageSize: 2 })).toContain('2개 더 보기');
  });
});
