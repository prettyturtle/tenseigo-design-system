// DescriptionList · Truncate · Carousel · RollingNumber — 서버 그림(첫 화면)과 순수 계산
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Carousel, mostVisibleIndex } from '../src/data-display/Carousel.tsx';
import { DescriptionList, isEmptyValue } from '../src/data-display/DescriptionList.tsx';
import { RollingNumber, rollingChars } from '../src/data-display/RollingNumber.tsx';
import { Truncate } from '../src/data-display/Truncate.tsx';
import { UiTextProvider } from '../src/theme/UiTextProvider.tsx';

const ko = (el: ReactElement) => renderToStaticMarkup(el);
const ja = (el: ReactElement) => renderToStaticMarkup(h(UiTextProvider, { locale: 'ja', children: el }));

describe('DescriptionList', () => {
  it('빈 값 — null · undefined · 빈 글자 · false 는 비었고, 0 은 값', () => {
    expect([null, undefined, '', '  ', false].every(isEmptyValue)).toBe(true);
    expect(isEmptyValue(0)).toBe(false);
    expect(isEmptyValue('N5')).toBe(false);
  });
  it('<dl> 안에 항목: 값, 빈 값은 보이는 「—」 와 읽어 주는 「없음」', () => {
    const out = ko(h(DescriptionList, { items: [{ label: '학기', value: '중1 1학기' }, { label: '메모', value: '' }] }));
    expect(out).toMatch(/^<div[^>]*@container[^>]*><dl/);
    expect(out).toMatch(/<dt[^>]*>학기<\/dt><dd[^>]*>.*중1 1학기/);
    expect(out).toContain('<span aria-hidden="true">—</span><span class="sr-only">없음</span>');
  });
  it('일본어 화면의 빈 값, 넘긴 문구가 이긴다', () => {
    expect(ja(h(DescriptionList, { items: [{ label: 'メモ', value: null }] }))).toContain('<span class="sr-only">なし</span>');
    expect(ko(h(DescriptionList, { items: [{ label: '메모' }], emptyText: '미입력' }))).toContain('미입력');
  });
  it('뒤 칸(action)은 값 옆에', () => {
    expect(ko(h(DescriptionList, { items: [{ label: 'ID', value: 'scene-12', action: h('button', { type: 'button' }, '복사') }] }))).toMatch(/scene-12.*<button type="button">복사<\/button>.*<\/dd>/);
  });
});

describe('Truncate — 서버 그림은 접힌 채, 단추 없이', () => {
  it('줄 수만큼 자르고 단추를 그리지 않는다', () => {
    const out = ko(h(Truncate, { lines: 2, children: '아주 긴 설명' }));
    expect(out).toContain('--truncate-lines:2');
    expect(out).toContain('line-clamp-(--truncate-lines)');
    expect(out).not.toContain('<button');
    expect(out).not.toContain('더 보기');
  });
});

describe('Carousel', () => {
  it('가장 많이 보이는 장, 동률이면 앞 장, 다 0 이면 지금 장', () => {
    expect(mostVisibleIndex([0.1, 0.9, 0.3], 0)).toBe(1);
    expect(mostVisibleIndex([0.5, 0.5], 1)).toBe(0);
    expect(mostVisibleIndex([0, 0, 0], 2)).toBe(2);
  });
  it('carousel · slide 역할과 「1/3」 이름, 자동 재생은 기본으로 없다', () => {
    const out = ko(h(Carousel, { label: '이번 주 장면', slides: ['가', '나', '다'] }));
    expect(out).toContain('aria-roledescription="캐러셀"');
    expect(out).toContain('aria-label="이번 주 장면"');
    expect(out).toMatch(/role="group" aria-roledescription="슬라이드" aria-label="1\/3"/);
    expect(out).toContain('aria-label="다음 슬라이드"');
    expect(out).not.toContain('자동 재생');
  });
  it('일본어 화면', () => {
    const out = ja(h(Carousel, { label: '今週', slides: ['a', 'b'] }));
    expect(out).toContain('aria-roledescription="カルーセル"');
    expect(out).toContain('aria-label="次のスライド"');
  });
  it('autoplay 를 주면 멈춤 단추가 생긴다', () => {
    expect(ko(h(Carousel, { label: '소식', slides: ['a', 'b'], autoplay: 5000 }))).toContain('aria-label="자동 재생 정지"');
  });
});

describe('RollingNumber', () => {
  it('숫자 자리와 그대로 둘 글자를 나눈다', () => {
    expect(rollingChars('-1,234')).toEqual([
      { char: '-', digit: null },
      { char: '1', digit: 1 },
      { char: ',', digit: null },
      { char: '2', digit: 2 },
      { char: '3', digit: 3 },
      { char: '4', digit: 4 },
    ]);
  });
  it('서버 그림은 마지막 값 — 읽어 주는 글자는 값 하나, 굴러가는 띠는 숨긴다', () => {
    const out = ko(h(RollingNumber, { value: 1234 }));
    expect(out).toContain('<span class="sr-only">1,234</span>');
    expect(out).toContain('tabular-nums');
    expect(out.match(/aria-hidden="true"/g)?.length).toBeGreaterThan(0);
    // 마지막 값의 자리에 띠가 멈춰 있다 (4 → -40%)
    expect(out).toContain('translate:0 -40%');
  });
});
