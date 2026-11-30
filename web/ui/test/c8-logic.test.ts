// 새 부품 C8 — DataTable 열 선택 · TreeTable 키보드(APG treegrid) · FileList 파일 종류 · TagGroup · Toolbar 넘침 · TransferList 옮기기 · formatBytes
import { describe, expect, it } from 'vitest';
import { toolbarFit } from '../src/actions/Toolbar.tsx';
import { shownColumns } from '../src/backoffice/DataTable.tsx';
import { fileKind } from '../src/backoffice/FileList.tsx';
import { transferFilter, transferMove, type TransferOption } from '../src/backoffice/TransferList.tsx';
import { treeGridKey, type TreeTableNode } from '../src/backoffice/TreeTable.tsx';
import { tagGroupFit } from '../src/data-display/TagGroup.tsx';
import { visibleTreeItems } from '../src/data-display/Tree.tsx';
import { formatBytes } from '../src/lib/format.ts';

describe('formatBytes — 1024 단위, 숫자와 단위를 붙여 쓴다', () => {
  it('바이트 · KB · MB', () => {
    expect(formatBytes(0, { locale: 'ko-KR' })).toBe('0B');
    expect(formatBytes(512, { locale: 'ko-KR' })).toBe('512B');
    expect(formatBytes(4812, { locale: 'ko-KR' })).toBe('4.7KB');
    expect(formatBytes(2 * 1024 * 1024, { locale: 'ko-KR' })).toBe('2MB');
    expect(formatBytes(15.4 * 1024 * 1024, { locale: 'ko-KR' })).toBe('15MB');
    expect(formatBytes(3.5 * 1024 ** 3, { locale: 'ko-KR' })).toBe('3.5GB');
  });
  it('반올림해 1024 가 되면 다음 단위', () => expect(formatBytes(1024 * 1024 - 1, { locale: 'ko-KR' })).toBe('1MB'));
  it('언어마다 소수점', () => expect(formatBytes(4812, { locale: 'de-DE' })).toBe('4,7KB'));
  it('언어를 빠뜨리면 멈춘다', () => expect(() => formatBytes(1, { locale: '' })).toThrow());
});

describe('shownColumns — 숨긴 열을 빼되 하나는 남긴다', () => {
  const cols = [{ key: 'id' }, { key: 'name' }, { key: 'n' }];
  it('숨긴 열만 뺀다 (모르는 key 는 무시)', () => expect(shownColumns(cols, ['name', 'zzz']).map((c) => c.key)).toEqual(['id', 'n']));
  it('숨긴 것이 없으면 그대로 (같은 배열)', () => expect(shownColumns(cols, [])).toBe(cols));
  it('다 숨기면 첫 열은 보인다', () => expect(shownColumns(cols, ['id', 'name', 'n']).map((c) => c.key)).toEqual(['id']));
});

describe('treeGridKey — WAI-ARIA APG treegrid', () => {
  type R = { name: string };
  const nodes: TreeTableNode<R>[] = [
    { id: 'u1', label: '단원 1', row: { name: '단원 1' }, children: [{ id: 'a', label: '첫 인사', row: { name: '첫 인사' } }, { id: 'b', label: '자기소개', row: { name: '자기소개' } }] },
    { id: 'u2', label: '단원 2', row: { name: '단원 2' }, children: [{ id: 'c', label: '교실', row: { name: '교실' } }] },
  ];
  const ex = new Set(['u1']);
  const v = visibleTreeItems(nodes, ex);
  const key = (id: string, col: number, k: string, ctrl = false) => treeGridKey(v, ex, { id, col }, k, 3, ctrl);

  it('행: ↓ ↑ 는 다음 · 이전 행, 끝에서는 그대로', () => {
    expect(key('u1', -1, 'ArrowDown')).toEqual({ focus: { id: 'a', col: -1 } });
    expect(key('a', -1, 'ArrowUp')).toEqual({ focus: { id: 'u1', col: -1 } });
    expect(key('u2', -1, 'ArrowDown')).toBeNull();
  });
  it('행: → 는 닫힌 부모를 펼치고, 펼친 행 · 잎에서는 첫 칸으로', () => {
    expect(key('u2', -1, 'ArrowRight')).toEqual({ expand: 'u2' });
    expect(key('u1', -1, 'ArrowRight')).toEqual({ focus: { id: 'u1', col: 0 } });
    expect(key('a', -1, 'ArrowRight')).toEqual({ focus: { id: 'a', col: 0 } });
  });
  it('행: ← 는 펼친 행을 접고, 아니면 부모 행으로', () => {
    expect(key('u1', -1, 'ArrowLeft')).toEqual({ collapse: 'u1' });
    expect(key('b', -1, 'ArrowLeft')).toEqual({ focus: { id: 'u1', col: -1 } });
    expect(key('u2', -1, 'ArrowLeft')).toBeNull();
  });
  it('행: Home · End 는 첫 · 끝 행', () => {
    expect(key('b', -1, 'Home')).toEqual({ focus: { id: 'u1', col: -1 } });
    expect(key('u1', -1, 'End')).toEqual({ focus: { id: 'u2', col: -1 } });
  });
  it('칸: ←→ 는 옆 칸, 첫 칸에서 ← 는 행으로, 끝 칸에서 → 는 그대로', () => {
    expect(key('a', 0, 'ArrowRight')).toEqual({ focus: { id: 'a', col: 1 } });
    expect(key('a', 2, 'ArrowRight')).toBeNull();
    expect(key('a', 1, 'ArrowLeft')).toEqual({ focus: { id: 'a', col: 0 } });
    expect(key('a', 0, 'ArrowLeft')).toEqual({ focus: { id: 'a', col: -1 } });
  });
  it('칸: ↓ ↑ 는 같은 열의 다음 · 이전 행', () => {
    expect(key('a', 2, 'ArrowDown')).toEqual({ focus: { id: 'b', col: 2 } });
    expect(key('a', 2, 'ArrowUp')).toEqual({ focus: { id: 'u1', col: 2 } });
  });
  it('칸: Home · End 는 그 행의 첫 · 끝 칸, Ctrl 과 함께면 같은 열의 첫 · 끝 행', () => {
    expect(key('b', 1, 'Home')).toEqual({ focus: { id: 'b', col: 0 } });
    expect(key('b', 1, 'End')).toEqual({ focus: { id: 'b', col: 2 } });
    expect(key('b', 1, 'Home', true)).toEqual({ focus: { id: 'u1', col: 1 } });
    expect(key('b', 1, 'End', true)).toEqual({ focus: { id: 'u2', col: 1 } });
  });
  it('다른 키 · 없는 행은 넘긴다', () => {
    expect(key('a', -1, 'x')).toBeNull();
    expect(key('zz', -1, 'ArrowDown')).toBeNull();
  });
});

