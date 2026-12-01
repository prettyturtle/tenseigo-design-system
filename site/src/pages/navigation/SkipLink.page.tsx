import { SkipLink } from '@tenseigo/ui/navigation/SkipLink';
import contract from '@tenseigo/ui/navigation/SkipLink.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'SkipLink',
  category: 'navigation',
  order: 8,
  description: '「본문으로 건너뛰기」. 페이지 맨 앞에 두는 링크로, 키보드 포커스가 올 때만 왼쪽 위에 나타나고 누르면 본문으로 포커스를 옮깁니다.',
  status: 'beta',
};

export default function SkipLinkPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SkipLink } from '@tenseigo/ui/navigation/SkipLink';" />
      <Section title="예제">
        <Example
          description="이 문서 사이트도 씁니다 — 주소 막대를 누른 뒤 Tab 을 한 번 누르면 왼쪽 위에 나타납니다. 아래 미리보기는 Tab 으로 링크에 가서 Enter 를 누르면 회색 상자로 포커스가 옮겨 갑니다."
          code={{
            web: `<body>
  <SkipLink />
  <header>…</header>
  <main id="main">…</main>
</body>`,
            swift: `// 앱은 건너뛰기 링크 대신 제목 표시로 — VoiceOver 로터가 제목으로 바로 간다
Text("오늘의 장면")
  .tenseigoText(ts.type.title)
  .accessibilityAddTraits(.isHeader)`,
            kotlin: `// 앱은 건너뛰기 링크 대신 제목 표시로 — TalkBack 이 제목으로 바로 간다
Text(
  text = "오늘의 장면",
  style = Tenseigo.type.title,
  modifier = Modifier.semantics { heading() },
)`,
          }}
        >
          <div className="flex w-full max-w-md flex-col gap-3">
            <SkipLink targetId="skip-demo-main" />
            <div className="rounded-md bg-surface-2 px-4 py-3 text-caption text-text-muted">위 막대 (메뉴 여러 개)</div>
            <div id="skip-demo-main" className="rounded-md bg-surface-2 px-4 py-6 text-body outline-offset-2 focus:outline-2 focus:outline-focus">
              본문
            </div>
          </div>
        </Example>
      </Section>
      <Section title="모양">
        <VariantGrid columns={2}>
          <Variant label="focused" note="포커스가 왔을 때의 모양">
            <SkipLink targetId="skip-demo-main" className="not-sr-only! px-3! py-2!" />
          </Variant>
          <Variant label="default" note="평소엔 화면에서만 숨김">
            <span className="text-caption text-text-subtle">(보이지 않음)</span>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '페이지에서 맨 처음 Tab 이 닿는 곳에 둡니다. 평소엔 화면에서만 숨기고 읽어 주기는 합니다.',
            '누르면 주소의 # 를 바꾸지 않고 대상으로 포커스를 옮깁니다. <main> 처럼 원래 포커스를 받지 않는 요소는 tabindex=-1 을 달아 받게 하므로(탭 순서에는 들지 않음) 다음 Tab 이 본문 안에서 이어집니다.',
            '글자는 화면 언어 사전을 따릅니다 (「본문으로 건너뛰기」 · 「本文へスキップ」).',
          ]}
        />
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>
      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
