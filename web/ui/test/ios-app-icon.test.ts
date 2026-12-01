import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { appIconSvg, OUTPUT_PNG, OUTPUT_STAMP, OUTPUT_SVG, SOURCE, sha256 } from '../scripts/ios-app-icon.ts';

// iOS 앱 아이콘이 저장소 공용 로고 표식(favicon.svg)에서 나왔는지 — 원본 틀을 바꾸면 ios-app-icon 을 다시 돌려야 여기를 지난다
const repo = new URL('../../../', import.meta.url);
const read = (p: string) => readFileSync(new URL(p, repo));
const favicon = read(SOURCE).toString('utf8');

/** 원본에서 바탕 모서리 속성 한 조각만 빠졌는지 — 변환과 다른 방법(앞뒤로 같은 부분을 걷어 남는 조각)으로 본다 */
function onlyRadiusRemoved(before: string, after: string): boolean {
  let i = 0;
  while (i < after.length && before[i] === after[i]) i++;
  const removed = before.slice(i, i + before.length - after.length);
  const rebuilt = before.slice(0, i) + before.slice(i + removed.length);
  const rect = /<rect\b[^>]*>/.exec(after)?.[0] ?? '';
  return /^(?:\s+rx="[^"]*"|rx="[^"]*"\s+)$/.test(removed) && rebuilt === after && !/\br[xy]=/.test(rect);
}

describe('iOS 앱 아이콘', () => {
  it('AppIcon.svg 는 favicon.svg 에서 만든 그림', () => {
    expect(read(OUTPUT_SVG).toString('utf8')).toBe(appIconSvg(favicon));
  });

  it('바탕 네모의 둥근 모서리 말고는 바꾸지 않는다', () => {
    expect(onlyRadiusRemoved(favicon, appIconSvg(favicon))).toBe(true);
    // 검사 자체가 틀린 변환을 잡는지
    expect(onlyRadiusRemoved(favicon, favicon.replace('転', '転転'))).toBe(false);
    expect(onlyRadiusRemoved(favicon, favicon.replace(/\s+rx="[^"]*"/, ' ry="9"'))).toBe(false);
    expect(() => appIconSvg('<svg><rect width="1" height="1"/></svg>')).toThrow(/rect rx/);
    expect(() => appIconSvg('<svg><rect width="1" rx="2" ry="2"/></svg>')).toThrow(/ry/);
  });

  it('AppIcon.png 는 지금 SVG 로 그린 그림(도장 해시가 같다)', () => {
    expect(read(OUTPUT_STAMP).toString('utf8').trim(), 'PNG 가 낡았습니다 — pnpm --filter @tenseigo/ui ios-app-icon').toBe(sha256(read(OUTPUT_SVG).toString('utf8')));
  });

  it('AppIcon.png 는 1024 × 1024 이고 투명한 칸이 없다(App Store 는 알파 아이콘을 받지 않는다)', () => {
    const png = read(OUTPUT_PNG);
    expect(png.subarray(1, 4).toString('ascii')).toBe('PNG');
    // IHDR: 너비 · 높이(4바이트씩), 비트 깊이, 색 형식 — 2(RGB) 여야 알파가 없다
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1024, 1024]);
    expect(png[25]).toBe(2);
  });
});
