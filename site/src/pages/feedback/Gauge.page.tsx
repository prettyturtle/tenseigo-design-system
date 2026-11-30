import { Gauge } from '@tenseigo/ui/feedback/Gauge';
import contract from '@tenseigo/ui/feedback/Gauge.contract.json';
import { Slider } from '@tenseigo/ui/inputs/Slider';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Gauge',
  category: 'feedback',
  order: 11,
  description: '반원 게이지. 범위 안의 값(점수 · 정확도 · 사용량)을 왼쪽에서 오른쪽으로 채우고, 양 끝에 최소 · 최대, 원하면 기준 눈금을 둡니다.',
  status: 'beta',
};

function Live() {
  const [v, setV] = useState(72);
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-6">
      <Gauge value={v} label="말하기 점수" valueText={`${v}점`} thresholds={[80]} tone={v >= 80 ? 'success' : 'accent'} />
      <Slider label="점수" value={v} onValueChange={setV} className="w-full" />
    </div>
  );
}

export default function GaugePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Gauge } from '@tenseigo/ui/feedback/Gauge';" />

      <Section title="예제">
        <Example
          description="값을 움직여 보세요. 채움은 gentle 스프링으로 따라가고, 80 의 기준 눈금을 넘으면 넘기는 쪽이 tone 을 바꿉니다. 기준의 뜻은 valueText 에도 적습니다."
          code={{
            web: `<Gauge
  value={score}
  label="말하기 점수"
  valueText={\`\${score}점\`}
  thresholds={[80]}
  tone={score >= 80 ? 'success' : 'accent'}
/>`,
            swift: `TGauge(value: score, in: 0...100, label: "말하기 점수", valueText: "\\(score)점", thresholds: [80],
       tone: score >= 80 ? .success : .accent)`,
            kotlin: `TGauge(value = score, range = 0f..100f, label = "말하기 점수", valueText = "\${score}점", thresholds = listOf(80f),
       tone = if (score >= 80) GaugeTone.Success else GaugeTone.Accent)`,
          }}
        >
          <Live />
        </Example>
      </Section>

      <Section title="크기">
        <VariantGrid columns={3}>
          <Variant label="sm" note="96">
            <Gauge size="sm" value={40} label="정확도" valueText="40%" />
          </Variant>
          <Variant label="md" note="160 · 기본">
            <Gauge value={40} label="정확도" valueText="40%" />
          </Variant>
          <Variant label="lg" note="224">
            <Gauge size="lg" value={40} label="정확도" valueText="40%" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="색 · 범위 글자" description="색만으로 좋음 · 나쁨을 말하지 않습니다 — 같은 뜻을 valueText 에 글로 적습니다.">
        <VariantGrid columns={2}>
          <Variant label="tone=warning" note="이번 달 음성 생성 예산">
            <Gauge value={52} max={60} label="이번 달 음성 생성 예산" valueText="$52 / $60 사용" minLabel="$0" maxLabel="$60" tone="warning" />
          </Variant>
          <Variant label="minLabel · maxLabel" note="1~5 단계">
            <Gauge value={2} min={1} max={5} label="말하기 속도" valueText="조금 느림" minLabel="느림" maxLabel="빠름" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            'role="meter" — 이름(label)과 최소 · 최대 · 지금 값을 읽어 줍니다. 「72점」처럼 단위가 있으면 valueText 로 줍니다.',
            '반원 · 눈금 · 글자는 장식이라 숨깁니다. 기준 눈금의 뜻(예: 목표 80점)은 valueText 에 함께 적습니다.',
            '얼마나 끝났는지(진행)는 Progress, 범위 안의 측정값은 Gauge 를 씁니다.',
            '동작 줄이기에서는 스프링 대신 짧은 페이드로 바로 그 값이 됩니다.',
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
