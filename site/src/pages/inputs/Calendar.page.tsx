import { addMonths, Calendar, CalendarMonth, calendarMove, toISODate } from '@tenseigo/ui/inputs/Calendar';
import { formatKoreanDate, parseISODate } from '@tenseigo/ui/inputs/DatePicker';
import contract from '@tenseigo/ui/inputs/Calendar.contract.json';
import { nextRange, type DateRange } from '@tenseigo/ui/lib/dates';
import { useEffect, useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit';

export const meta: PageMeta = {
  title: 'Calendar',
  category: 'inputs',
  order: 20,
  description: '화면에 펼쳐 둔 한 달 달력 — 일정 화면에서 날 하나를 고릅니다. DatePicker 의 달력과 같은 칸 · 같은 키보드에 점 찍힌 날(일정)과 고를 수 없는 날을 더합니다.',
  status: 'beta',
};

const STUDIED = ['2026-11-02', '2026-11-03', '2026-11-05', '2026-11-09', '2026-11-10', '2026-11-12', '2026-11-16', '2026-11-18'];

function ScheduleDemo() {
  const [date, setDate] = useState('2026-11-18');
  const [month, setMonth] = useState('2026-11');
  const d = parseISODate(date);
  return (
    // 달을 넘기면 날짜 칸이 다시 놓이는 것이 일이다 — 스모크의 "누를 때 이웃 들썩임" 에서 뺀다
    <div data-smoke-dynamic className="flex w-full max-w-sm flex-col gap-3">
      <Calendar label="학습 일정" value={date} onValueChange={setDate} marked={STUDIED} today="2026-11-18" onMonthChange={setMonth} />
      <p className="text-label text-text-muted">
        {d ? `${formatKoreanDate(d)} — ${STUDIED.includes(date) ? '공부한 날이에요' : '아직 기록이 없어요'}` : ''} · 보는 달 {month}
      </p>
    </div>
  );
}

/** 백오피스 DateRangePicker 의 달력 — CalendarMonth 를 기간 · 촘촘한 칸으로 */
function RangeDemo() {
  const [range, setRange] = useState<DateRange>({ start: '2026-11-10', end: '2026-11-14' });
  const [hover, setHover] = useState<string | null>(null);
  const [focus, setFocus] = useState('2026-11-10');
  const grid = useRef<HTMLDivElement>(null);
  const keyed = useRef(false);
  const focusDate = parseISODate(focus)!;
  useEffect(() => {
    if (keyed.current) grid.current?.querySelector<HTMLElement>(`[data-date="${focus}"]`)?.focus({ preventScroll: true });
  }, [focus]);
  return (
    <div ref={grid} data-smoke-dynamic className="w-63">
      <CalendarMonth
        density="compact"
        focusDate={focusDate}
        tabDate={focusDate}
        today={parseISODate('2026-11-18') ?? null}
        isDisabled={() => false}
        range={{ ...range, hover }}
        onHover={(d) => setHover(d && toISODate(d))}
        onPick={(d) => {
          setFocus(toISODate(d));
          setRange(nextRange(range, toISODate(d)));
        }}
        onMonth={(n) => {
          keyed.current = false;
          setFocus(toISODate(addMonths(focusDate, n)));
        }}
        onGridKeyDown={(e) => {
          const next = calendarMove(e.key, focusDate);
          if (!next) return;
          e.preventDefault();
          keyed.current = true;
          setFocus(toISODate(next));
        }}
      />
    </div>
  );
}

export default function CalendarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Calendar } from '@tenseigo/ui/inputs/Calendar';" />
      <Section title="예제">
        <Example
          title="일정 · 점 찍힌 날"
          description="공부한 날에 점을 찍었습니다. 달을 넘기면 onMonthChange 로 그 달의 일정을 불러옵니다."
          code={{
            web: `const [date, setDate] = useState('2026-11-18');
<Calendar label="학습 일정" value={date} onValueChange={setDate} marked={studied} today={today} onMonthChange={loadMonth} />`,
            swift: `@State private var date = "2026-11-18"

TCalendar("학습 일정", value: $date, marked: studied, today: today, onMonthChange: loadMonth)`,
            kotlin: `var date by remember { mutableStateOf("2026-11-18") }

TCalendar(label = "학습 일정", value = date, onValueChange = { date = it }, marked = studied, today = today, onMonthChange = ::loadMonth)`,
          }}
        >
          <ScheduleDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="min · max" note="11월 3일 ~ 11월 27일만">
            <Calendar label="수업 날짜" defaultValue="2026-11-10" min="2026-11-03" max="2026-11-27" today="2026-11-05" />
          </Variant>
          <Variant label="disabledDates" note="주말은 고를 수 없음">
            <Calendar
              label="상담 날짜"
              defaultValue="2026-11-11"
              today="2026-11-05"
              disabledDates={['2026-11-01', '2026-11-07', '2026-11-08', '2026-11-14', '2026-11-15', '2026-11-21', '2026-11-22', '2026-11-28', '2026-11-29']}
            />
          </Variant>
        </VariantGrid>
        <Example
          title="기간 · 촘촘한 칸 (웹)"
          description="CalendarMonth 에 range 를 주면 시작 · 끝 칸을 고른 날처럼 칠하고 사이를 옅은 띠로 잇습니다. 끝을 고르기 전에는 포인터가 놓인 날까지 미리 보여 줍니다. density=&quot;compact&quot; 는 칸이 32 라 백오피스 기간 고르기(DateRangePicker)가 씁니다. 칸을 눌러 시작과 끝을 다시 골라 보세요."
          code={{
            web: `<CalendarMonth
  density="compact"
  range={{ start: '2026-11-10', end: '2026-11-14', hover }}
  onHover={(d) => setHover(d && toISODate(d))}
  onPick={(d) => setRange(nextRange(range, toISODate(d)))}
  …
/>`,
            swift: `// 앱 화면에는 기간 달력이 없습니다 — range · compact 는 웹 백오피스(DateRangePicker)용
// 필요해지면 같은 칠: 시작 · 끝은 accentStrong 동그라미, 사이는 accentSoft 띠`,
            kotlin: `// 앱 화면에는 기간 달력이 없습니다 — range · compact 는 웹 백오피스(DateRangePicker)용
// 필요해지면 같은 칠: 시작 · 끝은 accentStrong 동그라미, 사이는 accentSoft 띠`,
          }}
        >
          <RangeDemo />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>
      <Section title="접근성 · 키보드">
        <A11yNotes
          items={[
            'Tab 은 고른 날 하나로 들어옵니다. ←→ 하루, ↑↓ 한 주, PageUp · PageDown 한 달, Home · End 주의 처음 · 끝, Enter · Space 고르기. 고를 수 없는 날은 건너뜁니다.',
            '날짜 칸마다 "2026년 11월 10일 (화), 일정 있음" 처럼 읽습니다. 오늘은 aria-current=date, 고른 날은 aria-pressed 입니다.',
            '그리는 중에는 지금 시각을 읽지 않습니다 — 서버에서 그리는 화면은 today 를 넘기고, 고른 날도 today 도 없으면 빈 칸을 그린 뒤 화면이 뜨면 이달로 채웁니다.',
            '놓인 칸이 308 보다 좁으면(320 폭 화면) 날짜 칸 폭만 줄고 높이 44 는 지킵니다.',
          ]}
        />
      </Section>
      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
