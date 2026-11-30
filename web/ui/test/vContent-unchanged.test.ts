// Wave 3 v-content 가 넓힌 부품은 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChatThread } from '../src/learning/ChatThread.tsx';
import { Footer } from '../src/marketing/Footer.tsx';
import { SiteHeader } from '../src/marketing/SiteHeader.tsx';
import { VideoDialog } from '../src/marketing/VideoDialog.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);

describe('v-content — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('ChatThread', () => {
    const messages = [
      { id: '1', side: 'other' as const, name: '하루', avatarText: '春', line: '{今日|きょう}はどう？', pron: '쿄-와 도-?', meaning: '오늘은 어때?', time: '오후 3:02' },
      { id: '2', side: 'me' as const, line: '{元気|げんき}です！', time: '오후 3:03' },
      { id: '3', side: 'other' as const, name: '하루', line: 'よかった', revealable: false, footer: h('span', null, 'f') },
    ];
    expect(html(h(ChatThread, { messages }))).toMatchSnapshot();
    expect(html(h(ChatThread, { messages, typing: '하루', meName: '민지', label: '하루와 대화', composer: h('div', { id: 'c' }) }))).toMatchSnapshot();
  });
  it('Footer', () => {
    const columns = [{ title: '서비스', links: [{ label: '요금제', href: '/p' }] }];
    expect(html(h(Footer, { year: 2026, tagline: '말', columns, legal: [{ label: '약관', href: '/t' }] }))).toMatchSnapshot();
    expect(html(h(Footer, { year: 2026, columns, copyright: '© Acme' }))).toMatchSnapshot();
  });
  it('SiteHeader', () => {
    const nav = [
      { label: '배우는 방식', href: '/how' },
      { label: '요금제', href: '/pricing' },
    ];
    expect(html(h(SiteHeader, { nav, currentPath: '/pricing', actions: h('span', null, 'a'), cta: h('span', null, 'c') }))).toMatchSnapshot();
    expect(html(h(SiteHeader, { nav, sticky: false, scrolled: true }))).toMatchSnapshot();
  });
  it('VideoDialog', () => {
    expect(html(h(VideoDialog, { title: '첫 수업', src: '/v.mp4', poster: '/p.jpg' }))).toMatchSnapshot();
    expect(html(h(VideoDialog, { title: '첫 수업', src: '/v.mp4', poster: '/p.jpg', ratio: '4/3', playLabel: '보기', className: 'x' }))).toMatchSnapshot();
  });
});
