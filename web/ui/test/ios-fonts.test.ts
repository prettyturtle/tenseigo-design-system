import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// SwiftUI 패키지의 글꼴 바이너리가 ios/FONTS.md 에 적은 원본 그대로인지 — 바이너리 교체는 diff 에 보이지 않는다.
// Swift 테스트(FontTests)도 같은 대조를 하지만 CI 가 iOS 를 돌리기 전까지는 여기가 CI 의 관문이다
const repo = new URL('../../../', import.meta.url);
const folder = new URL('ios/Sources/TenseigoUI/Resources/Fonts/', repo);

describe('iOS 글꼴 무결성', () => {
  const table = [...readFileSync(new URL('ios/FONTS.md', repo), 'utf8').matchAll(/^\| `([\w.-]+\.ttf)` \|.*\| `([0-9a-f]{64})` \|$/gm)].map((m) => [m[1]!, m[2]!] as const);

  it('FONTS.md 표가 폴더의 글꼴 전부를 적는다', () => {
    expect(table.length).toBeGreaterThan(0);
    expect(readdirSync(folder).filter((f) => f.endsWith('.ttf')).sort()).toEqual(table.map(([f]) => f).sort());
  });

  it.each(table)('%s 의 SHA-256 이 FONTS.md 와 같다', (file, hash) => {
    expect(createHash('sha256').update(readFileSync(new URL(file, folder))).digest('hex')).toBe(hash);
  });

  it('라이선스(OFL)가 글꼴과 함께 앱에 실린다', () => {
    expect(readdirSync(folder).filter((f) => f.endsWith('.txt')).sort()).toEqual(['OFL-NotoSansJP.txt', 'OFL-Pretendard.txt']);
  });
});
