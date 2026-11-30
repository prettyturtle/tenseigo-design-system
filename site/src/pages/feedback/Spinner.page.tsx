import { Button } from '@tenseigo/ui/actions/Button';
import { Spinner } from '@tenseigo/ui/feedback/Spinner';
import contract from '@tenseigo/ui/feedback/Spinner.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Spinner',
  category: 'feedback',
  order: 5,
  description: '기다림 표시. 짧은 호가 0.7초에 한 바퀴씩 돕니다. 얼마나 남았는지 알면 Progress, 내용 모양을 알면 Skeleton 을 씁니다.',
  status: 'stable',
};

export default function SpinnerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Spinner } from '@tenseigo/ui/feedback/Spinner';" />

      <Section title="예제">
        <Example
          description="읽어 주는 이름은 기본 '불러오는 중'. 옆에 같은 뜻의 글자가 있으면 decorative 로 숨깁니다. 동작 줄이기에서는 돌지 않고 투명도만 숨 쉽니다."
          code={{
            web: `<Spinner />
<span className="flex items-center gap-2"><Spinner size="sm" tone="muted" decorative /> 음성을 만드는 중…</span>`,
            swift: `TSpinner()
HStack(spacing: TenseigoSpace.s2) {
  TSpinner(size: .sm, tone: .muted, decorative: true)
  Text("음성을 만드는 중…")
}`,
            kotlin: `TSpinner()
Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s2), verticalAlignment = Alignment.CenterVertically) {
  TSpinner(size = TSpinnerSize.Sm, tone = TSpinnerTone.Muted, decorative = true)
  Text(text = "음성을 만드는 중…")
}`,
          }}
        >
          <Spinner />
          <span className="flex items-center gap-2 text-caption text-text-muted">
            <Spinner size="sm" tone="muted" decorative /> 음성을 만드는 중…
          </span>
        </Example>
      </Section>

      <Section title="크기와 색">
        <VariantGrid columns={4}>
          <Variant label="sm · md · lg" note="16 · 24 · 40">
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
          </Variant>
          <Variant label="accent" note="기본">
            <Spinner />
          </Variant>
          <Variant label="muted">
            <Spinner tone="muted" />
          </Variant>
          <Variant label="current" note="버튼 안은 Button loading 이 맡는다">
            <Button loading>저장</Button>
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
