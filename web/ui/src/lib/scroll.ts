/* 목록 "안"만 굴려 짚은 칸을 보이게 한다. scrollIntoView 는 바깥 문서까지 끌고 가므로 쓰지 않는다. */

export interface ScrollBox {
  scrollTop: number;
  scrollLeft: number;
  readonly clientHeight: number;
  readonly clientWidth: number;
}

export interface ScrollItem {
  readonly offsetTop: number;
  readonly offsetHeight: number;
  readonly offsetLeft: number;
  readonly offsetWidth: number;
}

/** item 이 box 밖으로 나갔으면 가까운 쪽 끝에 맞춰 box 를 굴린다. margin 은 끝에 남길 여백(px), axis 는 굴릴 방향 (기본 y) */
export function scrollIntoList(box: ScrollBox, item: ScrollItem, { axis = 'y', margin = 0 }: { axis?: 'x' | 'y'; margin?: number } = {}) {
  if (axis === 'y') {
    if (item.offsetTop < box.scrollTop) box.scrollTop = item.offsetTop - margin;
    else if (item.offsetTop + item.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = item.offsetTop + item.offsetHeight - box.clientHeight + margin;
  } else if (item.offsetLeft < box.scrollLeft) box.scrollLeft = item.offsetLeft - margin;
  else if (item.offsetLeft + item.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = item.offsetLeft + item.offsetWidth - box.clientWidth + margin;
}
