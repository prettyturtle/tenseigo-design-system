import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SocialButton } from '../src/actions/SocialButton.tsx';

const html = (node: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(node);
const two = () =>
  html(
    createElement('div', null, createElement(SocialButton, { provider: 'google' , children: 'Google 계정으로 계속' }), createElement(SocialButton, { provider: 'google' , children: 'Google 계정으로 계속' })),
  );

describe('SocialButton — 서버 그림', () => {
  it('구글 버튼을 한 화면에 둘 그려도 마스크·클립·블러 id 가 겹치지 않는다', () => {
    const ids = [...two().matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
    expect(ids.length).toBeGreaterThan(8);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('모든 url(#…) 참조가 같은 그림 안의 id 를 가리킨다', () => {
    const out = two();
    const ids = new Set([...out.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
    const refs = [...out.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]!);
    expect(refs.length).toBeGreaterThan(0);
    for (const r of refs) expect(ids.has(r), r).toBe(true);
  });
  it('카카오는 심볼, 구글은 G 를 그리고 둘 다 장식으로 숨긴다', () => {
    const k = html(createElement(SocialButton, { provider: 'kakao' , children: '카카오 로그인' }));
    expect(k).toContain('data-provider="kakao"');
    expect(k).toContain('aria-hidden="true"');
    expect(k).not.toContain('<mask');
    expect(two()).toContain('<mask');
  });
  it('비활성이면 누를 수 없다(disabled)', () => {
    expect(html(createElement(SocialButton, { provider: 'kakao', disabled: true , children: '카카오 로그인' }))).toMatch(/<button[^>]*\sdisabled=""/);
  });
  it('로딩이면 aria-busy 와 스피너(Spinner)가 붙고 글은 자리를 지킨다', () => {
    const out = html(createElement(SocialButton, { provider: 'kakao', loading: true , children: '카카오 로그인' }));
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('stroke-dasharray');
    expect(out).toContain('카카오 로그인');
  });
  it('로딩이 아니면 aria-busy 가 없다', () => {
    expect(html(createElement(SocialButton, { provider: 'kakao' , children: '카카오 로그인' }))).not.toContain('aria-busy');
  });
  it('로딩 중에 눌러도 onClick 을 부르지 않고, 로딩이 아니면 부른다', () => {
    // DOM 이 없어 렌더 안에서 부품을 불러 만들어진 버튼의 onClick 을 직접 누른다
    const press = (loading: boolean) => {
      let calls = 0;
      let prevented = 0;
      let el: ReactElement<{ onClick: (e: { preventDefault: () => void }) => void }> | undefined;
      const Probe = () => {
        el = SocialButton({ provider: 'kakao', loading, children: '카카오 로그인', onClick: () => void calls++ }) as typeof el;
        // 겉 부품(ButtonShell)을 한 겹 벗겨 실제 <button> 의 onClick 을 잡는다
        while (el && typeof el.type === 'function') el = (el.type as (p: unknown) => typeof el)(el.props);
        return null;
      };
      renderToStaticMarkup(createElement(Probe));
      el!.props.onClick({ preventDefault: () => void prevented++ });
      return { calls, prevented };
    };
    expect(press(true)).toEqual({ calls: 0, prevented: 1 });
    expect(press(false)).toEqual({ calls: 1, prevented: 0 });
  });
});
