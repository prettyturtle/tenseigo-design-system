// E3 가 넓힌 부품은 새 속성을 안 쓰면 서버 그림이 넓히기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 넓히기 전에 찍어 두었다 — 바뀌면 기존 화면이 달라진 것이다
import { createElement as h, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BottomCTA } from '../src/actions/BottomCTA.tsx';
import { CopyButton } from '../src/actions/CopyButton.tsx';
import { Toolbar } from '../src/actions/Toolbar.tsx';
import { DescriptionList } from '../src/data-display/DescriptionList.tsx';
import { Image } from '../src/data-display/Image.tsx';
import { RollingNumber } from '../src/data-display/RollingNumber.tsx';
import { CharacterCard } from '../src/learning/CharacterCard.tsx';
import { Footer } from '../src/marketing/Footer.tsx';
import { SiteHeader } from '../src/marketing/SiteHeader.tsx';
import { TopBar } from '../src/navigation/TopBar.tsx';

const html = (node: ReactNode) => renderToStaticMarkup(node as never);
const noop = () => {};

describe('E3 — 새 속성 없이 그리면 전과 같다 (서버 그림)', () => {
  it('BottomCTA', () => {
    expect(html(h(BottomCTA, { primary: { label: '다음' } }))).toMatchSnapshot();
    expect(html(h(BottomCTA, { helper: '안내', secondary: { label: '나중에' }, primary: { label: '시작' } }))).toMatchSnapshot();
    expect(html(h(BottomCTA, { layout: 'column', fade: false, position: 'fixed', primary: { label: '저장', loading: true }, secondary: { label: '취소', variant: 'ghost' } }))).toMatchSnapshot();
  });
  it('CopyButton', () => {
    expect(html(h(CopyButton, { text: 'abc' }))).toMatchSnapshot();
    expect(html(h(CopyButton, { text: 'abc', appearance: 'button', size: 'sm', className: 'x' }))).toMatchSnapshot();
    expect(html(h(CopyButton, { text: 'abc', variant: 'filled', size: 'lg', disabled: true }))).toMatchSnapshot();
  });
  it('Toolbar', () => {
    const kids = [h('button', { key: 'a', type: 'button' }, 'A'), h('button', { key: 'b', type: 'button' }, 'B')];
    expect(html(h(Toolbar, { label: '서식', children: kids }))).toMatchSnapshot();
    expect(html(h(Toolbar, { label: '서식', orientation: 'vertical', className: 'x', children: kids }))).toMatchSnapshot();
    expect(html(h(Toolbar, { label: '서식', overflow: [{ value: 'c', label: 'C', node: h('button', { type: 'button' }, 'C'), onSelect: noop }], children: kids }))).toMatchSnapshot();
  });
  it('RollingNumber', () => {
    expect(html(h(RollingNumber, { value: 1234 }))).toMatchSnapshot();
    expect(html(h(RollingNumber, { value: 12.5, fractionDigits: 1, grouping: false, className: 'text-title' }))).toMatchSnapshot();
  });
  it('Image', () => {
    expect(html(h(Image, { src: '/a.png', alt: '그림' }))).toMatchSnapshot();
    expect(html(h(Image, { src: '/a.png', alt: '그림', ratio: '16/9', fit: 'contain', radius: 'lg', onPress: noop }))).toMatchSnapshot();
    expect(html(h(Image, { src: '/a.png', alt: '', fill: true, className: 'x' }))).toMatchSnapshot();
  });
  it('DescriptionList', () => {
    const items = [
      { label: '이름', value: '하루' },
      { label: '메모', value: '', action: h('button', { type: 'button' }, '복사') },
      { id: 'x', label: '긴 설명', value: 0, full: true },
    ];
    expect(html(h(DescriptionList, { items }))).toMatchSnapshot();
    expect(html(h(DescriptionList, { items, layout: 'stacked', columns: 2, emptyText: '없음' }))).toMatchSnapshot();
    expect(html(h(DescriptionList, { items, columns: 3, className: 'px-4' }))).toMatchSnapshot();
  });
  it('TopBar', () => {
    expect(html(h(TopBar, { title: '오늘의 장면' }))).toMatchSnapshot();
    expect(html(h(TopBar, { title: '오늘의 장면', subtitle: '3/5', onBack: noop, actions: h('button', { type: 'button' }, '설정'), align: 'start', scrolled: true, safeArea: false, titleAs: 'h2' }))).toMatchSnapshot();
    expect(html(h(TopBar, { title: '설정', large: true, subtitle: '부제' }))).toMatchSnapshot();
  });
  it('CharacterCard', () => {
    expect(html(h(CharacterCard, { name: '하루', image: '/h.png', unlocked: false, hint: '4월에 만나요' }))).toMatchSnapshot();
    expect(html(h(CharacterCard, { name: '하루', nameJa: '晴', role: '배구부', image: '/h.png', unlocked: true, bond: 3, isNew: true, onPress: noop, className: 'x' }))).toMatchSnapshot();
  });
  it('SiteHeader · Footer 로고 칸', () => {
    expect(html(h(SiteHeader, { nav: [{ label: '요금제', href: '/pricing' }], currentPath: '/pricing' }))).toMatchSnapshot();
    expect(html(h(SiteHeader, { nav: [], brand: 'Acme', mark: 'A' }))).toMatchSnapshot();
    expect(html(h(SiteHeader, { nav: [], logo: h('img', { src: '/l.svg', alt: '' }) }))).toMatchSnapshot();
    expect(html(h(Footer, { year: 2026, tagline: '말', columns: [{ title: '서비스', links: [{ label: '요금제', href: '/p' }] }], legal: [{ label: '약관', href: '/t' }] }))).toMatchSnapshot();
    expect(html(h(Footer, { year: 2026, brand: 'Acme', mark: 'A', columns: [] }))).toMatchSnapshot();
  });
});
