import { CopyButton } from '@tenseigo/ui/actions/CopyButton';
import { CodeBlock as SharedCodeBlock, type CodeBlockProps as SharedCodeBlockProps } from '@tenseigo/ui/data-display/CodeBlock';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { highlight } from './highlight.ts';

export interface CodeBlockProps {
  code: string;
  /** 표시용 (tsx, css, swift …) */
  lang?: string;
  className?: string;
  /** 탭으로 바꿔 끼울 때 높이가 출렁이지 않도록 잡아 둘 최소 줄 수 */
  minLines?: number;
}

/** 문서 사이트의 촘촘한 코드 글자 — 공유 CodeBlock 의 기본(type.caption)보다 작게 써 온 모양을 그대로 둔다 */
// hako-debt: 코드 글자 12.5/1.65 · 언어 표시 11 · 높이 24rem 은 토큰이 없어 문서 사이트에만 둠, 코드 글자 토큰이 생기면 공유 기본값으로 옮긴다
export const DOCS_CODE_LOOK: NonNullable<SharedCodeBlockProps['classNames']> = {
  box: 'max-h-96',
  text: 'text-[12.5px] leading-[1.65]',
  label: 'text-[11px]',
};

/** 문서 사이트 코드 복사 버튼 — 성공은 CopyButton 의 체크·읽어 주기로 충분해 실패만 토스트로 알린다(두 번 읽히지 않게) */
export function DocsCopyButton({ text }: { text: string }) {
  return (
    <CopyButton
      text={text}
      size="sm"
      label="코드 복사"
      copiedLabel="복사했어요"
      failedLabel="복사하지 못했어요"
      onCopyError={() => toast.error('복사하지 못했어요')}
    />
  );
}

/** 코드 조각 + 복사 버튼. 공유 CodeBlock 에 문서 사이트의 색칠 엔진(shiki)과 겉모양을 끼운다. 복사하면 전역 토스트로 알린다. */
export function CodeBlock({ code, lang = 'tsx', className, minLines }: CodeBlockProps) {
  const text = code.trim();
  return (
    <SharedCodeBlock
      code={text}
      lang={lang}
      highlight={highlight}
      minLines={minLines}
      classNames={DOCS_CODE_LOOK}
      copyButton={<DocsCopyButton text={text} />}
      className={className}
    />
  );
}
