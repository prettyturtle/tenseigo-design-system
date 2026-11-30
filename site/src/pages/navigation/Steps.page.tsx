import { Button } from '@tenseigo/ui/actions/Button';
import { Card } from '@tenseigo/ui/data-display/Card';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { Steps, type StepItem } from '@tenseigo/ui/navigation/Steps';
import contract from '@tenseigo/ui/navigation/Steps.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Steps',
  category: 'navigation',
  order: 7,
  description: '여러 단계로 된 일의 진행 (가입, 레벨 테스트). 끝낸 단계는 체크가 톡 튀어나오고, 단계 사이 선이 부드럽게 차오릅니다.',
  status: 'stable',
};

const SIGNUP: StepItem[] = [
  { id: 'goal', label: '목표', description: '하루 15분' },
  { id: 'level', label: '수준', description: '히라가나부터' },
  { id: 'voice', label: '목소리' },
  { id: 'done', label: '시작' },
];

function Demo() {
  const [current, setCurrent] = useState(1);
  return (
    <div className="flex w-full flex-col gap-6">
      <Steps steps={SIGNUP} current={current} onStepPress={setCurrent} label="가입 단계" />
      <div className="flex justify-center gap-2">
        <Button variant="secondary" disabled={current === 0} onClick={() => setCurrent((c) => Math.max(0, c - 1))}>
          이전
        </Button>
        <Button disabled={current === SIGNUP.length} onClick={() => setCurrent((c) => Math.min(SIGNUP.length, c + 1))}>
          다음
        </Button>
      </div>
    </div>
  );
}

// 끝낸 단계는 처리한 시각, 지금·남은 단계는 진행 상황을 보인다 — 시각은 서버가 정해 준 글자 그대로
const DELIVERY = [
  { id: 'paid', label: '결제 완료', done: '11월 26일 14:20', pending: '' },
  { id: 'packing', label: '상품 준비', done: '11월 26일 18:05', pending: '' },
  { id: 'shipping', label: '배송 중', done: '11월 27일 09:12', pending: '서울 마포 터미널에서 출발' },
  { id: 'delivered', label: '배송 완료', done: '11월 27일 16:40', pending: '오늘 도착 예정' },
];

/** 주문 · 배송 단계 — 「배송 상태 새로고침」을 누르면 한 단계씩 나아간다 */
function DeliveryDemo() {
  const [current, setCurrent] = useState(2);
  const steps: StepItem[] = DELIVERY.map((s, i) => ({ id: s.id, label: s.label, description: (i < current ? s.done : s.pending) || undefined }));
  const finished = current >= DELIVERY.length;
  return (
    <Card
      divided
      title="배송 현황"
      description="주문 번호 20261126-0412"
      titleAs="h3"
      trailing={<Tag size="sm" tone={finished ? 'success' : 'accent'}>{finished ? '배송 완료' : (DELIVERY[current]?.label ?? '')}</Tag>}
      footer={
        <Button size="sm" variant="secondary" disabled={finished} onClick={() => setCurrent((c) => Math.min(DELIVERY.length, c + 1))}>
          배송 상태 새로고침
        </Button>
      }
      className="mx-auto max-w-sm"
    >
      <div className="px-4 py-4">
        <Steps orientation="vertical" steps={steps} current={current} label="배송 단계" />
      </div>
    </Card>
  );
}

