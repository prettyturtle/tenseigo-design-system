import { RelativeTime } from '@tenseigo/ui/data-display/RelativeTime';
import { useHydrated } from '@tenseigo/ui/lib/useHydrated';

// 문서용 예시 시각 — 첫 그림은 고정 시각, 화면이 뜬 뒤에만 지금 시각에서 뺀다 (RelativeTime 페이지와 같은 방식)
const FIXED = '2026-11-27T03:00:00Z';

/** 「12분 전」처럼 지금으로부터 ms 앞선 시각을 그린다 — 만들어 쓰는 예 전용 */
export function DemoAgo({ ms, className }: { ms: number; className?: string }) {
  const hydrated = useHydrated();
  const base = hydrated ? Date.now() : Date.parse(FIXED);
  return <RelativeTime date={new Date(base - ms).toISOString()} serverNow={FIXED} className={className} />;
}
