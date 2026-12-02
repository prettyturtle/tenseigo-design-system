import { Checkbox } from '@tenseigo/ui/inputs/Checkbox';
import contract from '@tenseigo/ui/inputs/Checkbox.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Checkbox',
  category: 'inputs',
  order: 2,
  description: '체크 상자. 라벨까지 줄 전체를 눌러도 되고(높이 44), 켜지면 체크가 한 획으로 그어집니다. 일부만 고른 상태도 있습니다.',
  status: 'stable',
};

const TOPICS = ['인사', '존댓말', '부활동', '급식'];

function AllDemo() {
  const [picked, setPicked] = useState<string[]>(['인사']);
  const all = picked.length === TOPICS.length;
  return (
    <div className="flex w-full max-w-sm flex-col">
      <Checkbox label="모두 고르기" checked={all} indeterminate={!all && picked.length > 0} onCheckedChange={() => setPicked(all ? [] : TOPICS)} />
      <div className="ml-8 flex flex-col">
        {TOPICS.map((t) => (
          <Checkbox key={t} label={t} checked={picked.includes(t)} onCheckedChange={(on) => setPicked((p) => (on ? [...p, t] : p.filter((x) => x !== t)))} />
        ))}
      </div>
    </div>
  );
}

export default function CheckboxPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Checkbox } from '@tenseigo/ui/inputs/Checkbox';" />
      <Section title="예제">
        <Example
          align="stretch"
          code={{
            web: `<Checkbox label="모두 고르기" checked={all} indeterminate={some} onCheckedChange={toggleAll} />
<Checkbox label="인사" checked={picked.includes('인사')} onCheckedChange={…} />`,
            swift: `// snippet: partial
TCheckbox("모두 고르기", checked: Binding(get: { all }, set: { toggleAll($0) }), indeterminate: some)
TCheckbox("인사", checked: Binding(get: { picked.contains("인사") }, set: { … }))`,
            kotlin: `TCheckbox(label = "모두 고르기", checked = all, onCheckedChange = { toggleAll(it) }, indeterminate = some)
TCheckbox(label = "인사", checked = "인사" in picked, onCheckedChange = { … })`,
          }}
        >
          <div className="flex justify-center">
            <AllDemo />
          </div>
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={4}>
          <Variant label="default" note="2pt borderInput">
            <Checkbox label="알림 받기" />
          </Variant>
          <Variant label="checked" note="accentStrong 채움">
            <Checkbox label="알림 받기" defaultChecked />
          </Variant>
          <Variant label="indeterminate" note="일부만">
            <Checkbox label="모두 고르기" indeterminate />
          </Variant>
          <Variant label="description" note="설명 한 줄">
            <Checkbox label="후리가나 표시" description="한자 위에 읽는 법을 작게" defaultChecked />
          </Variant>
          <Variant label="error" note="danger 테두리">
            <Checkbox label="약관에 동의해요" invalid />
          </Variant>
          <Variant label="disabled" note="투명도 0.38">
            <Checkbox label="AI 자유 대화" disabled />
          </Variant>
          <Variant label="disabled · checked">
            <Checkbox label="기본 단어장" disabled defaultChecked />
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
