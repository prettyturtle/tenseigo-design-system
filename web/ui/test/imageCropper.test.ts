// ImageCropper — 돌림 좌표 · 틀을 덮는 배율 · 가두기 · 끌기 · 원본 픽셀 칸 · 서버 그림(canvas 없이, 잰 값 없이)
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { clampCrop, cropRect, cropScale, DEFAULT_CROP, fromRotated, ImageCropper, panCrop, toRotated, type CropRotation } from '../src/inputs/ImageCropper.tsx';

const img = { width: 400, height: 200 };
const frame = { width: 100, height: 100 };

describe('돌림 좌표', () => {
  it('90° 는 왼쪽 위가 오른쪽 위로', () => {
    expect(toRotated({ x: 0, y: 0 }, 90)).toEqual({ x: 1, y: 0 });
    expect(toRotated({ x: 0, y: 0 }, 270)).toEqual({ x: 0, y: 1 });
  });
  it('되돌리면 제자리', () => {
    for (const r of [0, 90, 180, 270] as CropRotation[]) {
      const p = fromRotated(toRotated({ x: 0.2, y: 0.7 }, r), r);
      expect(p.x).toBeCloseTo(0.2);
      expect(p.y).toBeCloseTo(0.7);
    }
  });
});

describe('배율 · 가두기', () => {
  it('cover — 짧은 변이 틀에 맞는다, 돌리면 변이 바뀐다', () => {
    expect(cropScale(img, frame, { zoom: 1, rotation: 0 })).toEqual({ scale: 0.5, width: 200, height: 100 });
    expect(cropScale(img, frame, { zoom: 2, rotation: 90 })).toEqual({ scale: 1, width: 200, height: 400 });
  });
  it('빈 곳이 보이지 않게 가운데 점과 확대를 가둔다', () => {
    expect(clampCrop({ x: 0, y: 0, zoom: 1, rotation: 0 }, img, frame)).toEqual({ x: 0.25, y: 0.5, zoom: 1, rotation: 0 });
    expect(clampCrop({ ...DEFAULT_CROP, zoom: 9 }, img, frame).zoom).toBe(3);
    expect(clampCrop({ ...DEFAULT_CROP, zoom: 0.2 }, img, frame).zoom).toBe(1);
  });
  it('끌면 그림이 손가락을 따라간다 (오른쪽으로 끌면 틀 가운데는 원본의 왼쪽)', () => {
    const s = panCrop(DEFAULT_CROP, 40, 0, img, frame);
    expect(s.x).toBeCloseTo(0.3);
    expect(s.y).toBe(0.5);
    expect(panCrop(DEFAULT_CROP, 999, 0, img, frame).x).toBe(0.25);
  });
});

describe('cropRect — 원본 픽셀', () => {
  it('처음 상태는 가운데 정사각형', () => expect(cropRect(DEFAULT_CROP, img, 1)).toEqual({ x: 100, y: 0, width: 200, height: 200, rotation: 0 }));
  it('확대하면 칸이 줄고, 비율이 바뀌면 칸도', () => {
    expect(cropRect({ ...DEFAULT_CROP, zoom: 2 }, img, 1)).toEqual({ x: 150, y: 50, width: 100, height: 100, rotation: 0 });
    expect(cropRect(DEFAULT_CROP, img, 2)).toEqual({ x: 0, y: 0, width: 400, height: 200, rotation: 0 });
  });
  it('90° 돌리면 원본에서는 세로로 긴 칸 (틀이 가로로 길 때)', () => {
    const r = cropRect({ x: 0.5, y: 0.5, zoom: 1, rotation: 90 }, img, 2);
    // 돌린 그림은 200×400, 틀 2:1 을 덮으면 200×100 → 원본에서는 100×200
    expect(r).toEqual({ x: 150, y: 0, width: 100, height: 200, rotation: 90 });
  });
});

describe('서버 그림', () => {
  const out = renderToStaticMarkup(h(ImageCropper, { src: '/a.jpg', alt: '프로필 사진', aspect: 16 / 9 }));
  it('잰 값 없이 CSS 로 틀을 채우고, 조작은 버튼 · Slider', () => {
    expect(out).toContain('object-cover');
    expect(out).not.toContain('translate(');
    expect(out).toContain('aria-label="자를 영역"');
    expect(out).toContain('aria-label="왼쪽으로 회전"');
    expect(out).toContain('type="range"');
    expect(out).not.toContain('적용');
  });
  it('onApply 가 있을 때만 적용 버튼', () => {
    expect(renderToStaticMarkup(h(ImageCropper, { src: '/a.jpg', alt: 'a', onApply: () => {} }))).toContain('적용');
  });
});
