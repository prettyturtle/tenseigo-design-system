// DeviceFrame — 휴대폰 · 브라우저 틀, 크기, 안전 영역 흉내, 읽어 주는 이름
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DeviceFrame } from '../src/data-display/DeviceFrame.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (props: Record<string, unknown> = {}) => renderToStaticMarkup(h(DeviceFrame, { ...props, children: h('p', null, '화면') }));

describe('DeviceFrame', () => {
  it('휴대폰 — 기준 폭 390, 안전 영역 여백 변수, 장식은 읽지 않는다', () => {
    const out = html();
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="휴대폰 미리보기"');
    expect(out).toContain('calc(390px + var(--space-4))');
    expect(out).toContain('--device-safe-top:var(--space-8)');
    expect(out.match(/aria-hidden="true"/g)).toHaveLength(2);
    expect(out).toContain('<p>화면</p>');
  });
  it('크기 — sm 320, lg 는 태블릿(breakpoint.md)', () => {
    expect(html({ size: 'sm' })).toContain('calc(320px + var(--space-4))');
    expect(html({ size: 'lg' })).toContain('var(--breakpoint-md)');
  });
  it('safeArea=false 면 여백 0, 장식 없음', () => {
    const out = html({ safeArea: false });
    expect(out).toContain('--device-safe-top:0px');
    expect(out).not.toContain('aria-hidden');
  });
  it('브라우저 — 주소 줄 글자, 최대 폭은 화면 너비 토큰', () => {
    const out = html({ device: 'browser', url: 'tenseigo.app/learn', size: 'lg', label: '학습 화면 미리보기' });
    expect(out).toContain('tenseigo.app/learn');
    expect(out).toContain('max-width:var(--breakpoint-lg)');
    expect(out).toContain('aria-label="학습 화면 미리보기"');
  });
  it('일본어 화면', () => {
    expect(renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: h(DeviceFrame, { device: 'browser' }) }))).toContain('ブラウザのプレビュー');
  });
});

/** aria-hidden 인 요소를 그 안까지 통째로 지운다 — 남는 글이 읽어 주는 글이다 */
function withoutHidden(markup: string) {
  let out = markup;
  for (let m = /<(\w+)\b[^>]*aria-hidden="true"[^>]*>/.exec(out); m; m = /<(\w+)\b[^>]*aria-hidden="true"[^>]*>/.exec(out)) {
    const tag = m[1]!;
    const re = new RegExp(`<${tag}\\b[^>]*?(/?)>|</${tag}>`, 'g');
    re.lastIndex = m.index;
    let depth = 0;
    let end = out.length;
    for (let t = re.exec(out); t; t = re.exec(out)) {
      if (t[0].startsWith('</')) depth--;
      else if (!t[1]) depth++;
      if (depth === 0) {
        end = t.index + t[0].length;
        break;
      }
    }
    out = out.slice(0, m.index) + out.slice(end);
  }
  return out;
}
const spoken = (markup: string) => withoutHidden(markup).replace(/<[^>]+>/g, '');

describe('DeviceFrame variant="realistic"', () => {
  it('이름 그대로, 프레임 · 버튼 · 카메라 자리 · 상태 줄 · 홈 표시는 모두 장식이라 읽는 글은 내용뿐', () => {
    const out = html({ variant: 'realistic' });
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="휴대폰 미리보기"');
    expect(out).toContain('9:41');
    expect(spoken(out)).toBe('화면');
    expect(out.match(/aria-hidden="true"/g)!.length).toBeGreaterThanOrEqual(4);
  });
  it('화면 폭이 크기 폭(md 390 · sm 320), 화면 비율 402:874, 치수는 칸 폭에서 잰 pt 하나로', () => {
    const md = html({ variant: 'realistic' });
    expect(md).toContain('max-width:calc(390px * 440 / 402)');
    expect(md).toContain('aspect-ratio:402 / 874');
    expect(md).toContain('--device-pt:calc(100cqw / 440)');
    expect(html({ variant: 'realistic', size: 'sm' })).toContain('max-width:calc(320px * 440 / 402)');
  });
  it('safeArea — 위는 상태 줄 54pt · 아래는 홈 표시 자리 34pt, 끄면 0 이고 상태 줄은 내용 위에 겹친다', () => {
    const on = html({ variant: 'realistic' });
    expect(on).toContain('--device-safe-top:calc(var(--device-pt) * 54)');
    expect(on).toContain('--device-safe-bottom:calc(var(--device-pt) * 34)');
    const off = html({ variant: 'realistic', safeArea: false });
    expect(off).toContain('--device-safe-top:0px');
    expect(off).toContain('--device-safe-bottom:0px');
    expect(off).toContain('9:41');
  });
  it('height 를 주면 비율 대신 그 높이', () => {
    const out = html({ variant: 'realistic', height: 480 });
    expect(out).toContain('height:480px');
    expect(out).not.toContain('aspect-ratio');
  });
  it('굴림 — frame 은 포커스 받는 굴림 칸(막대 숨김), none 은 세로 flex 칸', () => {
    const frame = html({ variant: 'realistic' });
    expect(frame).toContain('data-scroll-region="y"');
    expect(frame).toContain('[scrollbar-width:none]');
    const none = html({ variant: 'realistic', scroll: 'none' });
    expect(none).not.toContain('tabindex');
    expect(none).toContain('flex min-h-0 flex-1 flex-col');
  });
  it('태블릿(lg) · 브라우저는 실물 모양이 없어 기본 모양 그대로', () => {
    expect(html({ variant: 'realistic', size: 'lg' })).toBe(html({ size: 'lg' }));
    expect(html({ variant: 'realistic', device: 'browser', url: 'a' })).toBe(html({ device: 'browser', url: 'a' }));
  });
});

describe('실물 모양의 크기 계산이 기대는 CSS', () => {
  it('--device-pt 는 길이로 등록 — 안 하면 안쪽 다른 컨테이너에서 --device-safe-top 이 그 칸 폭으로 다시 계산된다', () => {
    const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
    expect(css).toMatch(/@property --device-pt\s*\{[^}]*syntax:\s*'<length>'/);
  });
  it('화면도 @container — 안의 내용이 재는 칸 폭은 테를 뺀 화면 폭', () => {
    const out = renderToStaticMarkup(h(DeviceFrame, { variant: 'realistic', children: 'x' }));
    expect(out).toMatch(/class="@container relative flex flex-col overflow-hidden bg-bg"/);
  });
});

