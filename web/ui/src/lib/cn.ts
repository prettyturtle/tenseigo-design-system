/** 클래스 이름을 이어 붙인다. 겹치는 Tailwind 클래스를 정리하지는 않으므로, 부품의 기본 클래스를 덮을 때는 `!` 를 붙이거나 감싸는 요소에 준다. */
export function cn(...parts: Array<string | false | null | undefined | 0>): string {
  return parts.filter(Boolean).join(' ');
}
