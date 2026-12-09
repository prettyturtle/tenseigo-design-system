import { CopyButton } from '@tenseigo/ui/actions/CopyButton';
import contract from '@tenseigo/ui/actions/CopyButton.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'CopyButton',
  category: 'actions',
  order: 22,
  description: '누르면 글을 복사하고 잠깐 체크와 「복사됨」으로 바뀌는 버튼. 결과는 화면 읽기 프로그램에 조용히 알립니다. 아이콘 버튼이나 글자 버튼 모양으로 씁니다.',
  status: 'beta',
};

export default function CopyButtonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CopyButton } from '@tenseigo/ui/actions/CopyButton';" />

      <Section title="예제">
        <Example
          title="아이콘 버튼 — 값 옆에"
          description="복사하면 체크가 1.4초 동안 보입니다. 읽어 주는 이름은 기본 「복사」이고, 무엇을 복사하는지 label 로 알려 주면 더 좋습니다."
          code={{
            web: `<code>sc-2026-0412</code>
<CopyButton text="sc-2026-0412" label="장면 ID 복사" />`,
            swift: `HStack {
  Text("sc-2026-0412").tenseigoText(ts.type.body, family: .mono)
  TCopyButton(text: "sc-2026-0412", label: "장면 ID 복사")
}`,
            kotlin: `Row(verticalAlignment = Alignment.CenterVertically) {
  Text(text = "sc-2026-0412", fontFamily = Tenseigo.fonts.mono)
  TCopyButton(text = "sc-2026-0412", label = "장면 ID 복사")
}`,
          }}
        >
          <span className="flex items-center gap-1 rounded-md bg-surface-2 ps-3">
            <code className="font-mono text-caption">sc-2026-0412</code>
            <CopyButton text="sc-2026-0412" label="장면 ID 복사" size="sm" />
          </span>
        </Example>

        <Example
          title="글자 버튼"
          description="appearance 를 button 으로 주면 Button 모양이 됩니다. 「복사」와 「복사됨」을 겹쳐 두어 바뀌어도 버튼 폭이 그대로입니다."
          code={{
            web: `<CopyButton appearance="button" text={inviteLink} label="초대 링크 복사" />`,
            swift: `TCopyButton(text: inviteLink, label: "초대 링크 복사", appearance: .button)`,
            kotlin: `TCopyButton(text = inviteLink, label = "초대 링크 복사", appearance = TCopyButtonAppearance.Button)`,
          }}
        >
          <CopyButton appearance="button" text="https://tenseigo.app/invite/ab12" label="초대 링크 복사" />
        </Example>

        <Example
          title="설명 연결 · 추적 표시"
          description="id · data-* · aria-* 같은 나머지 속성은 버튼에 그대로 넘어갑니다. 옆 안내 글을 aria-describedby 로 이어 주면 버튼 이름 뒤에 그 글도 읽어 줍니다."
          code={{
            web: `<p id="key-hint">이 열쇠는 다시 볼 수 없어요</p>
<CopyButton text={apiKey} label="열쇠 복사" aria-describedby="key-hint" data-track="copy-key" />`,
            swift: `// sensitive: 이 기기에만 두고 2분 뒤 클립보드에서 지운다(열쇠 · 인증 코드)
TCopyButton(text: apiKey, label: "열쇠 복사", sensitive: true)
  .accessibilityHint("이 열쇠는 다시 볼 수 없어요")`,
            kotlin: `TCopyButton(text = apiKey, label = "열쇠 복사",
  modifier = Modifier.semantics { stateDescription = "이 열쇠는 다시 볼 수 없어요" })`,
          }}
        >
          <span className="flex items-center gap-2">
            <span id="copy-key-hint" className="text-caption text-text-muted">
              이 열쇠는 다시 볼 수 없어요
            </span>
            <CopyButton text="tk_live_0412" label="열쇠 복사" aria-describedby="copy-key-hint" data-track="copy-key" />
          </span>
        </Example>
      </Section>

      <Section title="모양">
        <VariantGrid columns={4}>
          <Variant label="icon · ghost" note="기본">
            <CopyButton text="こんにちは" />
          </Variant>
          <Variant label="icon · outline">
            <CopyButton text="こんにちは" variant="outline" />
          </Variant>
          <Variant label="button · secondary" note="글자 버튼 기본">
            <CopyButton appearance="button" text="こんにちは" />
          </Variant>
          <Variant label="disabled">
            <CopyButton text="こんにちは" disabled />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '버튼 이름은 복사한 뒤에도 그대로이고, 결과(「복사됨」 또는 실패 안내)는 앱이 함께 쓰는 보이지 않는 알림 영역(announce, polite)이 읽어 줍니다.',
            '클립보드 API 가 막혀 있으면(권한이 없거나 http 주소) 예전 방식으로 한 번 더 시도하고, 그래도 안 되면 「복사하지 못했어요. 다시 시도해 주세요」를 읽어 줍니다.',
            '아이콘 모양도 누르는 영역은 44 이상입니다(hit-area).',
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
