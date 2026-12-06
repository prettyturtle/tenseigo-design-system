// 개선 요청 #28 — 뒤 칸의 긴 값 글자는 줄 안에서 말줄임으로 줄고, 제목은 가장 긴 어절(줄 폭 절반까지) 아래로 좁아지지 않으며, › 는 늘 다 보인다.
// 기하(실제 폭)는 문서 사이트 스모크가 Chrome · WebKit 에서 잰다. 여기서는 서버 그림의 구조를 본다
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tag } from '../src/data-display/Tag.tsx';
import { ListItem, type ListItemProps } from '../src/data-display/List.tsx';

const LONG = '아주 긴 이름입니다 아주 긴 이름입니다 아주 긴 이름입니다';
const html = (p: ListItemProps) => renderToStaticMarkup(h(ListItem, p));
// 줄 안쪽 칸(제목 · 뒤 칸 · ›가 놓이는 가로 줄) — 그 다음 첫 span 이 제목 칸
const titleCol = (s: string) => s.match(/min-h-\(--list-min-height\)[^>]*><span class="([^"]*)"/)?.[1];

describe('#28 — 뒤 칸 값 글자', () => {
  it('글자 값은 줄어드는 말줄임 칸에 전체 글 그대로, title 로도 전체 값, 그 뒤에 줄지 않는 ›', () => {
    const s = html({ title: '이름', trailing: LONG, chevron: true, onPress: () => {} });
    expect(s).toContain(`<span class="min-w-0 truncate text-body text-text-muted" title="${LONG}">${LONG}</span><svg`);
    expect(s).toMatch(/<svg[^>]*class="[^"]*lucide-chevron-right shrink-0 /);
    // 제목 칸은 최소 폭을 자동으로(min-w-0 없음) 두고 상한을 절반으로 — 값이 아무리 길어도 제목이 0 으로 눌리지 않는다
    expect(titleCol(s)).toBe('w-1/2 flex-1');
  });

  it('숫자 값도 글자처럼 — 0 도 칸 안에 그린다', () => {
    for (const n of [42, 0]) {
      const s = html({ title: '남은 수', trailing: n });
      expect(s).toContain(`<span class="min-w-0 truncate text-body text-text-muted" title="${n}">${n}</span>`);
      expect(titleCol(s)).toBe('w-1/2 flex-1');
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
});
