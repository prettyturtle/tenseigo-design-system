import { SwatchPicker } from '@tenseigo/ui/inputs/SwatchPicker';
import contract from '@tenseigo/ui/inputs/SwatchPicker.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'SwatchPicker',
  category: 'inputs',
  order: 33,
  description: '색 칸 몇 개 중 하나 고르기 (인물 머리색 · 옷 색). 칸 색과 이름은 부르는 쪽 자료에서 오고, 고른 칸은 accent 고리로 보입니다.',
  status: 'beta',
};

// 문서용 작은 견본 — 실제 색은 인물 자료(등장인물 주문서의 머리색)에서 온다
const HAIR = [
  { value: 'black', label: '검정', color: 'oklch(0.25 0.01 260)' },
  { value: 'brown', label: '밤색', color: 'oklch(0.42 0.07 50)' },
  { value: 'ash', label: '애쉬', color: 'oklch(0.62 0.02 250)' },
  { value: 'pink', label: '분홍', color: 'oklch(0.78 0.09 0)' },
  { value: 'gold', label: '금색', color: 'oklch(0.82 0.11 85)' },
];

function HairDemo() {
  const [hair, setHair] = useState('brown');
  return (
    <div className="flex flex-col items-center gap-3">
      <SwatchPicker label="머리색" options={HAIR} value={hair} onValueChange={setHair} />
      <span className="text-caption text-text-muted">머리색: {HAIR.find((h) => h.value === hair)?.label}</span>
    </div>
  );
}

export default function SwatchPickerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SwatchPicker } from '@tenseigo/ui/inputs/SwatchPicker';" />

      <Section title="예제">
        <Example
          title="머리색"
          description="Tab 은 고른 칸 하나에 서고, 방향키로 옮기면 바로 골라집니다. 칸마다 색 이름(label)을 읽어 주므로 색만으로 고르지 않습니다. 고른 색 이름을 화면에도 보여야 하면 옆에 적습니다."
          code={{
            web: `<SwatchPicker
  label="머리색"
  options={hairColors.map((c) => ({ value: c.id, label: c.name, color: c.css }))}
  value={hair}
  onValueChange={setHair}
/>`,
            swift: `TSwatchPicker(label: "머리색", options: hairColors.map { .init(value: $0.id, label: $0.name, color: $0.color) }, selection: $hair)`,
            kotlin: `TSwatchPicker(label = "머리색", options = hairColors.map { SwatchOption(it.id, it.name, it.color) }, value = hair, onValueChange = { hair = it })`,
          }}
        >
          <HairDemo />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="고른 칸 없음" note="Tab 은 첫 칸">
            <SwatchPicker label="옷 색" options={HAIR.slice(0, 3)} />
          </Variant>
          <Variant label="고름" note="accent 고리">
            <SwatchPicker label="옷 색" options={HAIR.slice(0, 3)} defaultValue="ash" />
          </Variant>
          <Variant label="꺼진 칸" note="disabled — 건너뜀">
            <SwatchPicker label="옷 색" options={HAIR.slice(0, 3).map((o, i) => ({ ...o, disabled: i === 1 }))} defaultValue="black" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '라디오 묶음(radiogroup)입니다. Tab 은 고른 칸 하나로 들어오고, ← → (↑ ↓) 로 옮기면 바로 골라지며 Home · End 로 처음 · 끝에 갑니다. 꺼진 칸은 건너뜁니다.',
            '칸은 32 지만 누르는 영역은 44 이고, 칸 사이 12 라 누르는 영역이 겹치지 않습니다.',
            '고른 표시는 바탕과 한 겹 띄운 accent 고리이고, 포커스 고리는 그 바깥에 따로 보여 둘이 겹치지 않습니다.',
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
