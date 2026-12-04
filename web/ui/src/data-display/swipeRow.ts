import { createContext } from 'react';

/**
 * 내부용 — package.json exports 에 올리지 않는다. SwipeActions 가 깔고 안의 ListItem 이 받아, 바탕을 제 칸 대신 밀리는 줄이 「더 보기」 칸까지 한 번에 칠한다.
 * List 가 null 로 끊는다 — 줄 안에서 포털로 뜬 Popover · Menu 의 목록까지 React 문맥이 이어지지 않게
 */
export const SwipeRowContext = createContext<{ selected: boolean } | null>(null);
