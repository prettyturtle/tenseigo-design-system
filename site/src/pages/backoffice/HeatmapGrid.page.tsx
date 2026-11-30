import { HeatmapGrid } from '@tenseigo/ui/backoffice/HeatmapGrid';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'HeatmapGrid',
  category: 'backoffice',
  order: 5.3,
  description: '두 축 열지도 — 요일 × 시간처럼 줄과 열이 만나는 칸마다 값의 크기를 학습 기록 달력(CalendarHeatmap)과 같은 네 단계 색으로 칠합니다.',
  status: 'beta',
  isNew: true,
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름 — 숨은 표의 제목도 된다' },
  { name: 'rows · columns', type: 'string[]', required: true, description: '줄 이름(요일) · 열 이름(시간)' },
  { name: 'values', type: 'number[][]', required: true, description: 'values[줄][열]' },
  { name: 'thresholds', type: '[number, number]', description: '2단계 · 3단계가 시작하는 값. 기본: 가장 큰 값의 1/3 · 2/3' },
  { name: 'unit', type: 'string', description: '값 뒤 단위 (예: 명)' },
  { name: 'format', type: '(n) => string', description: '값 표시 (기본: 천 단위 쉼표)' },
  { name: 'columnLabelEvery', type: 'number', description: '열 이름을 몇 칸마다 보일지. 기본: 열이 12개를 넘으면 3칸마다' },
  { name: 'legend', type: 'boolean', default: 'true', description: '아래 「적게 ··· 많이」 범례 (CalendarHeatmap 과 같다)' },
];

const DAYS = ['월', '화', '수', '목', '금', '토', '일'];
const HOURS = Array.from({ length: 24 }, (_, h) => `${h}시`);
// 문서용 값 — 아침 등교 전 · 저녁에 많고, 주말은 낮에 고르게 (렌더 중 난수를 쓰지 않는다)
const weekday = [0, 0, 0, 0, 0, 0, 2, 18, 34, 12, 4, 3, 8, 5, 4, 6, 14, 22, 30, 41, 46, 38, 20, 6];
const weekend = [0, 0, 0, 0, 0, 0, 0, 3, 8, 14, 20, 24, 22, 18, 20, 24, 26, 22, 24, 30, 32, 26, 14, 4];
const VALUES = DAYS.map((_, d) => (d < 5 ? weekday.map((v) => Math.round(v * (1 + d * 0.06))) : weekend.map((v) => Math.round(v * (d === 5 ? 1 : 0.8)))));

export default function HeatmapGridPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { HeatmapGrid } from '@tenseigo/ui/backoffice/HeatmapGrid';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="칸을 가리키거나, 그림에 Tab 으로 들어와 화살표로 칸을 옮기면 그 칸의 값이 뜹니다. 열이 많으면 열 이름을 3칸마다 보입니다. 색 단계는 학습 기록 달력과 같고, 값은 칸 아래 숨은 표로도 읽습니다."
          code={`<HeatmapGrid
  label="요일별 시간대 학습자"
  rows={['월', '화', '수', '목', '금', '토', '일']}
  columns={Array.from({ length: 24 }, (_, h) => \`\${h}시\`)}
  values={values}        // values[요일][시간]
  unit="명"
/>`}
        >
          <HeatmapGrid label="요일별 시간대 학습자" rows={DAYS} columns={HOURS} values={VALUES} unit="명" />
        </Example>
        <Example
          align="stretch"
          title="단계 경계 정하기"
          description="기본 단계 경계는 가장 큰 값의 1/3 · 2/3 입니다. 목표가 정해진 지표는 thresholds 로 경계를 고정해, 기간을 바꿔도 같은 색이 같은 뜻이 되게 합니다."
          code={`<HeatmapGrid label="학기별 장면 완료율" rows={terms} columns={units} values={rates} thresholds={[50, 80]} unit="%" />`}
        >
          <HeatmapGrid
            label="학기별 장면 완료율"
            rows={['중1 1학기', '중1 2학기', '중2 1학기']}
            columns={['단원 1', '단원 2', '단원 3', '단원 4', '단원 5', '단원 6']}
            values={[
              [92, 88, 81, 76, 64, 58],
              [85, 79, 70, 62, 51, 44],
              [74, 66, 55, 48, 39, 31],
            ]}
            thresholds={[50, 80]}
            unit="%"
          />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            'Tab 으로 그림에 들어와 ←→↑↓ 로 칸을 옮기고, Home · End 로 그 줄의 처음 · 끝으로 갑니다. Esc 로 말풍선을 닫습니다.',
            '그림 아래에 같은 값을 담은 숨은 표(줄 · 열 머리)가 있어 읽기 프로그램은 표로 읽습니다.',
            '색은 CalendarHeatmap 과 같은 네 단계(surface2 → 계절색 옅게 → 짙게 → accentStrong)입니다. 값은 말풍선 · 표에 숫자로 있어 색만으로 알리지 않습니다.',
          ]}
        />
      </Section>
    </>
  );
}
