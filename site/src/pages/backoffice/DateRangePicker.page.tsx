import { DateRangePicker, formatRange, type DateRange } from '@tenseigo/ui/backoffice/DateRangePicker';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'DateRangePicker',
  category: 'backoffice',
  order: 6,
  description: '기간 선택 — 빠른 선택(오늘 · 최근 7일 · 30일 · 이번 달)과 한 달 달력. 달력은 DatePicker 와 같은 CalendarMonth 를 촘촘한 32 칸으로 쓰고, 버튼은 입력칸과 같은 상자입니다. 버튼 폭과 달력 높이가 고정이라 선택하는 동안 주변이 움직이지 않습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'value', type: '{ start: string | null; end: string | null }', required: true, description: "'YYYY-MM-DD' 문자열 (시간대 때문에 하루가 밀리지 않게)" },
  { name: 'onChange', type: '(range) => void', required: true, description: '끝 날짜를 고르거나 빠른 선택을 누르면 부르고 닫는다' },
  { name: 'label', type: 'string', default: "'기간'", description: '읽어 주는 이름' },
  { name: 'placeholder', type: 'string', default: "'기간 선택'", description: '선택하지 않았을 때 글' },
  { name: 'presets', type: '{ label, range(today) }[]', default: 'DEFAULT_PRESETS', description: '빠른 선택' },
  { name: 'today', type: 'string', description: '오늘 날짜 (YYYY-MM-DD). 서버에서 그리는 앱은 넘긴다. 없으면 하이드레이션 뒤 기기 날짜' },
];

function Demo({ initial }: { initial: DateRange }) {
  const [range, setRange] = useState(initial);
  return (
    <div className="flex flex-col items-center gap-2">
      <DateRangePicker label="수정일" value={range} onChange={setRange} today="2026-11-05" />
      <span className="text-caption text-text-muted tabular-nums">value: {JSON.stringify(range)}</span>
    </div>
  );
}

export default function DateRangePickerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { DateRangePicker } from '@tenseigo/ui/backoffice/DateRangePicker';" />
      <AdminNote />
      <Section title="예제">
        <Example
          description="눌러서 열고, 시작 날짜 → 끝 날짜를 차례로 누르세요. 시작을 고른 뒤 마우스를 움직이면 기간이 미리 칠해집니다."
          code={`const [range, setRange] = useState({ start: '2026-10-30', end: '2026-11-05' });
<DateRangePicker label="수정일" value={range} onChange={setRange} />`}
        >
          <Demo initial={{ start: '2026-10-30', end: '2026-11-05' }} />
        </Example>
      </Section>
      <Section title="상태">
        <Example title="고르지 않음" code={`<DateRangePicker value={{ start: null, end: null }} onChange={setRange} />`}>
          <Demo initial={{ start: null, end: null }} />
        </Example>
        <Example title="해를 넘는 기간" description={`해가 다르면 끝에도 해를 붙입니다: ${formatRange({ start: '2026-12-20', end: '2027-01-10' })}`} code={`<DateRangePicker value={{ start: '2026-12-20', end: '2027-01-10' }} onChange={setRange} />`}>
          <Demo initial={{ start: '2026-12-20', end: '2027-01-10' }} />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '열면 고른 날(없으면 오늘)에 포커스가 갑니다. ←→ 하루, ↑↓ 한 주, PageUp · PageDown 한 달, Home · End 주의 처음 · 끝, Enter 고르기, Esc 닫고 버튼으로 돌아가기 (DatePicker 와 같은 키).',
            '달력은 늘 6주 42칸이라 달을 넘겨도 패널 크기가 같습니다. 오늘은 accentStrong 테두리, 고른 끝은 accentStrong 바탕(onAccent 글자), 사이 날은 accentSoft 띠이고 aria-pressed 로 고름을 알립니다.',
            '패널은 최상위 층(popover)에 떠서 표·카드의 overflow 에 잘리지 않습니다 (overlays/Popover 사용).',
          ]}
        />
      </Section>
    </>
  );
}
