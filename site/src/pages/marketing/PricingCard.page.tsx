import { Button } from '@tenseigo/ui/actions/Button';
import { Table, TableBody, TableCell, TableHead, TableHeaderCell, TableRow } from '@tenseigo/ui/data-display/Table';
import { Icon } from '@tenseigo/ui/icons/Icon';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { formatWon, maxYearlySavings, PLANS, PricingCard, type Billing } from '@tenseigo/ui/marketing/PricingCard';
import { Check, Minus } from 'lucide-react';
import contract from '@tenseigo/ui/marketing/PricingCard.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'PricingCard',
  category: 'marketing',
  order: 3,
  description: '요금제 카드 — 월간·연간을 바꾸면 가격과 아래 한 줄만 같은 자리에서 겹쳐 바뀌어 카드도 이웃도 움직이지 않습니다. 예제 값은 Tenseigo 요금표입니다.',
  status: 'beta',
};

const CTA: Record<string, string> = { free: '무료로 시작', plus: 'Plus 시작하기', plusAi: 'Plus AI 시작하기' };

function PricingDemo() {
  const [billing, setBilling] = useState<Billing>('monthly');
  return (
    <div className="flex w-full flex-col items-center gap-8">
      <SegmentedControl
        label="결제 주기"
        value={billing}
        onValueChange={(v) => setBilling(v as Billing)}
        options={[
          { value: 'monthly', label: '월간' },
          { value: 'yearly', label: `연간 · 최대 ${maxYearlySavings(PLANS)}% 할인` },
        ]}
      />
      <div className="grid w-full gap-5 lg:grid-cols-3">
        {PLANS.map((p) => (
          <PricingCard
            key={p.id}
            plan={p}
            billing={billing}
            action={
              <Button size="lg" block variant={p.recommended ? 'primary' : 'secondary'}>
                {CTA[p.id]}
              </Button>
            }
          />
        ))}
      </div>
    </div>
  );
}

// 비교 줄 — Tenseigo 요금표와 출시 요금제 화면 결정(2026-11-16)을 따른다. true · false 는 포함 · 없음, 글자는 그대로
const COMPARE: { label: string; values: Record<string, boolean | string> }[] = [
  { label: '배울 수 있는 학기', values: { free: '중학교 1학년 1학기까지', plus: '모든 학기', plusAi: '모든 학기' } },
  { label: '하루 장면 수', values: { free: '제한 있음', plus: '제한 없음', plusAi: '제한 없음' } },
  { label: '말하기 채점', values: { free: true, plus: true, plusAi: true } },
  { label: '캐릭터와 자유 대화 (AI)', values: { free: false, plus: false, plusAi: true } },
  { label: '음절별 발음 평가', values: { free: false, plus: false, plusAi: true } },
];

function Mark({ on }: { on: boolean }) {
  return (
    <span className={on ? 'text-accent-strong' : 'text-text-subtle'}>
      <Icon icon={on ? Check : Minus} size="sm" />
      <span className="sr-only">{on ? '포함' : '없음'}</span>
    </span>
  );
}

