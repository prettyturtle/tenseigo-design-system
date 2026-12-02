import { Switch } from '@tenseigo/ui/inputs/Switch';
import { Steps } from '@tenseigo/ui/navigation/Steps';
import { HelpTip } from '@tenseigo/ui/overlays/HelpTip';
import contract from '@tenseigo/ui/overlays/HelpTip.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'HelpTip',
  category: 'overlays',
  order: 4,
  description: '라벨·제목 옆의 작은 "?". 누르면 그 자리에 도움말이 열립니다. 모든 칸이 아니라 처음 보는 사람이 헷갈릴 칸에만 붙입니다.',
  status: 'stable',
};

export default function HelpTipPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { HelpTip } from '@tenseigo/ui/overlays/HelpTip';" />
      <Section title="예제">
        <Example
          description="제목이나 라벨 바로 뒤에 둡니다. 내용은 이 값이 어디에 쓰이는지와 예시 한 줄, 필요하면 안내 페이지 링크입니다. 보이는 크기는 글자 높이라 줄 높이가 바뀌지 않고, 누르는 영역은 44 입니다."
          code={{
            web: `<h1>
  장면 편집기
  <HelpTip label="장면 편집기 도움말">
    장면의 대사와 문제를 고쳐요. 바꾼 내용은 자동으로 저장돼요.
  </HelpTip>
</h1>`,
            swift: `HStack(spacing: 4) {
  Text("장면 편집기").tenseigoText(ts.type.title)
  THelpTip(label: "장면 편집기 도움말") {
    Text("장면의 대사와 문제를 고쳐요. 바꾼 내용은 자동으로 저장돼요.")
  }
}`,
            kotlin: `Row(verticalAlignment = Alignment.CenterVertically) {
  Text("장면 편집기", style = Tenseigo.type.title)
  THelpTip(label = "장면 편집기 도움말") {
    Text("장면의 대사와 문제를 고쳐요. 바꾼 내용은 자동으로 저장돼요.")
  }
}`,
          }}
        >
          <h2 className="flex items-center gap-1 text-title font-bold">
            장면 편집기
            <HelpTip label="장면 편집기 도움말">장면의 대사와 문제를 고쳐요. 바꾼 내용은 자동으로 저장돼요.</HelpTip>
          </h2>
        </Example>
        <Example
          title="입력 칸 라벨 (labelHelp)"
          description="TextField·Select·NumberStepper·Combobox·Switch·RadioGroup 은 labelHelp 를 받으면 라벨 뒤에 HelpTip 을 그립니다. 라벨 안에 넣지 않아 라벨을 눌러도 칸만 반응합니다."
          code={{
            web: `<Switch label="한국어 가능" labelHelp="켜면 검수 기준표에 '한국어 뜻이 맞는가'가 나와요." />`,
            swift: `// TSwitch 는 labelHelp 를 받지 않는다 — 라벨 옆에 THelpTip 을 나란히 둔다
HStack(spacing: TenseigoSpace.s1) {
  TSwitch("한국어 가능", checked: $readsKorean)
  THelpTip(label: "한국어 가능 도움말") {
    Text("켜면 검수 기준표에 '한국어 뜻이 맞는가'가 나와요.")
  }
}`,
            kotlin: `TSwitch(label = "한국어 가능", checked = readsKorean, onCheckedChange = { readsKorean = it },
  labelHelp = "켜면 검수 기준표에 '한국어 뜻이 맞는가'가 나와요.")`,
          }}
        >
          <div className="w-80">
            <Switch label="한국어 가능" labelHelp="켜면 검수 기준표에 '한국어 뜻이 맞는가'가 나와요." block />
          </div>
        </Example>
        <Example
          title="진행 단계 (Steps help)"
          description="Steps 의 단계마다 help 를 주면 라벨 옆 '?' 로 그 단계에서 무엇을 하는지, 넘어가는 조건, 누가 하는지를 보여 줍니다. 앞으로 남은 단계도 열어 볼 수 있습니다."
          code={{
            web: `<Steps current={1} steps={[
  { id: 'draft', label: '초안', help: '처음 쓰는 단계예요. 자동 검사를 통과하면 넘어가요.' },
  { id: 'polishing', label: '편집 중', help: '사람이 다듬어요. 원어민 검수를 요청하면 넘어가요.' },
  { id: 'review', label: '원어민 검수', help: '검수자가 승인하면 넘어가요.' },
]} />`,
            swift: `TSteps(steps: [
  TStep(id: "draft", label: "초안", help: "처음 쓰는 단계예요."),
  TStep(id: "polishing", label: "편집 중", help: "사람이 다듬어요."),
  TStep(id: "review", label: "원어민 검수", help: "검수자가 승인하면 넘어가요."),
], current: 1)`,
            kotlin: `TSteps(current = 1, steps = listOf(
  TStep(id = "draft", label = "초안", help = "처음 쓰는 단계예요."),
  TStep(id = "polishing", label = "편집 중", help = "사람이 다듬어요."),
  TStep(id = "review", label = "원어민 검수", help = "검수자가 승인하면 넘어가요."),
))`,
          }}
        >
          <Steps
            className="w-full max-w-xl"
            current={1}
            steps={[
              { id: 'draft', label: '초안', help: '처음 쓰는 단계예요. 자동 검사를 통과하면 넘어가요.' },
              { id: 'polishing', label: '편집 중', help: '사람이 다듬어요. 원어민 검수를 요청하면 넘어가요.' },
              { id: 'review', label: '원어민 검수', help: '검수자가 승인하면 넘어가요.' },
            ]}
          />
        </Example>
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
