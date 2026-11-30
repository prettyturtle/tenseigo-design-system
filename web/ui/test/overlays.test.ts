import { describe, expect, it } from 'vitest';
import { badgeLabel } from '../src/feedback/Badge.tsx';
import { progressRatio } from '../src/feedback/Progress.tsx';
import { DIALOG_VARIANTS, orderDialogActions, type DialogAction } from '../src/overlays/Dialog.tsx';
import { placeFloating } from '../src/overlays/floating.ts';

describe('Dialog 변형 표 (DESIGN.md 변형 목록)', () => {
  it('바깥 눌러 닫기: 알림·확인·축하만', () => {
    const outside = Object.entries(DIALOG_VARIANTS)
      .filter(([, v]) => v.closeOnOutside)
      .map(([k]) => k)
      .sort();
    expect(outside).toEqual(['alert', 'celebration', 'confirm']);
  });
  it('위험은 처음 포커스가 취소, 세로 버튼은 세로 배치', () => {
    expect(DIALOG_VARIANTS.danger.initialFocus).toBe('cancel');
    expect(DIALOG_VARIANTS.confirm.initialFocus).toBe('confirm');
    expect(DIALOG_VARIANTS.stacked.layout).toBe('column');
    expect(DIALOG_VARIANTS.confirm.layout).toBe('row');
  });

  const a: DialogAction[] = [
    { value: 'ok', label: '확인', role: 'confirm' },
    { value: 'no', label: '취소', role: 'cancel' },
  ];
  it('가로 배치는 취소 왼쪽 · 확인 오른쪽 (넘긴 순서와 상관없이)', () => {
    expect(orderDialogActions(a, 'row').map((x) => x.value)).toEqual(['no', 'ok']);
  });
  it('세로 배치는 취소가 맨 아래', () => {
    const three: DialogAction[] = [{ value: 'no', label: '취소', role: 'cancel' }, { value: 'save', label: '저장하고 나가기', role: 'confirm' }, { value: 'discard', label: '저장 안 하고 나가기' }];
    expect(orderDialogActions(three, 'column').map((x) => x.value)).toEqual(['save', 'discard', 'no']);
  });
});

describe('placeFloating — 앵커 옆에 띄우기', () => {
  const viewport = { width: 390, height: 800 };
  const panel = { width: 200, height: 120 };
  it('아래 공간이 있으면 아래, 가운데 정렬', () => {
    const p = placeFloating({ anchor: { top: 100, left: 150, width: 90, height: 40 }, panel, viewport, placement: 'bottom', align: 'center', gap: 8, margin: 12 });
    expect(p).toEqual({ top: 148, left: 95, placement: 'bottom' });
  });
  it('아래가 모자라면 위로 뒤집는다', () => {
    const p = placeFloating({ anchor: { top: 700, left: 150, width: 90, height: 40 }, panel, viewport, placement: 'bottom', align: 'center', gap: 8, margin: 12 });
    expect(p.placement).toBe('top');
    expect(p.top).toBe(700 - 8 - 120);
  });
  it('화면 가장자리를 넘지 않게 좌우를 당긴다', () => {
    const p = placeFloating({ anchor: { top: 100, left: 340, width: 40, height: 40 }, panel, viewport, placement: 'bottom', align: 'start', gap: 8, margin: 12 });
    expect(p.left).toBe(390 - 12 - 200);
    const q = placeFloating({ anchor: { top: 100, left: 0, width: 40, height: 40 }, panel, viewport, placement: 'bottom', align: 'end', gap: 8, margin: 12 });
    expect(q.left).toBe(12);
  });
});

describe('Progress · Badge 값', () => {
  it('진행률은 0–1 로 자른다', () => {
    expect(progressRatio(3, 8)).toBe(0.375);
    expect(progressRatio(-1, 8)).toBe(0);
    expect(progressRatio(12, 8)).toBe(1);
    expect(progressRatio(1, 0)).toBe(0);
  });
  it('숫자 배지는 max 를 넘으면 max+', () => {
    expect(badgeLabel(7)).toBe('7');
    expect(badgeLabel(120)).toBe('99+');
    expect(badgeLabel(12, 9)).toBe('9+');
  });
});
