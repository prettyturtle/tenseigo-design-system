import { Slider } from '@tenseigo/ui/inputs/Slider';
import contract from '@tenseigo/ui/inputs/Slider.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Slider',
  category: 'inputs',
  order: 5,
  description: '범위 고르기 (재생 속도 등). 브라우저 기본 range 라 키보드와 읽어 주기가 따라오고, 손잡이는 누르는 동안 1.15배가 됩니다.',
  status: 'stable',
};

function SpeedDemo() {
  const [v, setV] = useState(1);
  return (
    <div className="w-full max-w-sm">
      <Slider label="재생 속도" min={0.6} max={1.4} step={0.1} value={v} onValueChange={setV} format={(x) => `${x.toFixed(1)}×`} />
    </div>
  );
}

export default function SliderPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Slider } from '@tenseigo/ui/inputs/Slider';" />
      <Section title="예제">
        <Example
          code={{
            web: `<Slider label="재생 속도" min={0.6} max={1.4} step={0.1} value={speed} onValueChange={setSpeed} format={(x) => \`\${x.toFixed(1)}×\`} />`,
            swift: `TSlider("재생 속도", value: $speed, min: 0.6, max: 1.4, step: 0.1, format: { String(format: "%.1f×", $0) })`,
            kotlin: `TSlider(label = "재생 속도", value = speed, onValueChange = { speed = it }, min = 0.6f, max = 1.4f, step = 0.1f, format = { "%.1f×".format(it) })`,
          }}
        >
          <SpeedDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <Slider className="w-full" label="소리 크기" defaultValue={60} format={(x) => `${x}%`} />
          </Variant>
          <Variant label="hideValue">
            <Slider className="w-full" label="밝기" defaultValue={30} hideValue />
          </Variant>
          <Variant label="disabled">
            <Slider className="w-full" label="마이크 감도" defaultValue={40} disabled />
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