function CompareTable() {
  return (
    <Table caption="요금제 비교" stickyHeader className="max-h-80">
      <TableHead>
        <TableRow>
          <TableHeaderCell>기능</TableHeaderCell>
          {PLANS.map((p) => (
            <TableHeaderCell key={p.id}>{p.name}</TableHeaderCell>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        <TableRow>
          <TableHeaderCell scope="row">월 요금</TableHeaderCell>
          {PLANS.map((p) => (
            <TableCell key={p.id}>{p.monthly === 0 ? '무료' : `${formatWon(p.monthly)}원`}</TableCell>
          ))}
        </TableRow>
        {COMPARE.map((row) => (
          <TableRow key={row.label}>
            <TableHeaderCell scope="row">{row.label}</TableHeaderCell>
            {PLANS.map((p) => {
              const v = row.values[p.id]!;
              return <TableCell key={p.id}>{typeof v === 'boolean' ? <Mark on={v} /> : v}</TableCell>;
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function PricingCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { PricingCard, PLANS, type Billing } from '@tenseigo/ui/marketing/PricingCard';" />

      <Section title="예제">
        <Example
          align="stretch"
          description="연간을 고르면 월 환산값(연 ÷ 12, 반올림)과 한 번에 내는 값이 나옵니다. 두 값은 처음부터 같은 칸에 겹쳐 있어 폭이 큰 쪽에 맞춰져 있고, 보이는 쪽만 바뀝니다 — 들썩임 0."
          code={{
            web: `const [billing, setBilling] = useState<Billing>('monthly');

<SegmentedControl label="결제 주기" value={billing} onValueChange={setBilling}
  options={[{ value: 'monthly', label: '월간' }, { value: 'yearly', label: '연간 · 최대 36% 할인' }]} />

{PLANS.map((p) => (
  <PricingCard key={p.id} plan={p} billing={billing} action={<Button size="lg" block>시작하기</Button>} />
))}`,
            swift: `// snippet: partial
@State private var billing: TPricingCardBilling = .monthly

TSegmentedControl("결제 주기", options: [
  TSegmentOption(value: TPricingCardBilling.monthly, label: "월간"),
  TSegmentOption(value: TPricingCardBilling.yearly, label: "연간 · 최대 36% 할인"),
], value: $billing)

ForEach(PLANS) { plan in
  TPricingCard(plan: plan, billing: billing, action: { TButton("시작하기", size: .lg, block: true) { start(plan) } })
}`,
            kotlin: `var billing by remember { mutableStateOf(TPricingCardBilling.Monthly) }

TSegmentedControl(label = "결제 주기", options = listOf(
  TSegmentOption(value = TPricingCardBilling.Monthly, label = "월간"),
  TSegmentOption(value = TPricingCardBilling.Yearly, label = "연간 · 최대 36% 할인"),
), value = billing, onValueChange = { billing = it })

PLANS.forEach { plan ->
  TPricingCard(plan = plan, billing = billing, action = { TButton(text = "시작하기", size = TButtonSize.Lg, block = true, onPress = { start(plan) }) })
}`,
          }}
        >
          <PricingDemo />
        </Example>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="요금제 비교표"
          align="stretch"
          description="카드 아래에 기능별 차이를 Table 로 보여 줍니다. 요금제 이름 줄은 stickyHeader 로 표를 내려도 위에 붙어 있습니다. 포함 · 없음은 아이콘과 함께 화면 읽기용 글(「포함」 · 「없음」)을 넣어 색이나 모양만으로 알리지 않습니다. 좁은 화면에서는 표 상자 안에서 가로로 밀립니다."
          code={{
            web: `<Table caption="요금제 비교" stickyHeader className="max-h-80">
  <TableHead>
    <TableRow>
      <TableHeaderCell>기능</TableHeaderCell>
      {PLANS.map((p) => <TableHeaderCell key={p.id}>{p.name}</TableHeaderCell>)}
    </TableRow>
  </TableHead>
  <TableBody>
    {rows.map((row) => (
      <TableRow key={row.label}>
        <TableHeaderCell scope="row">{row.label}</TableHeaderCell>
        {PLANS.map((p) => <TableCell key={p.id}>{mark(row.values[p.id])}</TableCell>)}
      </TableRow>
    ))}
  </TableBody>
</Table>`,
            swift: `// 앱 요금제 화면 — Grid 로 같은 줄 · 같은 순서. 포함은 checkmark + accessibilityLabel("포함")
Grid {
  GridRow { Text("기능"); ForEach(plans) { Text($0.name).tenseigoText(ts.type.label) } }
  ForEach(rows) { row in
    GridRow { Text(row.label); ForEach(plans) { plan in CompareMark(row.value(plan)) } }
  }
}`,
            kotlin: `// 앱 요금제 화면 — LazyColumn 머리 줄은 stickyHeader 로. 포함은 Check 아이콘 + contentDescription = "포함"
LazyColumn {
  stickyHeader { CompareHeader(plans) }
  items(rows) { row -> CompareRow(label = row.label, values = plans.map { row.value(it) }) }
}`,
          }}
        >
          <CompareTable />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="recommended · monthly" note="2pt 포인트 테두리 + elevation.2 + 배지">
            <PricingCard className="w-full" plan={PLANS[1]!} billing="monthly" />
          </Variant>
          <Variant label="yearly" note="월 환산 + 연 결제액">
            <PricingCard className="w-full" plan={PLANS[2]!} billing="yearly" />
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
