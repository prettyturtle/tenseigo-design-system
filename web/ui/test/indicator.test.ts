// Indicator — 아바타·아이콘 버튼 모서리에 점이나 숫자 배지
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Avatar } from '../src/data-display/Avatar.tsx';
import { Indicator } from '../src/feedback/Indicator.tsx';

const html = (props: Record<string, unknown>) => renderToStaticMarkup(h(Indicator, { label: '읽지 않은 알림 3개', ...props, children: h(Avatar, { name: '사쿠라' }) } as never));

describe('Indicator 그림', () => {
  it('숫자 배지는 읽어 주는 이름을 갖는다', () => {
    const out = html({ count: 3 });
    expect(out).toContain('>3<');
    expect(out).toContain('role="img"');
    expect(out).toContain('aria-label="읽지 않은 알림 3개"');
  });
  it('수가 없으면 점', () => expect(html({ label: '접속 중', tone: 'success', placement: 'bottom-end' })).toMatch(/aria-label="접속 중" class="[^"]*size-2[^"]*bg-success/));
  it('0 은 숨기고, showZero 면 보인다', () => {
    expect(html({ count: 0 })).not.toContain('aria-label="읽지 않은 알림 3개"');
    expect(html({ count: 0, showZero: true })).toContain('>0<');
  });
  it('둥근 것은 원 가장자리에, 네모는 모서리에', () => {
    expect(html({ count: 3 })).toContain('top-[14.64%]');
    expect(html({ count: 3, shape: 'square' })).toMatch(/class="[^"]*top-0[^"]*end-0/);
    expect(html({ placement: 'bottom-end' })).toContain('bottom-[14.64%]');
  });
});
