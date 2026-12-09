import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { RadioGroup } from '@tenseigo/ui/inputs/Radio';
import { Angry, Frown, Laugh, Meh, Smile } from 'lucide-react';
import contract from '@tenseigo/ui/inputs/SegmentedControl.contract.json';
import { LayoutGrid, List } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'SegmentedControl',
  category: 'inputs',
  order: 6,
  description: '몇 개 중 하나 고르기. 칸이 모두 같은 너비라 고른 표시가 칸 번호만큼 snappy 스프링으로 옮겨 가고, 이웃은 움직이지 않습니다.',
  status: 'stable',
};

const SCRIPT = [
  { value: 'hira', label: '히라가나' },
  { value: 'kata', label: '가타카나' },
  { value: 'kanji', label: '한자+후리가나' },
];

function ScriptDemo() {
  const [v, setV] = useState('hira');
  return (
    <div className="flex flex-col items-center gap-3">
      <SegmentedControl label="글자 표시" options={SCRIPT} value={v} onValueChange={setV} size="lg" />
      <span className="text-caption text-text-muted" aria-live="polite">
        고른 값: {v}
      </span>
    </div>
  );
}

const NPS = Array.from({ length: 11 }, (_, i) => ({ value: String(i), label: String(i) }));

/** #87 NPS 0~10 — 넓으면 SegmentedControl 11칸, 좁으면 같은 값의 선택 카드(RadioGroup variant=card). 둘 중 하나만 보인다(CSS) */
function NpsDemo() {
  const [v, setV] = useState('');
  const q = '친구에게 Tenseigo 를 추천할 가능성은 얼마나 되나요?';
  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <div className="hidden sm:block">
        <p className="mb-2 text-label">{q}</p>
        <SegmentedControl label={q} options={NPS} value={v} onValueChange={setV} block />
        <div aria-hidden className="mt-1 flex justify-between text-caption text-text-muted">
          <span>0 전혀 아니에요</span>
          <span>10 꼭 추천해요</span>
        </div>
      </div>
      <div className="sm:hidden">
        <RadioGroup
          label={q}
          variant="card"
          value={v}
          onValueChange={setV}
          options={NPS.map((o) => ({ ...o, description: o.value === '0' ? '전혀 아니에요' : o.value === '10' ? '꼭 추천해요' : undefined }))}
        />
      </div>
    </div>
  );
}

const CSAT = [
  { value: '1', label: '매우 불만', icon: Angry },
  { value: '2', label: '불만', icon: Frown },
  { value: '3', label: '보통', icon: Meh },
  { value: '4', label: '만족', icon: Smile },
  { value: '5', label: '매우 만족', icon: Laugh },
];

/** #88 만족도 얼굴 5개 — 아이콘 + 글자 (얼굴만으로 뜻을 알리지 않는다) */
function CsatDemo() {
  const [v, setV] = useState('');
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <p className="text-label">상담은 어떠셨나요?</p>
      <SegmentedControl label="상담 만족도" size="lg" options={CSAT} value={v} onValueChange={setV} block />
    </div>
  );
}

