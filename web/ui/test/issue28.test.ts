// 개선 요청 #28 — 뒤 칸의 긴 값 글자는 줄 안에서 말줄임으로 줄고, 제목은 가장 긴 어절(제목 · 값 칸 폭의 절반까지) 아래로 좁아지지 않으며, › 는 늘 다 보인다.
// 기하(실제 폭)는 문서 사이트 스모크가 Chrome · WebKit 에서 잰다. 여기서는 서버 그림의 구조를 본다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tag } from '../src/data-display/Tag.tsx';
import { ListItem, type ListItemProps } from '../src/data-display/List.tsx';

const LONG = '아주 긴 이름입니다 아주 긴 이름입니다 아주 긴 이름입니다';
const html = (p: ListItemProps) => renderToStaticMarkup(h(ListItem, p));
// 글자 값 줄의 제목 칸 — 최소 폭은 자동, 상한은 절반, 어절은 화면 언어와 관계없이 띄어쓰기에서만 끊는다(칸보다 긴 어절만 아무 데서나)
const TEXT_TITLE = 'w-1/2 flex-1 break-keep wrap-break-word';
// 줄 안쪽 칸(제목 · 뒤 칸 · ›가 놓이는 가로 줄) — 그 다음 첫 span 이 제목 칸
const titleCol = (s: string) => s.match(/min-h-\(--list-min-height\)[^>]*><span class="([^"]*)"/)?.[1];

describe('#28 — 뒤 칸 값 글자', () => {
  it('글자 값은 줄어드는 말줄임 칸에 전체 글 그대로, title 로도 전체 값, 그 뒤에 줄지 않는 ›', () => {
    const s = html({ title: '이름', trailing: LONG, chevron: true, onPress: () => {} });
    expect(s).toContain(`<span class="min-w-0 truncate text-body text-text-muted" title="${LONG}">${LONG}</span><svg`);
    expect(s).toMatch(/<svg[^>]*class="[^"]*lucide-chevron-right shrink-0 /);
    // 제목 칸은 최소 폭을 자동으로(min-w-0 없음) 두고 상한을 절반으로 — 값이 아무리 길어도 제목이 0 으로 눌리지 않는다
    expect(titleCol(s)).toBe(TEXT_TITLE);
  });

  it('숫자 값도 글자처럼 — 0 도 칸 안에 그린다', () => {
    for (const n of [42, 0]) {
      const s = html({ title: '남은 수', trailing: n });
      expect(s).toContain(`<span class="min-w-0 truncate text-body text-text-muted" title="${n}">${n}</span>`);
      expect(titleCol(s)).toBe(TEXT_TITLE);
    }
  });

  it('빈 글자는 뒤 칸을 그리지 않고 제목 칸도 전과 같다', () => {
    const s = html({ title: '이름', trailing: '', chevron: true });
    expect(s).not.toContain('text-body text-text-muted');
    expect(s).not.toContain('title=');
    expect(titleCol(s)).toBe('min-w-0 flex-1');
  });

  it('부품 값(태그)은 줄지 않는 칸 그대로, 제목 칸도 그대로, title 없음', () => {
    const s = html({ title: '소리', trailing: h(Tag, { size: 'sm', children: 'ゆっくり' }), chevron: true });
    expect(s).toContain('<span class="flex shrink-0 items-center text-body text-text-muted">');
    expect(s).not.toContain('truncate text-body');
    expect(s).not.toContain('title=');
    expect(titleCol(s)).toBe('min-w-0 flex-1');
  });

  it('일본어 · 영어 화면에서도 제목 칸이 어절 단위 최소 폭을 스스로 가진다 (한국어 lang 의 keep-all 을 물려받지 않아도)', () => {
    for (const [lang, title, value] of [
      ['ja', '通知設定', 'とても長い表示名がここに入ります、とても長い表示名がここに入ります'],
      ['en', 'Display name', 'Sakura Elizabeth Takahashi-Minamino of the volleyball club'],
    ] as const) {
      const s = renderToStaticMarkup(h('div', { lang }, h(ListItem, { title, trailing: value, chevron: true })));
      expect(titleCol(s)).toBe(TEXT_TITLE);
      expect(s).toContain(`title="${value}">${value}</span>`);
    }
  });

  it('JSX 값(조각 · 배열 · lang 단 span)은 말줄임하지 않는다 — 긴 값은 문자열로 넘긴다', () => {
    for (const trailing of [h('span', { lang: 'ja' }, '長い値'), [h('span', { key: 'a' }, '3'), '개'], h('span', null, 3, '개')]) {
      const s = html({ title: '이름', trailing, chevron: true });
      expect(s).toContain('<span class="flex shrink-0 items-center text-body text-text-muted">');
      expect(s).not.toContain('truncate text-body');
      expect(titleCol(s)).toBe('min-w-0 flex-1');
    }
  });
});
