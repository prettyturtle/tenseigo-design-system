import { AiLabel } from '@tenseigo/ui/feedback/AiLabel';
import contract from '@tenseigo/ui/feedback/AiLabel.contract.json';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'AiLabel',
  category: 'feedback',
  order: 12,
  description: 'AI 가 만든 내용이라는 표시. 글 옆의 작은 「AI 생성」 배지와 도움말(inline), 또는 내용 맨 위의 머리 줄(block).',
  status: 'beta',
};

export default function AiLabelPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AiLabel } from '@tenseigo/ui/feedback/AiLabel';" />

      <InlineAlert tone="warning" title="법으로 필요한지는 법률 검토 사항입니다" className="mt-6">
        이 부품은 표시하는 방법만 정합니다. 어떤 내용에 AI 표시가 법으로 필요한지, 문구를 어떻게 써야 하는지(예: 인공지능 기본법의 생성형 AI 결과물 표시)는 법률 검토로 정하고, 정해진 문구는 label · help 로 넘깁니다.
      </InlineAlert>

      <Section title="예제">
        <Example
          title="inline — 글 옆"
          description="AI 회화 연습의 상대 말, AI 가 쓴 문법 설명처럼 글 한 덩이 옆에 둡니다. ? 를 누르면 설명이 열립니다."
          code={{
            web: `<p className="flex flex-wrap items-center gap-2">
  <span>오늘의 문법 메모</span>
  <AiLabel />
</p>`,
            swift: `HStack(spacing: TenseigoSpace.s2) {
  Text("오늘의 문법 메모")
  TAiLabel()            // 문구는 사전의 「AI 생성」
}`,
            kotlin: `Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s2)) {
  Text("오늘의 문법 메모")
  TAiLabel()            // 문구는 사전의 「AI 생성」
}`,
          }}
        >
          <p className="flex flex-wrap items-center gap-2 text-body">
            <span>오늘의 문법 메모</span>
            <AiLabel />
          </p>
        </Example>

        <Example
          title="block — 내용 위 머리 줄"
          description="카드 · 시트처럼 내용 전체가 AI 결과물일 때 맨 위에 둡니다. 설명이 글자로 보이므로 ? 는 없습니다."
          align="stretch"
          code={{
            web: `<Card>
  <AiLabel variant="block" help="AI가 대화를 보고 쓴 피드백이에요. 틀린 곳이 있을 수 있어요." />
  <p>…</p>
</Card>`,
            swift: `TCard {
  TAiLabel(variant: .block, help: "AI가 대화를 보고 쓴 피드백이에요. 틀린 곳이 있을 수 있어요.")
  Text("…")
}`,
            kotlin: `TCard {
  TAiLabel(variant = AiLabelVariant.Block, help = "AI가 대화를 보고 쓴 피드백이에요. 틀린 곳이 있을 수 있어요.")
  Text("…")
}`,
          }}
        >
          <div className="flex w-full max-w-md flex-col gap-3 rounded-lg bg-surface p-4 shadow-[inset_0_0_0_1px_var(--color-border)]">
            <AiLabel variant="block" help="AI가 대화를 보고 쓴 피드백이에요. 틀린 곳이 있을 수 있어요." />
            <p className="text-body">「いってきます」는 집을 나설 때 하는 인사예요. 오늘 대화에서는 학교 가는 장면에 잘 맞게 썼어요.</p>
          </div>
        </Example>
      </Section>

      <Section title="모양">
        <VariantGrid columns={2}>
          <Variant label="inline" note="Badge(soft) + HelpTip">
            <AiLabel />
          </Variant>
          <Variant label="label" note="넘긴 글자가 사전 문구를 이긴다">
            <AiLabel label="AI 번역" help="AI가 옮긴 문장이에요." />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '색만으로 알리지 않습니다 — 글자 「AI 생성」이 늘 보입니다.',
            '표시는 내용과 같은 묶음 안, 바로 앞이나 위에 둡니다. 그래야 읽기 프로그램도 내용과 함께 읽습니다.',
            'inline 의 ? 는 HelpTip 그대로라 누르는 영역이 44 이고, Enter · Space 로 열립니다.',
            '글자는 화면 언어 사전을 따릅니다 (「AI 생성」 · 「AI生成」).',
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
