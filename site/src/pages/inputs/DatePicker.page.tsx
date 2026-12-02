import { Button } from '@tenseigo/ui/actions/Button';
import { ErrorSummary } from '@tenseigo/ui/feedback/ErrorSummary';
import { DatePicker, formatKoreanDate, formatPeriod, parseISODate } from '@tenseigo/ui/inputs/DatePicker';
import { TimePicker } from '@tenseigo/ui/inputs/TimePicker';
import contract from '@tenseigo/ui/inputs/DatePicker.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'DatePicker',
  category: 'inputs',
  order: 11,
  description: '날짜 고르기 — 입력칸 모양 버튼을 누르면 달력이 열립니다. 값은 시간대와 무관한 YYYY-MM-DD, 달력은 늘 6주라 달을 넘겨도 높이가 같습니다.',
  status: 'stable',
};

function BirthdayDemo() {
  const [date, setDate] = useState('');
  const d = parseISODate(date);
  return (
    // 달을 넘기면 날짜 칸이 다시 놓이는 것이 원래 동작이라 스모크의 들썩임 검사에서 뺀다(Calendar 페이지와 같음)
    <div data-smoke-dynamic className="w-full max-w-sm">
      <DatePicker
        label="생일"
        value={date}
        onValueChange={setDate}
        min="2005-01-01"
        max="2020-12-31"
        help={d ? `${formatKoreanDate(d)} 로 정했어요` : '2005 ~ 2020년 사이에서 골라요'}
      />
    </div>
  );
}

/** 「저장」을 눌러야 오류 요약이 나타난다 — 나타나면 스스로 포커스를 받고, 링크를 누르면 id 로 칸에 포커스가 간다 */
function IdDemo() {
  const [day, setDay] = useState('');
  const [tried, setTried] = useState(false);
  const missing = tried && !day;
  return (
    <div className="flex w-full max-w-sm flex-col gap-1">
      <ErrorSummary errors={missing ? [{ id: 'doc-date-publish', message: '공개일을 선택해 주세요' }] : []} className="mb-3" />
      <DatePicker id="doc-date-publish" label="공개일" value={day} onValueChange={setDay} status={missing ? 'error' : 'default'} help={missing ? '공개일을 선택해 주세요' : undefined} />
      <Button className="self-start" onClick={() => setTried(true)}>
        저장
      </Button>
    </div>
  );
}

function GranularityDemo() {
  const [month, setMonth] = useState('2026-11');
  const [week, setWeek] = useState('');
  const [year, setYear] = useState('');
  return (
    <div data-smoke-dynamic className="grid w-full max-w-3xl gap-x-4 sm:grid-cols-3">
      <DatePicker label="정산 월" granularity="month" value={month} onValueChange={setMonth} max="2026-12" help="2026년 12월까지" />
      <DatePicker label="주간 보고" granularity="week" value={week} onValueChange={setWeek} help={week ? formatPeriod(week, 'week') : '날을 누르면 그 주(일~토)'} />
      <DatePicker label="졸업 연도" granularity="year" value={year} onValueChange={setYear} min="1990" max="2030" />
    </div>
  );
}

/** #17 날짜 + 시각 — 두 칸을 나란히 두고 값은 각자 (좁으면 위아래) */
function DateTimeDemo() {
  const [day, setDay] = useState('2026-12-18');
  const [time, setTime] = useState('');
  const d = parseISODate(day);
  return (
    <div data-smoke-dynamic className="w-full max-w-md">
      <div className="grid gap-x-3 sm:grid-cols-[3fr_2fr]">
        <DatePicker label="예약 날짜" value={day} onValueChange={setDay} reserveHelp={false} />
        <TimePicker label="예약 시각" value={time} onValueChange={setTime} minuteStep={10} reserveHelp={false} />
      </div>
      <p aria-live="polite" className="mt-2 text-caption text-text-muted">
        {d && time ? `${formatKoreanDate(d)} ${time} 에 예약해요` : '날짜와 시각을 모두 선택해 주세요'}
      </p>
    </div>
  );
}

