import { Switch } from '@tenseigo/ui/inputs/Switch';
import contract from '@tenseigo/ui/inputs/Switch.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Switch',
  category: 'inputs',
  order: 4,
  description: '켜고 끄기 (설정). 누르는 동안 손잡이가 옆으로 늘어나고, 놓으면 snappy 스프링으로 미끄러집니다.',
  status: 'stable',
};

function SettingsDemo() {
  const [furi, setFuri] = useState(true);
  return (
    <div className="flex w-full max-w-md flex-col divide-y divide-border">
      <Switch block label="후리가나 표시" checked={furi} onCheckedChange={setFuri} description={furi ? '한자 위에 읽는 법이 보여요' : '한자만 보여요'} />
      <Switch block label="한국어 발음 표시" defaultChecked />
      <Switch block label="대사 자동 재생" />
      <Switch block label="AI 자유 대화 (Plus AI)" disabled />
    </div>
  );
}

export default function SwitchPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Switch } from '@tenseigo/ui/inputs/Switch';" />
      <Section title="예제">
        <Example
          code={{
            web: `<Switch block label="후리가나 표시" checked={furi} onCheckedChange={setFuri} />
<Switch block label="대사 자동 재생" />
<Switch block label="AI 자유 대화 (Plus AI)" disabled />`,
            swift: `TSwitch("후리가나 표시", checked: $furi, block: true)
TSwitch("대사 자동 재생", block: true)
TSwitch("AI 자유 대화 (Plus AI)", block: true, disabled: true)`,
            kotlin: `TSwitch(label = "후리가나 표시", checked = furi, onCheckedChange = { furi = it }, block = true)
TSwitch(label = "대사 자동 재생", block = true)
TSwitch(label = "AI 자유 대화 (Plus AI)", block = true, disabled = true)`,
          }}
        >
          <SettingsDemo />
        </Example>
      </Section>
      <Section title="상태" description="꺼진 길은 color.borderInput 이라 바탕과 3:1 이상, 손잡이는 color.knob(라이트 흰색 · 다크 먹색)입니다. 앱에서는 기기의 「켬/끔 레이블」 설정을 켰을 때만 길에 I · O 표시가 붙습니다.">
        <VariantGrid columns={4}>
          <Variant label="off">
            <Switch label="꺼짐" hideLabel />
          </Variant>
          <Variant label="on">
            <Switch label="켜짐" hideLabel defaultChecked />
          </Variant>
          <Variant label="disabled">
            <Switch label="비활성" hideLabel disabled />
          </Variant>
          <Variant label="disabled · on">
            <Switch label="비활성 켜짐" hideLabel disabled defaultChecked />
          </Variant>
        </VariantGrid>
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
