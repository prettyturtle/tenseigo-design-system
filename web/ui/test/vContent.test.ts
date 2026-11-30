// Wave 3 v-content — ChatThread 일반 채팅(글 그대로 · 보냄 상태 · 답장 인용) · Footer 사업자 정보 · SiteHeader 펼침 메뉴
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ChatThread, type ChatMessage } from '../src/learning/ChatThread.tsx';
import { Footer } from '../src/marketing/Footer.tsx';
import { isCurrentNav, SiteHeader, sheetSegments } from '../src/marketing/SiteHeader.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const ja = (node: ReactNode) => html(h(UiTextProvider, { locale: 'ja', children: node }));

describe('ChatThread plain — 일반 채팅은 글 그대로', () => {
  const messages: ChatMessage[] = [
    { id: '1', side: 'other', name: '지민', line: '내일 {회의|かいぎ} 몇 시야?' },
    { id: '2', side: 'me', line: '3시!' },
  ];
  const out = html(h(ChatThread, { messages, plain: true }));
  it('{a|b} 를 후리가나로 풀지 않는다', () => expect(out).toContain('내일 {회의|かいぎ} 몇 시야?'));
  it('상대 말도 「글자로 보기」로 가리지 않는다', () => expect(out).not.toContain('글자로 보기'));
});

describe('ChatThread status — 내 말의 보냄 상태', () => {
  const base = { side: 'me' as const, line: 'x', time: '오후 3:02' };
  const one = (m: Partial<ChatMessage>) => html(h(ChatThread, { messages: [{ id: '1', ...base, ...m }] }));
  it('보내는 중 · 보냄 · 읽음', () => {
    expect(one({ status: 'sending' })).toContain('보내는 중');
    expect(one({ status: 'sent' })).toContain('보냄');
    expect(one({ status: 'read' })).toContain('읽음');
  });
  it('보내지 못함 — 문구와 「다시 시도」 버튼', () => {
    const out = one({ status: 'failed', onRetry: () => {} });
    expect(out).toContain('보내지 못했어요');
    expect(out).toMatch(/<button[^>]*>.*다시 시도/);
  });
  it('onRetry 가 없으면 버튼 없이 문구만', () => expect(one({ status: 'failed' })).not.toContain('다시 시도'));
  it('상태가 없으면 지금처럼 시각만', () => {
    const out = one({});
    expect(out).toContain('오후 3:02');
    expect(out).not.toContain('보냄');
  });
  it('일본어 화면', () => expect(ja(h(ChatThread, { messages: [{ id: '1', ...base, status: 'read' }] }))).toContain('既読'));
});

describe('ChatThread quote — 답장 인용', () => {
  const out = html(h(ChatThread, { plain: true, messages: [{ id: '1', side: 'me', line: '좋아', quote: { name: '지민', text: '내일 3시 어때?' } }] }));
  it('인용한 사람과 글이 말풍선 안에', () => {
    expect(out).toContain('지민');
    expect(out).toContain('내일 3시 어때?');
  });
  it('화면 읽기에 답장임을 알린다', () => expect(out).toContain('지민에게 답장'));
});

describe('ChatThread divider — 말 앞 날짜 구분선', () => {
  const out = html(h(ChatThread, { plain: true, messages: [{ id: '1', side: 'other', line: '안녕', divider: '11월 27일 목요일' }, { id: '2', side: 'me', line: '응' }] }));
  it('Divider label 로 그 말 앞에', () => {
    expect(out).toContain('role="separator" aria-label="11월 27일 목요일"');
    expect(out.indexOf('11월 27일 목요일')).toBeLessThan(out.indexOf('안녕'));
  });
  it('주지 않으면 구분선 없음', () => expect(html(h(ChatThread, { messages: [{ id: '1', side: 'me', line: '응' }] }))).not.toContain('role="separator"'));
});

describe('Footer business — 사업자 정보', () => {
  const business = {
    name: '주식회사 텐세이고',
    ceo: '홍길동',
    registrationNumber: '123-45-67890',
    mailOrderNumber: '제2026-서울강남-0000호',
    address: '서울특별시 강남구 테헤란로 1',
    phone: '1588-0000',
    email: 'help@example.com',
    verifyHref: 'https://www.ftc.go.kr/bizCommPop.do?wrkr_no=1234567890',
  };
  const out = html(h(Footer, { year: 2026, columns: [], business }));
  it('법이 정한 항목 이름과 값', () => {
    for (const label of ['상호', '대표', '사업자등록번호', '통신판매업 신고', '주소', '고객센터', '이메일']) expect(out).toContain(`>${label}</dt>`);
    for (const v of Object.values(business).slice(0, 7)) expect(out).toContain(v);
  });
  it('사업자 정보 확인 링크', () => {
    expect(out).toContain('사업자 정보 확인');
    expect(out).toContain('href="https://www.ftc.go.kr/bizCommPop.do?wrkr_no=1234567890"');
  });
  it('저작권 줄은 그대로 맨 아래', () => expect(out.indexOf('© 2026')).toBeGreaterThan(out.indexOf('123-45-67890')));
  it('일본어 화면', () => expect(ja(h(Footer, { year: 2026, columns: [], business }))).toContain('>商号</dt>'));
});

describe('SiteHeader panel — 펼침 메뉴', () => {
  const nav = [
    { label: '배우는 방식', href: '/how' },
    { label: '기능', href: '/features', panel: [{ title: '배우기', links: [{ label: 'AI 회화', href: '/features/chat', description: '인물과 말해요' }] }] },
    { label: '요금제', href: '/pricing' },
  ];
  it('넓은 칸 — panel 이 있는 메뉴는 링크가 아니라 여는 버튼', () => {
    const out = html(h(SiteHeader, { nav }));
    expect(out).toMatch(/<button[^>]*aria-expanded="false"[^>]*>.*?기능/);
    expect(out).not.toContain('href="/features"');
    expect(out).toContain('href="/how"');
  });
  it('지금 페이지 — 묶음 주소 아래이거나 펼침 안 링크면 지금', () => {
    expect(isCurrentNav(nav[1]!, '/features/chat')).toBe(true);
    expect(isCurrentNav({ label: 'x', href: '/x', panel: [{ links: [{ label: 'y', href: '/y' }] }] }, '/y')).toBe(true);
    expect(isCurrentNav(nav[1]!, '/pricing')).toBe(false);
  });
  it('메뉴 시트 — 이어진 링크는 한 목록, panel 은 따로 (펼침 묶음)', () => {
    expect(sheetSegments(nav).map((s) => (s.kind === 'links' ? s.items.length : 'panel'))).toEqual([1, 'panel', 1]);
    expect(sheetSegments([nav[0]!, nav[2]!]).map((s) => s.kind)).toEqual(['links']);
  });
});
