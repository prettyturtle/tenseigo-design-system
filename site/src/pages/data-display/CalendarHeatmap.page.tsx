import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { CalendarHeatmap, heatLevelLabels, type HeatmapDay } from '@tenseigo/ui/data-display/CalendarHeatmap';
import contract from '@tenseigo/ui/data-display/CalendarHeatmap.contract.json';
import { useUiText } from '@tenseigo/ui/theme/UiTextProvider';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { modeVars, SEASON_INFO } from '../foundations/modeVars.ts';

export const meta: PageMeta = {
  title: 'CalendarHeatmap',
  category: 'data-display',
  order: 9,
  description: '학습 기록 달력. 그날 공부한 양만큼 계절 포인트 색이 진해집니다. 한 달 달력은 날짜를 눌러 고르고, 최근 몇 주 요약은 작은 칸으로 봅니다.',
  status: 'stable',
};

const TODAY = '2026-11-05';
const DAY = 86_400_000;

/** 날짜로 정해지는 가짜 학습량 (새로 고쳐도 같은 그림) */
function makeData(end: string, days: number): HeatmapDay[] {
  const t0 = Date.parse(`${end}T00:00:00Z`);
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(t0 - i * DAY).toISOString().slice(0, 10);
    const h = Math.abs(Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1;
    return { date, value: h < 0.28 ? 0 : Math.round(h * 48) };
  });
}
const DATA = makeData(TODAY, 160);
// 기록이 없는 날 가운데 둘을 보건실 쉬는 날로
const REST = DATA.filter((d) => d.value === 0)
  .slice(0, 2)
  .map((d) => d.date);

const shiftMonth = (m: string, d: number) => {
  const [y, mo] = m.split('-').map(Number) as [number, number];
  const n = new Date(Date.UTC(y, mo - 1 + d, 1));
  return `${n.getUTCFullYear()}-${String(n.getUTCMonth() + 1).padStart(2, '0')}`;
};

function MonthDemo() {
  const [month, setMonth] = useState(TODAY.slice(0, 7));
  const [selected, setSelected] = useState(TODAY);
  const v = DATA.find((d) => d.date === selected)?.value ?? 0;
  const lvl = v <= 0 ? 0 : v < 15 ? 1 : v < 30 ? 2 : 3;
  // 단계 이름은 화면 언어 사전에서 — 일본어 화면이면 일본어
  const levels = heatLevelLabels(useUiText());
  return (
    <div className="w-full max-w-sm">
      <div className="mb-3 flex items-center justify-between">
        <IconButton label="이전 달" icon={ChevronLeft} onClick={() => setMonth((m) => shiftMonth(m, -1))} disabled={month <= '2026-07'} />
        <span className="flex-1 text-center text-[17px] font-bold tabular-nums">
          {month.slice(0, 4)}년 {Number(month.slice(5))}월
        </span>
        <IconButton label="다음 달" icon={ChevronRight} onClick={() => setMonth((m) => shiftMonth(m, 1))} disabled={month >= TODAY.slice(0, 7)} />
      </div>
      <CalendarHeatmap data={DATA} month={month} today={TODAY} selected={selected} onSelect={setSelected} fixedWeeks />
      <p className="mt-3 min-h-6 text-[15px]" aria-live="polite">
        {`${Number(selected.slice(5, 7))}월 ${Number(selected.slice(8))}일 · ${v > 0 ? `${v}분 학습 (${levels[lvl]})` : levels[0]}`}
      </p>
    </div>
  );
}

