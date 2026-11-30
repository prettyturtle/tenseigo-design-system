import { Button } from '@tenseigo/ui/actions/Button';
import { StreakCounter, type StreakDay } from '@tenseigo/ui/learning/StreakCounter';
import contract from '@tenseigo/ui/learning/StreakCounter.contract.json';
import { Check } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'StreakCounter',
  category: 'learning',
  order: 15,
  description: '연속 학습 일수. 오늘 목표를 채우면 불꽃이 켜지고, 일수가 늘어나는 순간 불꽃이 톡 튀며 숫자가 넘어갑니다. 작은 알약(badge)과 이번 주 칸(card) 두 모양.',
  status: 'stable',
};

const TODAY = 2;

function LiveDemo() {
  const [days, setDays] = useState(9);
  const [done, setDone] = useState(false);
  const week: StreakDay[] = [true, true, done, null, null, null, null];
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <StreakCounter days={days} todayDone={done} />
        <StreakCounter variant="card" days={days} todayDone={done} week={week} today={TODAY} />
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          leadingIcon={Check}
          onClick={() => {
            // 다시 누르면 오늘 채운 것을 거둔다 — 연속 일수도 하루 되돌린다
            if (done) {
              setDone(false);
              setDays(days - 1);
              return;
            }
            setDone(true);
            setDays(days + 1);
          }}
          aria-pressed={done}
        >
          오늘 목표 채우기
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setDays(9);
            setDone(false);
          }}
        >
          초기화
        </Button>
      </div>
    </div>
  );
}

export default function StreakCounterPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { StreakCounter } from '@tenseigo/ui/learning/StreakCounter';" />

      <Section title="예제">
        <Example
          description="오늘 목표 채우기를 누르면 9 → 10 으로 넘어가고, 다시 누르면 9 로 돌아옵니다. 숫자 자리는 두 자리 폭을 지키므로 옆 글자와 카드가 밀리지 않습니다."
          code={{
            web: `<StreakCounter days={days} todayDone={done} />
<StreakCounter variant="card" days={days} todayDone={done} week={week} today={2} />`,
            swift: `TStreakCounter(days: days, todayDone: done)
TStreakCounter(days: days, todayDone: done, variant: .card, week: week, today: 2)`,
            kotlin: `TStreakCounter(days = days, todayDone = done)
TStreakCounter(days = days, todayDone = done, variant = TStreakCounterVariant.Card, week = week, today = 2)`,
          }}
        >
          <LiveDemo />
        </Example>
      </Section>

      <Section title="보건실 쉬는 날">
        <Example
          description="week 칸에 'rest' 를 넣으면 그날은 옅은 포인트 바탕에 반창고가 찍히고, 아래에 범례 한 줄이 붙습니다. 빠진 날을 표로 메운 날이라 연속이 이어지고, 「화, 보건실 쉬는 날」로 읽습니다. 'rest' 가 없으면 그림이 그대로입니다."
          code={{
            web: `<StreakCounter variant="card" days={8} todayDone week={[true, 'rest', true, true, null, null, null]} today={3} />`,
            swift: `TStreakCounter(days: 8, todayDone: true, variant: .card, week: [.done, .rest, .done, .done, .pending, .pending, .pending], today: 3)`,
            kotlin: `TStreakCounter(days = 8, todayDone = true, variant = TStreakCounterVariant.Card, week = listOf(Done, Rest, Done, Done, Pending, Pending, Pending), today = 3)`,
          }}
        >
          <StreakCounter variant="card" days={8} todayDone week={[true, 'rest', true, true, null, null, null]} today={3} />
        </Example>
      </Section>

      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="badge · 아직" note="textSubtle 불꽃">
            <StreakCounter days={5} />
          </Variant>
          <Variant label="badge · 달성" note="accentSoft · accentStrong">
            <StreakCounter days={5} todayDone />
          </Variant>
          <Variant label="card" note="이번 주 칸">
            <StreakCounter variant="card" days={12} todayDone week={[true, true, true, true, false, null, null]} today={4} />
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
