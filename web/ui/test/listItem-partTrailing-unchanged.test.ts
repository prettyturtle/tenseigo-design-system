// ListItem 뒤 칸에 부품(태그 · 스위치 · 배지 · 아이콘 · 조각)을 넣은 줄, 뒤 칸이 없는 줄의 서버 그림을 지킨다.
// 개선 요청 #28 은 글자 · 숫자 값만 말줄임 칸으로 바꿨다 — 이 줄들은 0.10.0 과 글자 하나까지 같아야 한다(스냅숏은 0.10.0 코드로 찍었다).
import { Check, Target } from 'lucide-react';
import { createElement as h, Fragment, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tag } from '../src/data-display/Tag.tsx';
import { ListItem, type ListItemProps } from '../src/data-display/List.tsx';
import { SwipeRowContext } from '../src/data-display/swipeRow.ts';
import { Badge } from '../src/feedback/Badge.tsx';
import { Icon } from '../src/icons/Icon.tsx';
import { Switch } from '../src/inputs/Switch.tsx';

const noop = () => {};
const html = (p: ListItemProps, swipe?: { selected: boolean }) =>
  renderToStaticMarkup(swipe ? h(SwipeRowContext, { value: swipe }, h(ListItem, p)) : h(ListItem, p));

// 글자 · 숫자가 아닌 뒤 칸 — 이번 변경이 손대지 않는 모양
const TRAILING: [string, ReactNode][] = [
  ['없음', undefined],
  ['null', null],
  ['false', false],
  ['태그', h(Tag, { size: 'sm', tone: 'accent', children: 'ゆっくり' })],
  ['체크 아이콘', h(Icon, { icon: Check, size: 20 })],
  ['스위치', h(Switch, { label: '알림', hideLabel: true, checked: true, onCheckedChange: noop })],
  ['배지', h(Badge, { count: 3, tone: 'danger', label: '읽지 않은 메시지 3개' })],
  ['글자 든 span', h('span', { className: 'flex flex-col items-end gap-1' }, '3분 전', h(Badge, { count: 2, tone: 'danger', label: '2개' }))],
  ['조각', h(Fragment, null, h(Tag, { size: 'sm', children: 'N4' }), h(Icon, { icon: Check, size: 20 }))],
];

describe('ListItem 부품 뒤 칸 · 뒤 칸 없음 — 0.10.0 서버 그림 그대로', () => {
  for (const [name, trailing] of TRAILING) {
    // 뒤 칸 바로 옆에 놓이는 › · 따로 눌리는 칸은 모든 조합, 앞 칸 · 설명은 한 번 — 둘은 뒤 칸 칸과 따로 논다
    it(`뒤 칸 ${name} — › · 따로 눌리는 칸 조합, 앞 칸 + 설명`, () => {
      const out: string[] = [];
      const action = h('button', { type: 'button' }, '읽음');
      for (const chevron of [false, true])
        for (const withAction of [false, true]) out.push(html({ title: '학습 목표', trailing, chevron, trailingAction: withAction ? action : undefined }));
      out.push(html({ title: '학습 목표', trailing, chevron: true, leading: h(Icon, { icon: Target }), description: '매일 저녁 8시' }));
      expect(out.join('\n')).toMatchSnapshot();
    });
  }

  // 누름 · 링크 · 비활성마다 고름 · 위험 · 줄 요소(div) · 밀리는 줄 문맥을 하나씩 — 태그 뒤 칸 하나로 충분하다(이 분기들은 뒤 칸 모양과 따로 논다)
  it('뒤 칸 태그 — 누름 · 링크 · 비활성 · 고름 · 위험 · 줄 요소 · 밀리는 줄', () => {
    const out: string[] = [];
    const modes: Partial<ListItemProps>[] = [{}, { onPress: noop }, { href: '/a', onPress: noop }, { onPress: noop, disabled: true }, { href: '/a', disabled: true }];
    const states: [Partial<ListItemProps>, { selected: boolean } | undefined][] = [
      [{}, undefined],
      [{ selected: true }, undefined],
      [{ destructive: true }, undefined],
      [{ as: 'div' }, { selected: true }],
    ];
    for (const mode of modes)
      for (const [state, swipe] of states)
        out.push(html({ title: '글자 표시', trailing: TRAILING[3]![1], chevron: true, className: 'x', 'aria-label': '줄', ...mode, ...state }, swipe));
    expect(out.join('\n')).toMatchSnapshot();
  });
});
