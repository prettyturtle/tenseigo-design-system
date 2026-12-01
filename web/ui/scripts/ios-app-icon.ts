/**
 * 저장소 공용 로고 표식(web/ui/brand/favicon.svg)에서 iOS 앱 아이콘을 만든다 — 카탈로그 · 데모 앱이 같은 그림을 쓴다.
 * iOS 가 아이콘 모서리를 스스로 둥글게 자르므로 바탕 모서리(rx)만 빼고 그대로 꽉 채운다. 글자 · 색 · 점은 원본 그대로.
 *   ios/Catalog/AppIcon.svg          — 원본에서 만든 그림(테스트가 원본과 대조)
 *   ios/Catalog/AppIcon.png.sha256   — PNG 를 그린 SVG 의 해시(테스트가 SVG 와 대조 — PNG 가 낡으면 걸린다)
 *   ios/Catalog/Resources/Assets.xcassets/AppIcon.appiconset/AppIcon.png — 1024 그림(rsvg-convert 로)
 * 실행: pnpm --filter @tenseigo/ui ios-app-icon   (맥 · brew install librsvg)
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = join(import.meta.dirname, '../../../');
export const SOURCE = 'web/ui/brand/favicon.svg';
export const OUTPUT_SVG = 'ios/Catalog/AppIcon.svg';
export const OUTPUT_STAMP = 'ios/Catalog/AppIcon.png.sha256';
export const OUTPUT_PNG = 'ios/Catalog/Resources/Assets.xcassets/AppIcon.appiconset/AppIcon.png';
// 글자를 그릴 글꼴 — 원본 font-family 의 첫 글꼴. 없으면 rsvg 가 조용히 다른 글꼴로 그리므로 먼저 확인한다
const FONT = 'Hiragino Sans';

export const sha256 = (text: string) => createHash('sha256').update(text).digest('hex');

/** 파비콘 → 앱 아이콘: 바탕 네모의 둥근 모서리만 뺀다(그 밖은 한 글자도 바꾸지 않는다) */
export function appIconSvg(favicon: string): string {
  const out = favicon.replace(/(<rect\b[^>]*?)\s+rx="[^"]*"/, '$1');
  if (out === favicon) throw new Error('ios-app-icon: favicon.svg 의 바탕 네모(rect rx)를 찾지 못했습니다 — 원본 틀이 바뀌었으면 이 변환도 고치세요');
  if (/<rect\b[^>]*\br[xy]=/.test(out)) throw new Error('ios-app-icon: 바탕 네모에 둥근 모서리(rx · ry)가 남았습니다');
  return out;
}

function run(cmd: string, args: string[], hint: string): string {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8' });
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') throw new Error(`ios-app-icon: ${cmd} 가 없습니다 — ${hint}`);
    throw e;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const svg = appIconSvg(readFileSync(join(repo, SOURCE), 'utf8'));
  const matched = run('fc-match', ['-f', '%{family}', `${FONT}:bold`], 'brew install librsvg 가 함께 설치합니다');
  // 첫 이름이 정확히 같아야 — Hiragino Sans GB(중국어 간체)처럼 앞부분만 같은 글꼴은 다른 글자 모양이다
  const found = matched.split(',')[0]?.trim() ?? '';
  if (found !== FONT) throw new Error(`ios-app-icon: ${FONT} 글꼴이 없어 ${found ? `다른 글꼴(${found})로` : '글꼴 없이'} 그려집니다 — 맥에서 돌리세요`);
  // 투명한 곳이 없어야 한다(App Store 아이콘은 알파 금지) — 바탕은 원본 네모의 색 그대로
  const bg = /<rect\b[^>]*\bfill="([^"]+)"/.exec(svg)?.[1];
  if (!bg) throw new Error('ios-app-icon: 바탕 네모의 fill 을 찾지 못했습니다');
  writeFileSync(join(repo, OUTPUT_SVG), svg);
  run('rsvg-convert', ['--width', '1024', '--height', '1024', '--background-color', bg, '--output', join(repo, OUTPUT_PNG), join(repo, OUTPUT_SVG)], 'brew install librsvg');
  // 그리기에 성공한 뒤에만 도장을 찍는다
  writeFileSync(join(repo, OUTPUT_STAMP), `${sha256(svg)}\n`);
  console.log(`✓ ${OUTPUT_SVG} · ${OUTPUT_PNG}`);
}
