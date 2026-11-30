import { Button } from '@tenseigo/ui/actions/Button';
import { radioStamps, RadioTaisoCard, type RadioStampKind, type RadioTaisoDay } from '@tenseigo/ui/stamps/RadioTaisoCard';
import contract from '@tenseigo/ui/stamps/RadioTaisoCard.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { Choice, FamilyDemo } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'RadioTaisoCard',
  category: 'stamps',
  order: 4,
  description: '여름방학 라디오 체조 출석 카드 — 아침마다 날짜 칸에 해님 도장이 하나씩 쌓이고, 하루도 빠지지 않으면 머리에 皆勤 도장이 찍힙니다.',
  status: 'beta',
};

// 7월 21일(월) – 8월 17일(일), 4주
const START = new Date(2026, 6, 20);
const DAYS = 28;
const dayAt = (i: number) => new Date(START.getFullYear(), START.getMonth(), START.getDate() + i);
const makeDays = (stamped: number): RadioTaisoDay[] =>
  Array.from({ length: DAYS }, (_, i) => {
    const d = dayAt(i);
    return { label: String(d.getDate()), date: `${d.getMonth() + 1}월 ${d.getDate()}일`, stamped: i < stamped, weekend: d.getDay() === 0 || d.getDay() === 6 };
  });

function CardDemo() {
  const [n, setN] = useState(9);
  const [latest, setLatest] = useState<number | undefined>(undefined);
  const [kind, setKind] = useState<RadioStampKind>('taiso');
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        <Choice
          label="출석 도장"
          value={kind}
          options={[
            { value: 'taiso', label: '해님' },
            { value: 'shusseki', label: '出' },
          ]}
          onChange={setKind}
        />
        <Button
          size="sm"
          disabled={n >= DAYS}
          onClick={() => {
            setLatest(n);
            setN(n + 1);
          }}
        >
          오늘 도장 찍기
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={n >= DAYS}
          onClick={() => {
            setLatest(DAYS - 1);
            setN(DAYS);
          }}
        >
          끝까지 (개근)
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setLatest(undefined);
            setN(0);
          }}
        >
          처음부터
        </Button>
      </div>
      <RadioTaisoCard className="max-w-xl" owner="はると" days={makeDays(n)} latest={latest} stamp={kind} />
    </div>
  );
}

export default function RadioTaisoCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RadioTaisoCard } from '@tenseigo/ui/stamps/RadioTaisoCard';" />

      <Section title="예제">
        <Example
          description="오늘 도장 찍기를 누르면 그 칸만 찍히고, 마지막 칸까지 채우면 머리에 皆勤 도장이 찍힙니다. 개근 도장 자리는 처음부터 비워 둬서 찍혀도 제목 줄이 움직이지 않습니다."
          code={{
            web: `const [days, setDays] = useState<RadioTaisoDay[]>(…);

<RadioTaisoCard
  owner="はると"
  days={days}          // { label: '21', date: '7월 21일', stamped, weekend? }[]
  latest={todayIndex}  // 방금 찍은 칸만 움직인다
  stamp="taiso"        // 'taiso'(해님) | 'shusseki'(出)
/>`,
            swift: `@State private var days: [TRadioTaisoDay] = …

TRadioTaisoCard(
  days: days,          // TRadioTaisoDay(label: "21", date: "7월 21일", stamped:, weekend:)
  owner: "はると",
  latest: todayIndex,  // 방금 찍은 칸만 움직인다
  stamp: .taiso        // .taiso(해님) | .shusseki(出)
)`,
            kotlin: `var days by remember { mutableStateOf(listOf<TRadioTaisoDay>(…)) }

TRadioTaisoCard(
  days = days,                         // TRadioTaisoDay(label = "21", date = "7월 21일", stamped, weekend)
  owner = "はると",
  latest = todayIndex,                 // 방금 찍은 칸만 움직인다
  stamp = TRadioTaisoCardStamp.Taiso,  // Taiso(해님) | Shusseki(出)
)`,
          }}
        >
          <CardDemo />
        </Example>
      </Section>

      <Section title="출석 도장">
        <FamilyDemo stamps={Object.values(radioStamps)} code={{
            web: `<Stamp stamp={radioStamps.taiso} />\n<Stamp stamp={radioStamps.shusseki} />`,
            swift: `TStamp(stamp: .taiso)
TStamp(stamp: .shusseki)`,
            kotlin: `TStamp(stamp = TStamps.Taiso)
TStamp(stamp = TStamps.Shusseki)`,
          }} />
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
