'use client';
/**
 * 글을 클립보드에 넣는다. 클립보드 API 가 없거나 거절하면(권한 · http · 오래된 브라우저) 숨긴 입력칸 + execCommand 로 한 번 더 시도한다.
 * 둘 다 안 되면 false — 부르는 쪽이 실패를 알린다.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 아래 예전 방식으로 */
  }
  if (typeof document === 'undefined') return false;
  const area = document.createElement('textarea');
  const back = document.activeElement as HTMLElement | null;
  try {
    area.value = text;
    area.setAttribute('readonly', '');
    // 화면 밖에 두어 스크롤이 튀지 않게 한다
    Object.assign(area.style, { position: 'fixed', top: '0', left: '0', opacity: '0', pointerEvents: 'none' });
    document.body.append(area);
    area.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    area.remove();
    back?.focus?.({ preventScroll: true });
  }
}
