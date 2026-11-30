import { RangeSlider } from '@tenseigo/ui/inputs/RangeSlider';
import contract from '@tenseigo/ui/inputs/RangeSlider.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'RangeSlider',
  category: 'inputs',
  order: 5.5,
  description: '범위 고르기 — 손잡이 둘로 작은 값과 큰 값을 고릅니다. 길과 손잡이는 Slider 와 같고, 손잡이는 서로 넘어가지 않습니다.',
  status: 'beta',
};

function MinutesDemo() {
  const [v, setV] = useState<[number, number]>([10, 30]);
  return (
    <div className="w-full max-w-sm">
      <RangeSlider label="학습 시간" min={0} max={60} step={5} minDistance={5} value={v} onValueChange={setV} format={(x) => `${x}분`} />
    </div>
  );
}

export default function RangeSliderPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RangeSlider } from '@tenseigo/ui/inputs/RangeSlider';" />
      <Section title="예제">
        <Example
          description="백오피스의 학습 시간 필터. 길 아무 곳이나 누르면 가까운 손잡이가 그리로 갑니다. minDistance 만큼은 늘 떨어져 있습니다."
          code={{
            web: `const [minutes, setMinutes] = useState<[number, number]>([10, 30]);
<RangeSlider label="학습 시간" min={0} max={60} step={5} minDistance={5} value={minutes} onValueChange={setMinutes} format={(x) => \`\${x}분\`} />`,
            swift: `@State private var minutes: ClosedRange<Double> = 10...30

TRangeSlider("학습 시간", value: $minutes, min: 0, max: 60, step: 5, minDistance: 5, format: { "\\(Int($0))분" })`,
            kotlin: `var minutes by remember { mutableStateOf(10f..30f) }

TRangeSlider(label = "학습 시간", value = minutes, onValueChange = { minutes = it }, min = 0f, max = 60f, step = 5f, minDistance = 5f, format = { "\${it.toInt()}분" })`,
          }}
        >
          <MinutesDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <RangeSlider className="w-full" label="정답률" defaultValue={[40, 80]} format={(x) => `${x}%`} />
          </Variant>
          <Variant label="hideValue">
            <RangeSlider className="w-full" label="학년" min={1} max={6} defaultValue={[2, 4]} hideValue />
          </Variant>
          <Variant label="disabled">
            <RangeSlider className="w-full" label="가격" defaultValue={[20, 60]} disabled />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>손잡이마다 slider 이고 「라벨 최소」 · 「라벨 최대」 로 읽힙니다. 값은 format 결과로 읽습니다.</li>
          <li>작은 손잡이의 최댓값은 큰 손잡이 값, 큰 손잡이의 최솟값은 작은 손잡이 값이라 서로 넘지 않는다는 것이 읽힙니다.</li>
          <li>← → ↑ ↓ 한 칸, PageUp · PageDown 큰 폭, Home · End 끝까지(다른 손잡이 앞에서 멈춤).</li>
          <li>끌지 않고 길을 눌러도 값이 바뀝니다. 손잡이는 Slider 와 같은 24 크기이고 누르는 줄 높이는 44 입니다.</li>
        </ul>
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