describe('fileKind — 아이콘을 고를 파일 종류', () => {
  it('MIME 으로', () => {
    expect(fileKind('a.bin', 'image/png')).toBe('image');
    expect(fileKind('a.bin', 'audio/wav')).toBe('audio');
    expect(fileKind('a.bin', 'video/mp4')).toBe('video');
  });
  it('MIME 이 없으면 확장자로 (대소문자 무시)', () => {
    expect(fileKind('S-1040_lines.CSV')).toBe('sheet');
    expect(fileKind('대본.xlsx')).toBe('sheet');
    expect(fileKind('voices.zip')).toBe('archive');
    expect(fileKind('scene.json')).toBe('code');
    expect(fileKind('memo.txt')).toBe('text');
    expect(fileKind('voice.m4a')).toBe('audio');
    expect(fileKind('README')).toBe('other');
  });
});

describe('tagGroupFit — 정한 줄 수 안에 들어가는 태그 수 (+N 자리 포함)', () => {
  // 폭 100, 태그 폭 30, 사이 8 → 한 줄에 3개 (0–30, 38–68, 76–106 은 넘침 → 실제로는 둘째 줄)
  const rects = [
    { top: 0, right: 30 },
    { top: 0, right: 68 },
    { top: 40, right: 30 },
    { top: 40, right: 68 },
    { top: 80, right: 30 },
  ];
  it('다 들어가면 전부', () => expect(tagGroupFit(rects, 3, 100, 24, 8)).toBe(5));
  it('넘치면 +N 이 들어갈 자리를 남긴다', () => {
    // 첫 줄 둘 — 둘째(68) + 8 + 24 = 100 ≤ 100 이라 둘 다 남는다
    expect(tagGroupFit(rects, 1, 100, 24, 8)).toBe(2);
    // +N 이 30 이면 둘째를 빼야 한다
    expect(tagGroupFit(rects, 1, 100, 30, 8)).toBe(1);
  });
  it('두 줄', () => expect(tagGroupFit(rects, 2, 100, 24, 8)).toBe(4));
  it('줄 끝에 자리가 없어도 +N 이 다음(허용된) 줄로 내려가면 된다', () => {
    const wide = [
      { top: 0, right: 100 },
      { top: 40, right: 100 },
      { top: 80, right: 30 },
    ];
    expect(tagGroupFit(wide, 2, 100, 24, 8)).toBe(1);
  });
  it('태그가 없으면 0', () => expect(tagGroupFit([], 1, 100, 24, 8)).toBe(0));
});

describe('toolbarFit — 막대에 남길 칸 수 (더 보기 자리 포함)', () => {
  it('다 들어가면 전부 (더 보기 자리는 잡지 않는다)', () => expect(toolbarFit([40, 40, 40], 136, 36, 4)).toBe(3));
  it('넘치면 더 보기 자리를 남기고 앞에서부터', () => {
    // 셋 다 두면 128 > 124 — 둘 + 더 보기 = 40 + 4 + 40 + 4 + 36 = 124
    expect(toolbarFit([40, 40, 40], 124, 36, 4)).toBe(2);
    expect(toolbarFit([40, 40, 40], 80, 36, 4)).toBe(1);
    expect(toolbarFit([40, 40, 40], 30, 36, 4)).toBe(0);
  });
  it('칸이 없으면 0', () => expect(toolbarFit([], 100, 36, 4)).toBe(0));
});

describe('TransferList — 거르기 · 옮기기', () => {
  const options: TransferOption[] = [
    { value: 'a', label: '첫 인사' },
    { value: 'b', label: '자기소개' },
    { value: 'c', label: 'Classroom' },
    { value: 'd', label: '교실', disabled: true },
  ];
  it('거르기는 글자 일부 · 대소문자 무시, 빈 검색어는 전부', () => {
    expect(transferFilter(options, 'class').map((o) => o.value)).toEqual(['c']);
    expect(transferFilter(options, '  ')).toBe(options);
  });
  it('추가하면 보기 순서대로 들어간다', () => expect(transferMove(options, ['c'], ['a'], 'chosen')).toEqual(['a', 'c']));
  it('제거하면 뺀다', () => expect(transferMove(options, ['a', 'c'], ['c'], 'available')).toEqual(['a']));
  it('비활성 항목은 옮기지 않는다', () => {
    expect(transferMove(options, [], ['a', 'd'], 'chosen')).toEqual(['a']);
    expect(transferMove(options, ['d'], ['d'], 'available')).toEqual(['d']);
  });
});
