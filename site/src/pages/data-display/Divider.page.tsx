import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Divider } from '@tenseigo/ui/data-display/Divider';
import contract from '@tenseigo/ui/data-display/Divider.contract.json';
import type { LucideIcon } from '@tenseigo/ui/icons/Icon';
import { Bold, Italic, Underline } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Divider',
  category: 'data-display',
  order: 7,
  description: '머리카락 같은 구분선 (color.border, 1). 가로 · 세로, 앞을 비우는 inset, 가운데 글자(또는).',
  status: 'stable',
};

/** 도구 막대의 켜고 끄는 버튼 — 켜지면 tonal 로 바뀌어 눌러 본 결과가 보인다 */
function FormatToggle({ label, icon }: { label: string; icon: LucideIcon }) {
  const [on, setOn] = useState(false);
  return <IconButton label={label} icon={icon} size="sm" variant={on ? 'tonal' : 'ghost'} pressed={on} onPressedChange={setOn} />;
}

export default function DividerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Divider } from '@tenseigo/ui/data-display/Divider';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="로그인 — 가운데 글자"
          code={{
            web: `<Button block>이메일로 계속</Button>
<Divider label="또는" />
<Button block variant="secondary">Apple 로 계속</Button>`,
            swift: `TButton("이메일로 계속", block: true) { }
TDivider(label: "또는")
TButton("Apple 로 계속", variant: .secondary, block: true) { }`,
            kotlin: `TButton(text = "이메일로 계속", block = true, onPress = { })
TDivider(label = "또는")
TButton(text = "Apple 로 계속", variant = TButtonVariant.Secondary, block = true, onPress = { })`,
          }}
        >
          <div className="mx-auto flex w-full max-w-xs flex-col gap-4">
            <Button block>이메일로 계속</Button>
            <Divider label="또는" />
            <Button block variant="secondary">
              Apple 로 계속
            </Button>
          </div>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={3}>
          <Variant label="horizontal" note="기본">
            <Divider />
          </Variant>
          <Variant label="inset" note="앞 16 비움 — 목록 안">
            <div className="w-full">
              <p className="py-2 pl-4 text-[15px]">위 줄</p>
              <Divider inset />
              <p className="py-2 pl-4 text-[15px]">아래 줄</p>
            </div>
          </Variant>
          <Variant label="vertical" note="도구 막대 묶음 사이">
            <div className="flex h-10 items-center gap-1">
              <FormatToggle label="굵게" icon={Bold} />
              <FormatToggle label="기울임" icon={Italic} />
              <Divider orientation="vertical" className="mx-1 my-2" />
              <FormatToggle label="밑줄" icon={Underline} />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Divider.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