export default function CalendarHeatmapPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CalendarHeatmap } from '@tenseigo/ui/data-display/CalendarHeatmap';" />

      <Section title="예제">
        <Example
          title="한 달 달력 — 날짜 고르기"
          description="학습량은 없음 · 조금(15분 미만) · 보통(30분 미만) · 많이 네 단계입니다. 날짜마다 읽는 이름에 학습량이 들어 있어 색만으로 정보를 주지 않습니다. 오늘은 숫자 아래 점."
          code={{
            web: `const [selected, setSelected] = useState(today);
<CalendarHeatmap
  data={records}            // [{ date: '2026-11-05', value: 25 }, …]
  month="2026-11"
  today="2026-11-05"
  selected={selected}
  onSelect={setSelected}
  fixedWeeks
  thresholds={[15, 30]}
  unit="분"
/>`,
            swift: `@State private var selected = today

TCalendarHeatmap(
  data: records,            // [(date: "2026-11-05", value: 25), …]
  month: "2026-11",
  today: "2026-11-05",
  selected: $selected,      // 바인딩을 주면 날짜를 누를 수 있음
  thresholds: [15, 30],
  unit: "분",
  fixedWeeks: true
)`,
            kotlin: `var selected by remember { mutableStateOf(today) }

TCalendarHeatmap(
  data = records,           // [(date = "2026-11-05", value = 25), …]
  month = "2026-11",
  today = "2026-11-05",
  selected = selected,
  onSelect = { selected = it },
  thresholds = listOf(15, 30),
  unit = "분",
  fixedWeeks = true,
)`,
          }}
        >
          <MonthDemo />
        </Example>
        <Example
          title="최근 몇 주 — 요약"
          description="작은 칸 요약은 누르지 않는 그림 하나로 읽힙니다 — “최근 20주 중 N일 학습, 합계 M분”."
          code={{
            web: `<CalendarHeatmap layout="weeks" weeks={20} data={records} today="2026-11-05" />`,
            swift: `TCalendarHeatmap(data: records, layout: .weeks, weeks: 20, today: "2026-11-05")`,
            kotlin: `TCalendarHeatmap(data = records, layout = TCalendarHeatmapLayout.Weeks, weeks = 20, today = "2026-11-05")`,
          }}
        >
          <CalendarHeatmap layout="weeks" weeks={20} data={DATA} today={TODAY} />
        </Example>
        <Example
          title="보건실 쉬는 날"
          description="restDays 에 넣은 날은 한 달 달력에서 칸 오른쪽 위에 반창고, 몇 주 요약에서 칸 가운데 점이 찍히고 범례에 한 칸이 더해집니다. 날짜 읽기 끝에 「보건실 쉬는 날」이 붙습니다. 안 주면 그림이 그대로입니다. 실제 앱에서는 출석(attendance)의 보건실 날짜에서 옵니다."
          code={{
            web: `<CalendarHeatmap data={records} month="2026-11" today="2026-11-05" restDays={['2026-11-02']} />
<CalendarHeatmap layout="weeks" weeks={8} data={records} today="2026-11-05" restDays={['2026-11-02', '2026-10-19']} />`,
            swift: `TCalendarHeatmap(data: records, month: "2026-11", today: "2026-11-05", restDays: ["2026-11-02"])
TCalendarHeatmap(data: records, layout: .weeks, weeks: 8, today: "2026-11-05", restDays: ["2026-11-02", "2026-10-19"])`,
            kotlin: `TCalendarHeatmap(data = records, month = "2026-11", today = "2026-11-05", restDays = listOf("2026-11-02"))
TCalendarHeatmap(data = records, layout = TCalendarHeatmapLayout.Weeks, weeks = 8, today = "2026-11-05", restDays = listOf("2026-11-02", "2026-10-19"))`,
          }}
        >
          <div className="flex w-full flex-wrap items-start justify-center gap-8">
            <CalendarHeatmap data={DATA} month="2026-11" today={TODAY} restDays={REST} className="w-full max-w-sm" />
            <CalendarHeatmap layout="weeks" weeks={8} data={DATA} today={TODAY} restDays={REST} />
          </div>
        </Example>
      </Section>

      <Section title="변형과 상태" description="색은 계절 포인트를 따릅니다. 아래는 계절마다 같은 기록 (라이트 · 다크). 1·2단계 위 숫자는 color.text, 3단계는 accentStrong 위 onAccent 라 모든 모드에서 글자 대비 4.5 이상입니다.">
        <VariantGrid columns={4}>
          {SEASON_INFO.map((s) => (
            <Variant key={s.id} label={`${s.ko} ${s.ja}`} note="light · dark">
              <div className="flex flex-col gap-2">
                {(['light', 'dark'] as const).map((th) => (
                  <div key={th} style={modeVars(th, s.id)} className="rounded-md bg-surface p-3 text-text">
                    <CalendarHeatmap layout="weeks" weeks={8} data={DATA} today={TODAY} legend={false} label={`${s.ko} ${th}`} />
                  </div>
                ))}
              </div>
            </Variant>
          ))}
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/CalendarHeatmap.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
