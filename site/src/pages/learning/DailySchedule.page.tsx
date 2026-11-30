import { Button } from '@tenseigo/ui/actions/Button';
import { DailySchedule, type ScheduleSlot } from '@tenseigo/ui/learning/DailySchedule';
import contract from '@tenseigo/ui/learning/DailySchedule.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'DailySchedule',
  category: 'learning',
  order: 32,
  description: '오늘의 일과. 하루를 아침 조회(복습) · 수업(새 장면) · 방과 후(단어장) 세 칸의 시간표로 보이고, 칸을 채우면 도장이 찍힙니다. 다 채우면 よくできました 도장과 「참 잘했어요」.',
  status: 'beta',
};

const ORDER = ['morning', 'class', 'after'] as const;

function Live() {
  const [done, setDone] = useState(0);
  const [opened, setOpened] = useState('');
  const slots: ScheduleSlot[] = ORDER.map((id, i) => ({ id, done: i < done, ...(id === 'class' ? { hint: `새 장면 ${done >= 2 ? 1 : 0}/1` } : {}) }));
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <DailySchedule slots={slots} latest={done > 0 ? ORDER[done - 1] : undefined} onSelect={(id) => setOpened(`누른 칸: ${id}`)} />
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" disabled={done >= 3} onClick={() => setDone(done + 1)}>
          다음 칸 채우기
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setDone(0)}>
          초기화
        </Button>
        <span aria-live="polite" className="text-caption text-text-muted">
          {opened}
        </span>
      </div>
    </div>
  );
}

export default function DailySchedulePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { DailySchedule } from '@tenseigo/ui/learning/DailySchedule';" />

      <Section title="예제">
        <Example
          description="「다음 칸 채우기」를 누를 때마다 그 칸에 済 도장이 찍히고, 세 칸을 다 채우면 머리에 よくできました 도장이 이어서 찍힙니다. 도장 자리는 늘 비워 두어 제목 줄이 움직이지 않습니다. 칸 상태는 부모가 가지고, 실제 앱에서는 홈 응답(home)의 일과 채움에서 옵니다."
          code={{
            web: `<DailySchedule
  slots={[
    { id: 'morning', done: true },
    { id: 'class', done: false, hint: '새 장면 1/2' },
    { id: 'after', done: false },
  ]}
  latest="morning"
  onSelect={goTo}
/>`,
            swift: `TDailySchedule(
  slots: [
    .init(id: "morning", done: true),
    .init(id: "class", done: false, hint: "새 장면 1/2"),
    .init(id: "after", done: false),
  ],
  latest: "morning"
) { id in goTo(id) }`,
            kotlin: `TDailySchedule(
  slots = listOf(
    ScheduleSlot(id = "morning", done = true),
    ScheduleSlot(id = "class", done = false, hint = "새 장면 1/2"),
    ScheduleSlot(id = "after", done = false),
  ),
  latest = "morning",
  onSelect = { id -> goTo(id) },
)`,
          }}
        >
          <Live />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="채우는 중" note="3칸 중 1칸">
            <DailySchedule slots={[{ id: 'morning', done: true }, { id: 'class', done: false }, { id: 'after', done: false }]} />
          </Variant>
          <Variant label="다 채움" note="よくできました · 참 잘했어요">
            <DailySchedule slots={[{ id: 'morning', done: true }, { id: 'class', done: true }, { id: 'after', done: true }]} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '카드는 「오늘의 일과」 구역이고, 칸마다 「아침 조회 (복습), 끝냄」처럼 읽습니다. 도장은 장식입니다.',
            '채운 칸 수와 「참 잘했어요」는 바뀔 때 조용히 읽어 줍니다(live region).',
            'onSelect 를 주면 칸이 버튼이 되어 Tab 으로 옮기고 Space · Enter 로 그 일로 갑니다.',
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
