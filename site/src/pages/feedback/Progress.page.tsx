import { Button } from '@tenseigo/ui/actions/Button';
import { Progress } from '@tenseigo/ui/feedback/Progress';
import contract from '@tenseigo/ui/feedback/Progress.contract.json';
import { Minus, Plus } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Progress',
  category: 'feedback',
  order: 4,
  description: '진행 막대와 고리. 값이 바뀌면 gentle 스프링으로 따라가고, 얼마나 남았는지 모르면 조각이 흐릅니다.',
  status: 'stable',
};

function LessonDemo() {
  const [step, setStep] = useState(3);
  const total = 8;
  return (
    <div className="flex w-full max-w-md flex-col items-stretch gap-5">
      <Progress label="수업 진행" value={step} max={total} showLabel />
      <div className="flex items-center justify-center gap-6">
        <Progress variant="ring" label="수업 진행" value={step} max={total} />
        <Progress variant="ring" size="lg" label="오늘 목표" value={step} max={total}>
          <span className="relative text-center">
            <span className="block text-label tabular-nums">{step}</span>
            <span className="block text-caption text-text-muted">/ {total}</span>
          </span>
        </Progress>
      </div>
      <div className="flex justify-center gap-2">
        <Button variant="secondary" size="sm" leadingIcon={Minus} disabled={step <= 0} onClick={() => setStep(step - 1)}>
          이전
        </Button>
        <Button variant="secondary" size="sm" leadingIcon={Plus} disabled={step >= total} onClick={() => setStep(step + 1)}>
          맞힘
        </Button>
      </div>
    </div>
  );
}

export default function ProgressPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Progress } from '@tenseigo/ui/feedback/Progress';" />

      <Section title="예제">
        <Example
          description="맞힘을 누르면 막대와 고리가 함께 스프링으로 따라갑니다. 값 글자는 가장 넓은 값의 자리를 잡아 두어 바뀌어도 폭이 그대로입니다."
          code={{
            web: `<Progress label="수업 진행" value={3} max={8} showLabel />
<Progress variant="ring" label="수업 진행" value={3} max={8} />
<Progress variant="ring" size="lg" label="오늘 목표" value={3} max={8}>3 / 8</Progress>`,
            swift: `TProgress(label: "수업 진행", value: 3, max: 8, showLabel: true)
TProgress(variant: .ring, label: "수업 진행", value: 3, max: 8)
TProgress(variant: .ring, size: .lg, label: "오늘 목표", value: 3, max: 8) { Text("3 / 8") }`,
            kotlin: `TProgress(label = "수업 진행", value = 3, max = 8, showLabel = true)
TProgress(variant = TProgressVariant.Ring, label = "수업 진행", value = 3, max = 8)
TProgress(variant = TProgressVariant.Ring, size = TProgressSize.Lg, label = "오늘 목표", value = 3, max = 8, content = { Text(text = "3 / 8") })`,
          }}
        >
          <LessonDemo />
        </Example>
        <Example
          title="기준 눈금"
          description="thresholds 에 목표 값을 주면 길을 가로지르는 짧은 선이 생깁니다(Gauge 와 같은 이름 · 모양). 채움 위에서도 보이게 바탕색 테를 두르고, 눈금은 보이기만 하므로 뜻은 valueText 에 함께 적습니다."
          code={{
            web: `<Progress label="이번 주 수업" value={4} max={7} thresholds={[5]} valueText="4 / 7, 목표 5" showLabel />
<Progress variant="ring" size="lg" label="오늘 목표" value={3} max={8} thresholds={[6]} valueText="3 / 8, 목표 6" />`,
            swift: `TProgress(label: "이번 주 수업", value: 4, max: 7, thresholds: [5], valueText: "4 / 7, 목표 5", showLabel: true)
TProgress(variant: .ring, size: .lg, label: "오늘 목표", value: 3, max: 8, thresholds: [6], valueText: "3 / 8, 목표 6")`,
            kotlin: `TProgress(label = "이번 주 수업", value = 4, max = 7, thresholds = listOf(5), valueText = "4 / 7, 목표 5", showLabel = true)
TProgress(variant = TProgressVariant.Ring, size = TProgressSize.Lg, label = "오늘 목표", value = 3, max = 8, thresholds = listOf(6), valueText = "3 / 8, 목표 6")`,
          }}
        >
          <div className="flex w-full max-w-md flex-col items-stretch gap-6">
            <Progress label="이번 주 수업" value={4} max={7} thresholds={[5]} valueText="4 / 7, 목표 5" showLabel />
            <div className="flex items-center justify-center gap-6">
              <Progress variant="ring" label="오늘 목표" value={3} max={8} thresholds={[6]} valueText="3 / 8, 목표 6" />
              <Progress variant="ring" size="lg" label="오늘 목표" value={7} max={8} thresholds={[6]} valueText="7 / 8, 목표 6" />
            </div>
          </div>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={3}>
          <Variant label="bar · sm / md / lg" note="4 · 8 · 12">
            <div className="grid w-full gap-3">
              <Progress size="sm" label="sm" value={40} />
              <Progress size="md" label="md" value={60} />
              <Progress size="lg" label="lg" value={80} />
            </div>
          </Variant>
          <Variant label="ring · sm / md / lg" note="24 · 48 · 72">
            <Progress variant="ring" size="sm" label="sm" value={40} />
            <Progress variant="ring" size="md" label="md" value={60} />
            <Progress variant="ring" size="lg" label="lg" value={80} />
          </Variant>
          <Variant label="indeterminate" note="모를 때 — 동작 줄이기에서는 숨쉬기">
            <div className="grid w-full gap-4">
              <Progress indeterminate label="불러오는 중" />
              <div className="flex justify-center">
                <Progress variant="ring" indeterminate label="불러오는 중" />
              </div>
            </div>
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