export default function DatePickerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { DatePicker } from '@tenseigo/ui/inputs/DatePicker';" />
      <Section title="예제">
        <Example
          code={{
            web: `const [date, setDate] = useState('');
<DatePicker label="생일" value={date} onValueChange={setDate} min="2005-01-01" max="2020-12-31" />`,
            swift: `@State private var date = ""

TDatePicker("생일", value: $date, min: "2005-01-01", max: "2020-12-31")`,
            kotlin: `var date by remember { mutableStateOf("") }

TDatePicker(label = "생일", value = date, onValueChange = { date = it }, min = "2005-01-01", max = "2020-12-31")`,
          }}
        >
          <BirthdayDemo />
        </Example>
        <Example
          title="칸 id — 오류 요약에서 이 칸으로"
          description="id 를 주면 칸(버튼)에 그대로 붙어 오류 요약(ErrorSummary)의 링크나 바깥 label 이 이 칸으로 포커스를 옮깁니다. 주지 않으면 지금처럼 자동 id 입니다. 「저장」을 눌러 보세요."
          code={{
            web: `<ErrorSummary errors={[{ id: 'publish-day', message: '공개일을 선택해 주세요' }]} />
<DatePicker id="publish-day" label="공개일" status="error" help="공개일을 선택해 주세요" />`,
            swift: `// snippet: partial
TDatePicker("공개일", value: $day)
  .focused($focus, equals: .publishDay)`,
            kotlin: `TDatePicker(label = "공개일", value = day, onValueChange = { day = it }, modifier = Modifier.focusRequester(dayFocus))`,
          }}
        >
          <IdDemo />
        </Example>
      </Section>
      <Section
        title="월 · 주 · 연 고르기"
        description="granularity 로 고르는 단위를 바꿉니다. month 는 한 해 12달 격자(값 YYYY-MM), year 는 12해 격자(값 YYYY), week 는 달력에서 날을 누르면 그 주(일~토)를 띠로 고르고 값은 그 주 일요일(YYYY-MM-DD)입니다. 월 · 연 격자 키보드는 ←→ 한 칸, ↑↓ 한 줄, PageUp · PageDown 한 해(월) · 12해(연), Home · End 줄 처음 · 끝입니다. 날 고르기(기본)는 그대로입니다."
      >
        <Example
          code={{
            web: `<DatePicker label="정산 월" granularity="month" value={month} onValueChange={setMonth} max="2026-12" />   // '2026-11'
<DatePicker label="주간 보고" granularity="week" value={week} onValueChange={setWeek} />              // 그 주 일요일 '2026-11-22'
<DatePicker label="졸업 연도" granularity="year" value={year} onValueChange={setYear} min="1990" max="2030" /> // '2026'`,
            swift: `TDatePicker("정산 월", granularity: .month, value: $month, max: "2026-12")
TDatePicker("주간 보고", granularity: .week, value: $week)
TDatePicker("졸업 연도", granularity: .year, value: $year, min: "1990", max: "2030")`,
            kotlin: `TDatePicker(label = "정산 월", granularity = DateGranularity.Month, value = month, onValueChange = { month = it }, max = "2026-12")
TDatePicker(label = "주간 보고", granularity = DateGranularity.Week, value = week, onValueChange = { week = it })
TDatePicker(label = "졸업 연도", granularity = DateGranularity.Year, value = year, onValueChange = { year = it }, min = "1990", max = "2030")`,
          }}
        >
          <GranularityDemo />
        </Example>
      </Section>
      <Section title="만들어 쓰는 예" description="공유 부품만 조합한 화면 조각입니다.">
        <Example
          title="날짜 + 시각"
          description="DatePicker 와 TimePicker 를 나란히 둡니다(좁은 화면은 위아래). 값은 각자 'YYYY-MM-DD' 와 'HH:mm' 으로 주고받고, 합치는 일은 저장할 때 합니다 — 시간대를 정하는 곳이 한 군데여야 하기 때문입니다."
          code={{
            web: `<div className="grid gap-x-3 sm:grid-cols-[3fr_2fr]">
  <DatePicker label="예약 날짜" value={day} onValueChange={setDay} reserveHelp={false} />
  <TimePicker label="예약 시각" value={time} onValueChange={setTime} minuteStep={10} reserveHelp={false} />
</div>`,
            swift: `ViewThatFits {
  HStack(spacing: TenseigoSpace.s3) { datePicker; timePicker }
  VStack { datePicker; timePicker }
}
// datePicker = TDatePicker("예약 날짜", value: $day) · timePicker = TTimePicker("예약 시각", value: $time, minuteStep: 10)`,
            kotlin: `BoxWithConstraints {
  if (maxWidth >= TenseigoBreakpoint.sm) Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s3)) { DateField(Modifier.weight(3f)); TimeField(Modifier.weight(2f)) }
  else Column { DateField(); TimeField() }
}
// DateField = TDatePicker(label = "예약 날짜", …) · TimeField = TTimePicker(label = "예약 시각", minuteStep = 10, …)`,
          }}
        >
          <DateTimeDemo />
        </Example>
      </Section>
      <Section title="상태" description="키보드: ←→ 하루, ↑↓ 한 주, PageUp · PageDown 한 달, Home · End 주의 처음 · 끝, Enter 고르기, Esc 닫기.">
        <VariantGrid columns={3}>
          <Variant label="default">
            <DatePicker className="w-full" label="시험일" help="안 골랐을 때" />
          </Variant>
          <Variant label="selected">
            <DatePicker className="w-full" label="시험일" defaultValue="2026-12-18" help="고른 날" />
          </Variant>
          <Variant label="focused">
            <DatePicker className="w-full" label="시험일" focusVisual help="포커스 고리" />
          </Variant>
          <Variant label="error">
            <DatePicker className="w-full" label="시험일" status="error" help="날짜를 선택해 주세요" />
          </Variant>
          <Variant label="disabled">
            <DatePicker className="w-full" label="시험일" defaultValue="2026-12-18" disabled help="학교가 정했어요" />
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
