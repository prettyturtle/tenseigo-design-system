// 새 부품 C8 — 서버 그림: 새 속성을 안 쓰면 그대로, 쓰면 계약대로. 재기 전 첫 그림은 브라우저 폭에 기대지 않는다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/actions/Button.tsx';
import { Toolbar } from '../src/actions/Toolbar.tsx';
import { DataTable } from '../src/backoffice/DataTable.tsx';
import { FileDropzone } from '../src/backoffice/FileDropzone.tsx';
import { FileList } from '../src/backoffice/FileList.tsx';
import { TransferList } from '../src/backoffice/TransferList.tsx';
import { TreeTable } from '../src/backoffice/TreeTable.tsx';
import { TagGroup } from '../src/data-display/TagGroup.tsx';

const html = (node: unknown) => renderToStaticMarkup(node as never);
type Row = { id: string; name: string; n: number };
const rows: Row[] = [
  { id: 'a', name: '하나', n: 3 },
  { id: 'b', name: '둘', n: 5 },
];
const columns = [
  { key: 'id', header: 'ID', width: 60 },
  { key: 'name', header: '이름' },
  { key: 'n', header: '수', align: 'end' as const },
];
const table = (extra: object = {}) => html(h(DataTable as never, { label: '목록', columns, rows, rowId: (r: Row) => r.id, ...extra }));

describe('DataTable — 열 선택 · 행 높이', () => {
  it('안 쓰면 단추도 좁은 행도 없다', () => {
    const out = table();
    expect(out).not.toContain('표시할 열 선택');
    expect(out).not.toContain('좁게 보기');
    expect(out).not.toMatch(/\bh-8\b/);
  });
  it('columnsMenu · densityToggle 이면 위 막대 오른쪽에 두 단추', () => {
    const out = table({ columnsMenu: true, densityToggle: true });
    expect(out).toContain('aria-label="표시할 열 선택"');
    expect(out).toContain('aria-haspopup="dialog"');
    expect(out).toMatch(/aria-label="좁게 보기"[^>]*aria-pressed="false"|aria-pressed="false"[^>]*aria-label="좁게 보기"/);
  });
  it('숨긴 열은 머리 · 칸 · 열 폭에서 빠진다', () => {
    const out = table({ hiddenColumns: ['name'] });
    expect(out).not.toContain('>이름<');
    expect(out).not.toContain('하나');
    expect((out.match(/<col[\s/>]/g) ?? []).length).toBe(2);
  });
  it('compact 는 행이 h-8', () => {
    const out = table({ density: 'compact' });
    expect(out).toMatch(/\bh-8\b/);
    expect(out).not.toMatch(/<td[^>]*\bh-10\b/);
  });
});

describe('Toolbar — 넘침', () => {
  const item = (v: string) => ({ value: v, label: v, onSelect: () => {}, node: h(Button, { variant: 'ghost', size: 'sm' }, v) });
  it('재기 전에는 넘침 칸을 다 그리고(가로로만 자름) 더 보기는 아직 없다 · 재는 줄은 막대 밖에 숨긴다', () => {
    const out = html(h(Toolbar, { label: '서식', overflow: [item('굵게'), item('기울임')], children: h(Button, {}, '저장') }));
    expect(out).toContain('flex-nowrap');
    expect(out).toContain('overflow-x-clip');
    expect(out).not.toContain('aria-haspopup="menu"');
    const [bar, ruler] = out.split('</div><div aria-hidden');
    expect((bar!.match(/굵게/g) ?? []).length).toBe(1);
    expect(ruler).toContain('inert');
  });
  it('세로 막대는 넘침 칸을 그냥 이어 그린다', () => {
    const out = html(h(Toolbar, { label: '서식', orientation: 'vertical', overflow: [item('굵게')], children: null }));
    expect(out).toContain('굵게');
    expect(out).not.toContain('aria-hidden');
  });
});