export default function SegmentedControlPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';" />
      <Section title="예제">
        <Example
          code={{
            web: `<SegmentedControl
  label="글자 표시"
  options={[{ value: 'hira', label: '히라가나' }, { value: 'kata', label: '가타카나' }, { value: 'kanji', label: '한자+후리가나' }]}
  value={script}
  onValueChange={setScript}
  size="lg"
/>`,
            swift: `TSegmentedControl(
  "글자 표시",
  options: [TSegmentOption(value: "hira", label: "히라가나"), TSegmentOption(value: "kata", label: "가타카나"), TSegmentOption(value: "kanji", label: "한자+후리가나")],
  value: $script,
  size: .lg
)`,
            kotlin: `TSegmentedControl(
  label = "글자 표시",
  options = listOf(TSegmentOption(value = "hira", label = "히라가나"), TSegmentOption(value = "kata", label = "가타카나"), TSegmentOption(value = "kanji", label = "한자+후리가나")),
  value = script,
  onValueChange = { script = it },
  size = TSegmentedControlSize.Lg,
)`,
          }}
        >
          <ScriptDemo />
        </Example>
        <Example
          title="결제 주기 · 아이콘"
          code={{
            web: `<SegmentedControl label="결제 주기" options={[{ value: 'm', label: '월간' }, { value: 'y', label: '연간 · 36% 할인' }]} />`,
            swift: `TSegmentedControl("결제 주기", options: [TSegmentOption(value: "m", label: "월간"), TSegmentOption(value: "y", label: "연간 · 36% 할인")])`,
            kotlin: `TSegmentedControl(label = "결제 주기", options = listOf(TSegmentOption(value = "m", label = "월간"), TSegmentOption(value = "y", label = "연간 · 36% 할인")))`,
          }}
        >
          <SegmentedControl label="결제 주기" options={[{ value: 'm', label: '월간' }, { value: 'y', label: '연간 · 36% 할인' }]} />
          <SegmentedControl label="보기 방식" options={[{ value: 'grid', label: '칸', icon: LayoutGrid }, { value: 'list', label: '목록', icon: List }]} />
        </Example>
        <Example
          title="좁은 칸 — 줄 바꿈"
          description="칸이 좁으면(320 폭 휴대폰, 옆 패널) 옆 여백이 먼저 줄고, 그래도 모자라면 글이 가운데 정렬로 줄을 바꾸며 칸이 높아집니다. 글을 자르지 않고, 들어가는 폭에서는 모양이 그대로입니다."
        >
          <div className="w-56 max-w-full">
            <SegmentedControl label="좁은 칸" options={SCRIPT} size="lg" block />
          </div>
        </Example>
      </Section>
      <Section title="크기와 상태">
        <VariantGrid columns={2}>
          <Variant label="md · 30" note="segmented.height.md">
            <SegmentedControl label="md" options={SCRIPT} />
          </Variant>
          <Variant label="lg · 36" note="segmented.height.lg">
            <SegmentedControl label="lg" options={SCRIPT} size="lg" />
          </Variant>
          <Variant label="block" note="부모 너비를 채움">
            <SegmentedControl label="block" options={SCRIPT} block defaultValue="kata" />
          </Variant>
          <Variant label="disabled">
            <SegmentedControl label="disabled" options={SCRIPT} disabled />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다.">
        <Example
          align="stretch"
          title="NPS 0~10"
          description="넓은 화면은 SegmentedControl 11칸, 좁은 화면(휴대폰)은 같은 값의 선택 카드 세로 목록입니다. 두 묶음 중 하나만 CSS 로 보이므로 첫 화면이 서버와 같고, 숨은 쪽은 읽지 않습니다. 끝 칸의 뜻(전혀 아니에요 · 꼭 추천해요)은 글자로 둡니다."
          code={{
            web: `<div className="hidden sm:block">
  <SegmentedControl label={question} options={zeroToTen} value={score} onValueChange={setScore} block />
</div>
<div className="sm:hidden">
  <RadioGroup label={question} variant="card" options={zeroToTen} value={score} onValueChange={setScore} />
</div>`,
            swift: `let scores = (0...10).map(String.init)
ViewThatFits(in: .horizontal) {
  TSegmentedControl(question, options: scores.map { TSegmentOption(value: $0, label: $0) }, value: $score, block: true)
  TRadioGroup(question, variant: .card, options: scores.map { TRadioOption(value: $0, label: $0) }, value: $score)
}`,
            kotlin: `BoxWithConstraints {
  if (maxWidth >= TenseigoBreakpoint.sm) TSegmentedControl(label = question, options = zeroToTen, value = score, onValueChange = { score = it }, block = true)
  else TRadioGroup(label = question, variant = RadioVariant.Card, options = zeroToTen, value = score, onValueChange = { score = it })
}`,
          }}
        >
          <NpsDemo />
        </Example>
        <Example
          align="stretch"
          title="만족도 얼굴 5개"
          description="얼굴 아이콘과 함께 「매우 불만 ~ 매우 만족」 글자를 둡니다. 칸이 좁으면 글자가 두 줄로 바뀌고 잘리지 않습니다."
          code={{
            web: `<SegmentedControl
  label="상담 만족도"
  size="lg"
  block
  options={[{ value: '1', label: '매우 불만', icon: Angry }, …, { value: '5', label: '매우 만족', icon: Laugh }]}
  value={csat}
  onValueChange={setCsat}
/>`,
            swift: `TSegmentedControl("상담 만족도", options: [TSegmentOption(value: "1", label: "매우 불만", icon: .angry), …], value: $csat, size: .lg, block: true)`,
            kotlin: `TSegmentedControl(label = "상담 만족도", options = listOf(TSegmentOption(value = "1", label = "매우 불만", icon = TIcons.Angry), …), value = csat, onValueChange = { csat = it }, size = SegmentedSize.Lg, block = true)`,
          }}
        >
          <CsatDemo />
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
