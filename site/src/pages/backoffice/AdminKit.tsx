import { Button } from '@tenseigo/ui/actions/Button';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import type { ComponentContract } from '@tenseigo/ui/lib/contract';
import { useTheme } from '@tenseigo/ui/theme/ThemeProvider';
import type { ReactNode } from 'react';

/* 백오피스 문서 페이지 공용 조각. 백오피스는 웹 전용이라 플랫폼 계약 대신 "접근성 · 키보드" 를 적는다. */

export type PropRow = ComponentContract['props'][number];

/** 관리 밀도가 아니면 한 줄 안내 — 백오피스 부품은 관리 밀도(코발트 강조색, 작은 글자)를 기준으로 만든다 */
export function AdminNote() {
  const { density, setDensity } = useTheme();
  if (density === 'admin') return null;
  return (
    <InlineAlert
      tone="info"
      title="관리 밀도에서 보세요"
      className="mt-6"
      action={
        <Button size="sm" variant="secondary" onClick={() => setDensity('admin')}>
          관리 밀도로 바꾸기
        </Button>
      }
    >
      백오피스 부품은 관리 밀도(본문 14/20, 강조색 코발트 고정, 튕김 없는 움직임)를 기준으로 만들었습니다. 위 막대의 밀도에서 「관리」를 골라도 됩니다.
    </InlineAlert>
  );
}

/** 접근성 · 키보드 메모 (백오피스는 웹 전용이라 SwiftUI · Compose 대응 대신 이것만 적는다) */
export function A11yNotes({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex max-w-[72ch] list-disc flex-col gap-1.5 pl-5 text-[15px] leading-[24px] text-text-muted marker:text-text-subtle">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}

export const WEB_ONLY = '백오피스 전용(웹) 부품이라 플랫폼 계약 파일이 없습니다. 토큰 · 들썩임 0 · 대비 · 키보드 기준은 다른 부품과 같습니다.';
