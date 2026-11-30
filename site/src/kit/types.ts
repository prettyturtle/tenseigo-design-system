/** 분류 — 폴더 이름과 같다 (src/pages/<분류>/, web/ui/src/<분류>/). 순서가 사이드바 순서다 */
export const CATEGORIES = [
  { id: 'foundations', label: 'Foundations', ko: '기초' },
  { id: 'actions', label: 'Actions', ko: '누르기' },
  { id: 'inputs', label: 'Inputs', ko: '입력' },
  { id: 'feedback', label: 'Feedback', ko: '알림' },
  { id: 'overlays', label: 'Overlays', ko: '겹침' },
  { id: 'navigation', label: 'Navigation', ko: '이동' },
  { id: 'data-display', label: 'Data display', ko: '보여 주기' },
  { id: 'learning', label: 'Learning', ko: '학습' },
  { id: 'stamps', label: 'Stamps', ko: '도장' },
  { id: 'marketing', label: 'Marketing', ko: '메인 사이트' },
  { id: 'backoffice', label: 'Backoffice', ko: '백오피스' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

/** stable = 써도 됨 · beta = 쓰되 바뀔 수 있음 · draft = 만드는 중 */
export type PageStatus = 'stable' | 'beta' | 'draft';

/** 문서 페이지마다 `export const meta: PageMeta = { … }` 로 내보낸다 */
export interface PageMeta {
  title: string;
  category: CategoryId;
  /** 분류 안 순서 (작을수록 위) */
  order: number;
  /** 한 줄 설명 — 사이드바 검색과 페이지 머리에 쓴다 */
  description: string;
  status: PageStatus;
  /** 새로 들어온 부품 — 사이드바와 페이지 머리에 NEW 표시. 다음 정리 때 지운다 */
  isNew?: boolean;
}