describe('TreeTable — treegrid', () => {
  const nodes = [
    { id: 'u1', label: '단원 1', row: { n: 2 }, children: [{ id: 'a', label: '첫 인사', row: { n: 1 } }] },
    { id: 'u2', label: '단원 2', row: { n: 0 } },
  ];
  const out = html(h(TreeTable as never, { label: '교육 과정', columns: [{ key: 'name', header: '이름' }, { key: 'n', header: '장면 수', align: 'end' }], nodes, defaultExpanded: ['u1'] }));
  it('role · 깊이 · 펼침', () => {
    expect(out).toContain('role="treegrid"');
    expect(out).toMatch(/data-id="u1"[^>]*aria-level="1"[^>]*aria-expanded="true"/);
    expect(out).toMatch(/data-id="a"[^>]*aria-level="2"/);
    expect(out).not.toMatch(/data-id="u2"[^>]*aria-expanded/);
    expect(out).toContain('role="gridcell"');
  });
  it('Tab 자리는 하나 (첫 행)', () => {
    expect((out.match(/tabindex="0"/g) ?? []).length).toBe(1);
    expect(out).toMatch(/data-id="u1"[^>]*tabindex="0"/);
  });
  it('깊이만큼 들여 쓴다', () => expect(out).toContain('padding-inline-start:calc(var(--space-6) * 1)'));
});

describe('FileList — 상태', () => {
  const files = [
    { id: '1', name: 'S-1040_lines.csv', size: 4812, status: 'done' as const },
    { id: '2', name: 'voice.wav', size: 2 * 1024 * 1024, type: 'audio/wav', status: 'uploading' as const, progress: 0.42 },
    { id: '3', name: 'bg.png', status: 'error' as const },
    { id: '4', name: 'old.csv', status: 'removed' as const },
  ];
  const out = html(h(FileList, { files, onRemove: () => {}, onRetry: () => {}, onRestore: () => {} }));
  it('크기 · 상태 글자', () => {
    expect(out).toContain('4.7KB');
    expect(out).toContain('업로드됨');
    expect(out).toContain('업로드 중 42%');
    expect(out).toContain('업로드하지 못했어요. 다시 시도해 주세요.');
    expect(out).toContain('제거됨');
  });
  it('업로드 중은 진행 막대와 취소, 실패는 다시 시도, 제거됨은 되돌리기', () => {
    expect(out).toContain('role="progressbar"');
    expect(out).toContain('aria-label="voice.wav 업로드 취소"');
    expect(out).toContain('aria-label="S-1040_lines.csv 제거"');
    expect(out).toContain('다시 시도');
    expect(out).toContain('되돌리기');
    expect(out).not.toContain('aria-label="old.csv 제거"');
  });
  it('단추 함수를 안 주면 단추가 없다', () => {
    const bare = html(h(FileList, { files }));
    expect(bare).not.toContain('<button');
  });
  it('FileDropzone 의 fileList 로 놓는 곳 아래에 함께', () => {
    const with_ = html(h(FileDropzone, { onFiles: () => {}, fileList: { files: files.slice(0, 1) }, className: 'mt-2' }));
    expect(with_).toMatch(/^<div class="flex flex-col gap-3 mt-2">/);
    expect(with_).toContain('aria-label="올린 파일"');
    expect(html(h(FileDropzone, { onFiles: () => {} }))).not.toContain('올린 파일');
  });
});

describe('TagGroup — 서버 그림', () => {
  it('태그를 다 그리고 정한 줄 높이로 자른다 (+N 은 화면이 뜬 뒤)', () => {
    const out = html(h(TagGroup, { tags: ['배구부', '선배', { label: '敬語', lang: 'ja' }], lines: 2, size: 'sm' }));
    expect(out).toContain('max-height:calc(var(--spacing) * 12 + var(--space-2) * 1)');
    expect(out).toContain('aria-label="태그"');
    expect(out).not.toContain('aria-haspopup');
    expect(out).toContain('lang="ja"');
  });
});

describe('TransferList — 두 목록', () => {
  const options = [
    { value: 'a', label: '첫 인사' },
    { value: 'b', label: '자기소개' },
    { value: 'c', label: '교실', disabled: true },
  ];
  const out = html(h(TransferList, { options, defaultValue: ['b'] }));
  it('여러 개 고르는 listbox 둘 · 이름 · 개수', () => {
    expect((out.match(/role="listbox"/g) ?? []).length).toBe(2);
    expect(out).toContain('aria-multiselectable="true"');
    expect(out).toContain('추가할 수 있는 항목');
    expect(out).toContain('추가한 항목');
    expect(out).toContain('2개');
    expect(out).toContain('1개');
  });
  it('옮기기 단추 넷 — 고른 것이 없으면 「선택한 항목」 단추는 꺼져 있다', () => {
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*aria-label="선택한 항목 추가"|aria-label="선택한 항목 추가"[^>]*disabled=""/);
    expect(out).toContain('aria-label="모두 추가"');
    expect(out).toContain('aria-label="모두 제거"');
  });
  it('비활성 항목은 aria-disabled', () => expect(out).toMatch(/role="option"[^>]*aria-disabled="true"/));
});