export default function StepsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Steps } from '@tenseigo/ui/navigation/Steps';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="가입 단계"
          description="다음을 누르면 지금 단계가 끝남으로 바뀌며 체크가 bouncy 로 나오고, 선이 gentle 로 차오릅니다. 끝낸 단계의 원을 누르면 그 단계로 돌아갑니다 (onStepPress)."
          code={{
            web: `const [current, setCurrent] = useState(1);
<Steps
  steps={[{ id: 'goal', label: '목표', description: '하루 15분' }, { id: 'level', label: '수준' }, { id: 'voice', label: '목소리' }, { id: 'done', label: '시작' }]}
  current={current}
  onStepPress={setCurrent}
/>`,
            swift: `@State private var current = 1

TSteps(
  steps: [
    TStep(id: "goal", label: "목표", description: "하루 15분"),
    TStep(id: "level", label: "수준"),
    TStep(id: "voice", label: "목소리"),
    TStep(id: "done", label: "시작"),
  ],
  current: current,
  onStepPress: { current = $0 }
)`,
            kotlin: `var current by remember { mutableStateOf(1) }

TSteps(
  steps = listOf(
    TStep(id = "goal", label = "목표", description = "하루 15분"),
    TStep(id = "level", label = "수준"),
    TStep(id = "voice", label = "목소리"),
    TStep(id = "done", label = "시작"),
  ),
  current = current,
  onStepPress = { current = it },
)`,
          }}
        >
          <Demo />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="세로" note="orientation='vertical' — 좁은 화면, 설명이 길 때">
            <Steps
              orientation="vertical"
              current={1}
              steps={[
                { id: 'a', label: '듣기 테스트', description: '8문항 · 3분' },
                { id: 'b', label: '읽기 테스트', description: '히라가나 · 가타카나' },
                { id: 'c', label: '결과', description: '알맞은 학기에서 시작' },
              ]}
            />
          </Variant>
          <Variant label="모두 끝냄" note="current = steps.length">
            <Steps className="w-full" current={3} steps={SIGNUP.slice(0, 3)} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 Steps 를 Card 안에 조합합니다.">
        <Example
          align="stretch"
          title="주문 · 배송 단계"
          description="세로 Steps 로 단계마다 처리한 시각을 보이고, 아직 안 온 단계에는 예정을 적습니다. 단계를 고르는 화면이 아니라 onStepPress 는 주지 않습니다. 「배송 상태 새로고침」을 누르면 다음 단계로 넘어가며 체크가 나오고 선이 차오릅니다."
          code={{
            web: `const steps = DELIVERY.map((s, i) => ({ id: s.id, label: s.label, description: i < current ? s.doneAt : s.pending }));

<Card divided title="배송 현황" description="주문 번호 20261126-0412" titleAs="h3"
  trailing={<Tag size="sm" tone="accent">배송 중</Tag>}
  footer={<Button size="sm" variant="secondary" onClick={refresh}>배송 상태 새로고침</Button>}>
  <div className="px-4 py-4">
    <Steps orientation="vertical" steps={steps} current={current} label="배송 단계" />
  </div>
</Card>`,
            swift: `TCard(divided: true, title: "배송 현황", description: "주문 번호 20261126-0412",
  trailing: { TTag("배송 중", tone: .accent, size: .sm) },
  footer: { TButton("배송 상태 새로고침", variant: .secondary, size: .sm) { refresh() } }) {
  TSteps(
    steps: delivery.enumerated().map { i, s in TStep(id: s.id, label: s.label, description: i < current ? s.doneAt : s.pending) },
    current: current,
    orientation: .vertical,
    label: "배송 단계"
  )
  .padding(16)
}`,
            kotlin: `TCard(divided = true, title = "배송 현황", description = "주문 번호 20261126-0412",
  trailing = { TTag(text = "배송 중", tone = TTagTone.Accent, size = TTagSize.Sm) },
  footer = { TButton(text = "배송 상태 새로고침", variant = TButtonVariant.Secondary, size = TButtonSize.Sm, onPress = { refresh() }) }) {
  TSteps(
    steps = delivery.mapIndexed { i, s -> TStep(id = s.id, label = s.label, description = if (i < current) s.doneAt else s.pending) },
    current = current,
    orientation = TStepsOrientation.Vertical,
    label = "배송 단계",
    modifier = Modifier.padding(16.dp),
  )
}`,
          }}
        >
          <DeliveryDemo />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/Steps.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
