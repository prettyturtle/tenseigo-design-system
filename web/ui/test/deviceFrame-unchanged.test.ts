// DeviceFrame 에 실물 휴대폰 모양(variant="realistic")을 더해도, 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전(0.9.0)에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DeviceFrame } from '../src/data-display/DeviceFrame.tsx';

const html = (props: Record<string, unknown> = {}) => renderToStaticMarkup(h(DeviceFrame, { ...props, children: h('p', null, '화면') }));

describe('DeviceFrame — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('휴대폰 sm · md · lg × safeArea 켬 · 끔 × scroll frame · none', () => {
    for (const size of ['sm', 'md', 'lg'])
      for (const safeArea of [true, false])
        for (const scroll of ['frame', 'none']) expect(html({ size, safeArea, scroll })).toMatchSnapshot(`${size} safeArea=${safeArea} scroll=${scroll}`);
  });
  it('휴대폰 높이 고정 · 이름', () => {
    expect(html({ height: 480, scroll: 'none', label: '앱 미리보기' })).toMatchSnapshot();
  });
  it('브라우저 sm · md · lg, 높이 고정', () => {
    for (const size of ['sm', 'md', 'lg']) expect(html({ device: 'browser', size, url: 'tenseigo.app/learn' })).toMatchSnapshot(`browser ${size}`);
    expect(html({ device: 'browser', height: 320 })).toMatchSnapshot();
  });
});
