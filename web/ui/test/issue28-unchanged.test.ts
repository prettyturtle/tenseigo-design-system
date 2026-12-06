// 개선 요청 #28(뒤 칸 값 글자 말줄임)이 바꾼 ListItem 은 뒤 칸이 글자 · 숫자가 아니면 서버 그림이 바꾸기 전과 글자 하나까지 같아야 한다.
// 스냅숏은 바꾸기 전(0.10.0)에 찍어 두었다 — 바뀌면 부품을 넣은 뒤 칸(태그 · 스위치 · 배지 · 아이콘)이나 뒤 칸 없는 줄의 화면이 달라진 것이다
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

describe('#28 — 글자가 아닌 뒤 칸은 전과 같다 (서버 그림)', () => {
  for (const [name, trailing] of TRAILING) {
    it(`뒤 칸 ${name} — › · 따로 눌리는 칸 · 앞 칸 · 설명 조합`, () => {
      const out: string[] = [];
      for (const chevron of [false, true])
        for (const action of [false, true])
          for (const leading of [false, true])
            for (const description of [false, true])
              out.push(
                html({
                  title: '학습 목표',
                  trailing,
                  chevron,
                  trailingAction: action ? h('button', { type: 'button' }, '읽음') : undefined,
                  leading: leading ? h(Icon, { icon: Target }) : undefined,
                  description: description ? '매일 저녁 8시' : undefined,
                }),
              );
      expect(out.join('\n')).toMatchSnapshot();
    });
  }

  for (const [name, trailing] of [TRAILING[0]!, TRAILING[3]!]) {
    it(`뒤 칸 ${name} — 누름 · 링크 · 비활성 · 고름 · 위험 · 줄 요소 · 밀리는 줄`, () => {
      const out: string[] = [];
      const modes: [string, Partial<ListItemProps>][] = [
        ['그냥', {}],
        ['누름', { onPress: noop }],
        ['링크', { href: '/a', onPress: noop }],
        ['누름 비활성', { onPress: noop, disabled: true }],
        ['링크 비활성', { href: '/a', disabled: true }],
      ];
      const rows: [Partial<ListItemProps>, { selected: boolean } | undefined][] = [
        [{}, undefined],
        [{ as: 'div' }, undefined],
        [{ as: 'div' }, { selected: false }],
        [{ as: 'div' }, { selected: true }],
      ];
      for (const [, mode] of modes)
        for (const selected of [false, true])
          for (const destructive of [false, true])
            for (const [row, swipe] of rows)
              out.push(html({ title: '글자 표시', trailing, chevron: true, selected, destructive, className: 'x', 'aria-label': '줄', ...mode, ...row }, swipe));
      expect(out.join('\n')).toMatchSnapshot();
    });
  }
});
