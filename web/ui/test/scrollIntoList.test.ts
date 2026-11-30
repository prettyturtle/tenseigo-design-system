// lib/scroll — 목록 "안"만 굴려 짚은 칸을 보이게 한다 (scrollIntoView 는 문서까지 끈다). Select · Cascader · CommandPalette 옛 코드와 맞춘다
import { describe, expect, it } from 'vitest';
import { scrollIntoList } from '../src/lib/scroll.ts';

type Box = { scrollTop: number; scrollLeft: number; clientHeight: number; clientWidth: number };
type Item = { offsetTop: number; offsetHeight: number; offsetLeft: number; offsetWidth: number };

/* ── 옛 코드 (2026-11-27 그대로) ── */
// inputs/Select.tsx OptionList · Cascader 의 칸 (세로)
function oldY(ul: Box, li: Item) {
  if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop;
  else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight;
}
// backoffice/CommandPalette.tsx (위아래 6 여백)
function oldPalette(ul: Box, li: Item) {
  if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop - 6;
  else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight + 6;
}
// inputs/Cascader.tsx 목록 줄 (가로)
function oldX(r: Box, ul: Item) {
  if (ul.offsetLeft < r.scrollLeft) r.scrollLeft = ul.offsetLeft;
  else if (ul.offsetLeft + ul.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollLeft = ul.offsetLeft + ul.offsetWidth - r.clientWidth;
}

const boxes = (): Box[] => [0, 40, 100, 300].map((s) => ({ scrollTop: s, scrollLeft: s, clientHeight: 200, clientWidth: 200 }));
const items: Item[] = [0, 30, 39, 40, 150, 200, 260, 299, 300, 480].map((p) => ({ offsetTop: p, offsetHeight: 40, offsetLeft: p, offsetWidth: 40 }));

const same = (old: (b: Box, i: Item) => void, now: (b: Box, i: Item) => void) => {
  for (const [k, b] of boxes().entries())
    for (const it of items) {
      const a = { ...b };
      const c = { ...b };
      old(a, it);
      now(c, it);
      expect(c, `box ${k} item ${it.offsetTop}`).toEqual(a);
    }
};

describe('scrollIntoList ≡ 옛 목록 굴리기', () => {
  it('Select · Cascader 칸 — 세로, 여백 없음', () => same(oldY, (b, i) => scrollIntoList(b, i)));
  it('CommandPalette — 세로, 여백 6', () => same(oldPalette, (b, i) => scrollIntoList(b, i, { margin: 6 })));
  it('Cascader 목록 줄 — 가로', () => same(oldX, (b, i) => scrollIntoList(b, i, { axis: 'x' })));
});
