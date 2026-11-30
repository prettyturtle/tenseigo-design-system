import { TimelineSlot } from '@tenseigo/ui/learning/TimelineSlot';
import contract from '@tenseigo/ui/learning/TimelineSlot.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'TimelineSlot',
  category: 'learning',
  order: 11,
  description: '학기 시간표의 장면 칸. 끝냄 · 열림(오늘) · 잠김 세 상태. 열린 칸은 마디가 숨 쉬듯 퍼지고, 잠긴 칸은 언제 열리는지를 함께 읽어 줍니다.',
  status: 'stable',
};

function Term() {
  const [entered, setEntered] = useState('');
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div>
        <TimelineSlot state="done" position="first" month="4月" day={7} weekday="火" title="入学式" subtitle="입학식 · 완료" onPress={() => setEntered('入学式 — 다시 보기')} />
        <TimelineSlot state="open" month="4月" day={14} weekday="火" title="先輩にあいさつ" subtitle="선배에게 인사하기 · 오늘" onPress={() => setEntered('先輩にあいさつ — 장면 시작')} />
        <TimelineSlot state="locked" position="last" month="4月" day={20} weekday="月" title="お花見" subtitle="꽃구경 · 4월 20일에 열려요" />
      </div>
      <p aria-live="polite" className="min-h-5 text-caption text-text-muted">
        {entered}
      </p>
    </div>
  );
}

export default function TimelineSlotPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TimelineSlot } from '@tenseigo/ui/learning/TimelineSlot';" />

      <Section title="예제">
        <Example
          description="끝낸 칸과 오늘 칸을 누르면 장면으로 들어갑니다. 잠긴 칸은 포커스는 되지만 누를 수 없고, 열리는 날을 읽어 줍니다."
          code={{
            web: `<TimelineSlot state="done" position="first" month="4月" day={7} weekday="火" title="入学式" subtitle="입학식 · 완료" onPress={open} />
<TimelineSlot state="open" month="4月" day={14} weekday="火" title="先輩にあいさつ" subtitle="선배에게 인사하기 · 오늘" onPress={open} />
<TimelineSlot state="locked" position="last" month="4月" day={20} weekday="月" title="お花見" subtitle="꽃구경 · 4월 20일에 열려요" />`,
            swift: `TTimelineSlot(state: .done, month: "4月", day: 7, weekday: "火", title: "入学式", subtitle: "입학식 · 완료", position: .first) { open() }
TTimelineSlot(state: .open, month: "4月", day: 14, weekday: "火", title: "先輩にあいさつ", subtitle: "선배에게 인사하기 · 오늘") { open() }
TTimelineSlot(state: .locked, month: "4月", day: 20, weekday: "月", title: "お花見", subtitle: "꽃구경 · 4월 20일에 열려요", position: .last)`,
            kotlin: `TTimelineSlot(state = TTimelineSlotState.Done, month = "4月", day = 7, weekday = "火", title = "入学式", subtitle = "입학식 · 완료", position = TTimelineSlotPosition.First, onPress = { open() })
TTimelineSlot(state = TTimelineSlotState.Open, month = "4月", day = 14, weekday = "火", title = "先輩にあいさつ", subtitle = "선배에게 인사하기 · 오늘", onPress = { open() })
TTimelineSlot(state = TTimelineSlotState.Locked, month = "4月", day = 20, weekday = "月", title = "お花見", subtitle = "꽃구경 · 4월 20일에 열려요", position = TTimelineSlotPosition.Last)`,
          }}
        >
          <Term />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label='state="done"' note="accentStrong 마디 + ✓">
            <TimelineSlot state="done" position="only" month="4月" day={10} weekday="金" title="部活見学" subtitle="부활동 견학" />
          </Variant>
          <Variant label='state="open"' note="퍼지는 고리 · accentSoft 카드">
            <TimelineSlot state="open" position="only" month="4月" day={14} weekday="火" title="先輩にあいさつ" subtitle="오늘" />
          </Variant>
          <Variant label='state="locked"' note="자물쇠 · textSubtle">
            <TimelineSlot state="locked" position="only" month="4月" day={20} weekday="月" title="お花見" subtitle="4월 20일에 열려요" />
          </Variant>
          <Variant label="weekday 없음" note="날짜 두 줄 — 장면은 요일을 두지 않는다">
            <TimelineSlot state="open" position="only" month="4月" day={2} title="태어난 날" subtitle="병원 분만실 · 낮" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="장면 진입은 카드가 그대로 커지는 공유 요소 전환입니다 (layoutId ↔ matchedGeometryEffect ↔ sharedBounds).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
