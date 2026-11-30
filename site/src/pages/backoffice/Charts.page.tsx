import { BarChart } from '@tenseigo/ui/backoffice/BarChart';
import { DonutChart } from '@tenseigo/ui/backoffice/DonutChart';
import { LineChart } from '@tenseigo/ui/backoffice/LineChart';
import { Sparkline } from '@tenseigo/ui/backoffice/Sparkline';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Charts',
  category: 'backoffice',
  order: 5,
  description: '선 · 막대 · 도넛 그래프와 작은 추세선. 라이브러리 없이 SVG 로 그리고 색은 토큰만 씁니다. 가리키거나 ←→ 키로 값을 봅니다.',
  status: 'beta',
};

const dayLabels = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 9, 23 + i));
  return `${d.getUTCMonth() + 1}.${String(d.getUTCDate()).padStart(2, '0')}`;
});
const active = [9820, 10110, 10480, 10390, 11020, 10960, 11640, 11510, 11380, 11870, 12020, 11960, 12310, 12480];
const finished = [2410, 2530, 2620, 2580, 2810, 2760, 2990, 2950, 2870, 3040, 3120, 3080, 3170, 3214];
const weekly = [
  { label: '월', value: 3120 },
  { label: '화', value: 2980 },
  { label: '수', value: 3214 },
  { label: '목', value: 3050 },
  { label: '금', value: 2760 },
  { label: '토', value: 1890, tone: 'neutral' as const },
  { label: '일', value: 1720, tone: 'neutral' as const },
];
const lastActive = [9410, 9620, 9950, 10010, 10380, 10290, 10870, 10920, 10740, 11110, 11300, 11210, 11520, 11640];
const days = ['월', '화', '수', '목', '금', '토', '일'];
const byPlatform = [
  { name: '웹', values: [1320, 1240, 1410, 1300, 1150, 820, 760] },
  { name: 'iOS', values: [1110, 1090, 1160, 1120, 1010, 640, 600], tone: 'success' as const },
  { name: 'Android', values: [690, 650, 644, 630, 600, 430, 360], tone: 'warning' as const },
];
const weekLabels = ['10월 4주', '11월 1주', '11월 2주', '11월 3주', '11월 4주'];
const sceneStatus = [
  { name: '배포됨', values: [72, 78, 84, 90, 96], tone: 'success' as const },
  { name: '검수 중', values: [14, 12, 15, 19, 17], tone: 'warning' as const },
  { name: '초안', values: [31, 30, 28, 27, 26], tone: 'neutral' as const },
];
const goal = { name: '목표', values: [3000, 3000, 3000, 3000, 3000, 2000, 2000], tone: 'danger' as const, dashed: true };
const statusMix = [
  { label: '배포됨', value: 96, tone: 'success' as const },
  { label: '검수 중', value: 17, tone: 'warning' as const },
  { label: '초안', value: 26, tone: 'neutral' as const },
  { label: '실패', value: 3, tone: 'danger' as const },
];

const lineProps: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름 — 아래 숨은 표의 제목도 된다' },
  { name: 'labels', type: 'string[]', required: true, description: '가로축 이름' },
  { name: 'series', type: '{ name, values, tone? }[]', required: true, description: '계열. tone: accent · success · warning · danger · neutral' },
  { name: 'height', type: 'number', default: '200', description: '높이 (px). 너비는 부모를 따른다' },
  { name: 'format', type: '(n) => string', description: '값 표시 (기본: 천 단위 쉼표)' },
  { name: 'area', type: "boolean | 'stacked'", description: "첫 계열 아래를 옅게 채움. 기본: 계열이 하나면 켬. 'stacked' 는 계열을 차례로 쌓아 계열마다 칠한다(맨 위 선이 합)" },
  { name: 'series[].dashed', type: 'boolean', description: '점선 — 지난 기간처럼 견주기만 하는 계열' },
  { name: 'legend', type: 'boolean', default: 'false', description: '범례를 계열마다 켜고 끄는 칩으로. 끈 계열은 그래프 · 말풍선에서 빠지고 눈금이 남은 계열에 맞춰진다. 켠 계열이 하나 남으면 끌 수 없다' },
];
const barProps: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름' },
  { name: 'data', type: '{ label, value, tone? }[]', description: '계열 하나짜리 막대. tone 으로 막대 하나만 다른 색. series 를 주면 쓰지 않는다' },
  { name: 'labels', type: 'string[]', description: '가로축 이름 — series · lines 와 함께' },
  { name: 'series', type: '{ name, values, tone? }[]', description: '여러 계열 막대' },
  { name: 'layout', type: "'grouped' | 'stacked'", default: "'grouped'", description: '칸 안에 나란히 · 한 막대에 쌓기. 쌓으면 말풍선에 합계가 붙는다' },
  { name: 'lines', type: '{ name, values, tone?, dashed? }[]', description: '같은 축에 겹쳐 그리는 선 (막대 + 선) — 칸 가운데를 잇는다' },
  { name: 'legend', type: 'boolean', default: 'false', description: 'LineChart 와 같다. 여러 계열이면 켜지 않아도 보이기만 하는 범례가 있다' },
  { name: 'tone', type: 'ChartTone', default: "'accent'", description: '기본 막대 색 (data 일 때)' },
  { name: 'height · format', type: '', description: 'LineChart 와 같다' },
];
const donutProps: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름 (조각별 값을 함께 읽는다)' },
  { name: 'data', type: '{ label, value, tone? }[]', required: true, description: '조각. 상태 그래프는 StatusBadge 와 같은 뜻의 색' },
  { name: 'centerValue · centerLabel', type: 'string', description: '가운데 글자 (기본: 합계)' },
  { name: 'size', type: 'number', default: '152', description: '지름 (px)' },
];

export default function ChartsPage() {
  return (
    <>
      <PageHeader
        meta={meta}
        importLine={`import { LineChart } from '@tenseigo/ui/backoffice/LineChart';\nimport { BarChart } from '@tenseigo/ui/backoffice/BarChart';\nimport { DonutChart } from '@tenseigo/ui/backoffice/DonutChart';`}
      />
      <AdminNote />
      <Section title="선 그래프" description="마우스를 올리거나, 그래프에 Tab 으로 들어와 ←→ 키를 누르면 그 날의 값이 뜹니다. 말풍선은 transform 으로만 움직여 주변을 밀지 않습니다.">
        <Example
          align="stretch"
          code={`<LineChart
  label="최근 14일 학습자"
  labels={labels}
  series={[
    { name: '활성 학습자', values: active },
    { name: '장면 완료', values: finished, tone: 'success' },
  ]}
/>`}
        >
          <LineChart
            label="최근 14일 학습자"
            labels={dayLabels}
            series={[
              { name: '활성 학습자', values: active },
              { name: '장면 완료', values: finished, tone: 'success' },
            ]}
          />
        </Example>
        <Example align="stretch" title="계열 하나 — 아래 채움" code={`<LineChart label="활성 학습자" labels={labels} series={[{ name: '활성 학습자', values: active }]} height={160} />`}>
          <LineChart label="활성 학습자" labels={dayLabels} series={[{ name: '활성 학습자', values: active }]} height={160} />
        </Example>
      </Section>
      <Section title="막대 그래프" description="주말처럼 성격이 다른 막대는 tone 으로 다른 색을 줍니다.">
        <Example align="stretch" code={`<BarChart label="요일별 장면 완료" data={[{ label: '월', value: 3120 }, …, { label: '토', value: 1890, tone: 'neutral' }]} />`}>
          <BarChart label="요일별 장면 완료" data={weekly} height={180} />
        </Example>
      </Section>
      <Section
        title="여러 계열 · 견주기"
        description="계열이 둘 이상이면 위에 범례가 생깁니다. legend 를 켜면 범례가 칩이 되어 누르거나 Tab · Space 로 계열을 켜고 끕니다. 끈 계열은 그래프와 말풍선에서 빠지고 눈금이 남은 계열에 맞춰지며, 색은 계열마다 그대로입니다."
      >
        <Example
          align="stretch"
          title="묶음 막대 + 범례 켜고 끄기"
          code={`<BarChart
  label="요일별 장면 완료 (기기별)"
  labels={['월', '화', '수', '목', '금', '토', '일']}
  series={[
    { name: '웹', values: [1320, …] },
    { name: 'iOS', values: [1110, …], tone: 'success' },
    { name: 'Android', values: [690, …], tone: 'warning' },
  ]}
  legend
/>`}
        >
          <BarChart label="요일별 장면 완료 (기기별)" labels={days} series={byPlatform} legend height={220} />
        </Example>
        <Example
          align="stretch"
          title="쌓은 막대"
          description="한 막대 안에서 상태별 몫을 봅니다. 상태 그래프의 색은 StatusBadge 와 같은 뜻입니다. 말풍선 맨 아래에 합계가 붙습니다."
          code={`<BarChart label="주별 장면 상태" labels={weeks} layout="stacked" series={[
  { name: '배포됨', values: […], tone: 'success' },
  { name: '검수 중', values: […], tone: 'warning' },
  { name: '초안', values: […], tone: 'neutral' },
]} legend />`}
        >
          <BarChart label="주별 장면 상태" labels={weekLabels} layout="stacked" series={sceneStatus} legend height={220} />
        </Example>
        <Example
          align="stretch"
          title="막대 + 선"
          description="같은 축에 기준선을 겹칩니다. 견주기만 하는 선은 점선(dashed)으로 둡니다."
          code={`<BarChart label="요일별 장면 완료와 목표" data={weekly} lines={[{ name: '목표', values: [3000, …, 2000], tone: 'danger', dashed: true }]} />`}
        >
          <BarChart label="요일별 장면 완료와 목표" data={weekly} lines={[goal]} height={200} />
        </Example>
        <Example
          align="stretch"
          title="지난 기간과 견주기 — 점선"
          code={`<LineChart label="활성 학습자 — 지난 기간과 비교" labels={labels} legend series={[
  { name: '이번 2주', values: active },
  { name: '지난 2주', values: lastActive, tone: 'neutral', dashed: true },
]} />`}
        >
          <LineChart
            label="활성 학습자 — 지난 기간과 비교"
            labels={dayLabels}
            legend
            series={[
              { name: '이번 2주', values: active },
              { name: '지난 2주', values: lastActive, tone: 'neutral', dashed: true },
            ]}
          />
        </Example>
        <Example
          align="stretch"
          title="쌓은 영역"
          description={'area="stacked" 는 계열을 차례로 쌓아 칠합니다. 맨 위 선이 합이고, 말풍선에는 계열마다 원래 값과 합계가 보입니다.'}
          code={`<LineChart label="기기별 활성 학습자" labels={days} area="stacked" legend series={[
  { name: '웹', values: […] },
  { name: 'iOS', values: […], tone: 'success' },
  { name: 'Android', values: […], tone: 'warning' },
]} />`}
        >
          <LineChart label="기기별 활성 학습자" labels={days} area="stacked" legend series={byPlatform} />
        </Example>
      </Section>
      <Section title="도넛 그래프" description="범례 항목에 마우스를 올리거나 Tab 으로 포커스하면 그 조각이 도드라지고 가운데에 비율이 뜹니다.">
        <Example code={`<DonutChart label="장면 상태" centerLabel="전체 장면" data={[{ label: '배포됨', value: 96, tone: 'success' }, …]} />`}>
          <DonutChart label="장면 상태" centerLabel="전체 장면" data={statusMix} className="w-full max-w-md" />
        </Example>
      </Section>
      <Section title="작은 추세선" description="StatCard 안에 들어가는 축 없는 선입니다. 숫자 옆에 두면 장식으로 숨깁니다.">
        <Example code={`<Sparkline values={[…]} />\n<Sparkline values={[…]} tone="danger" />`}>
          <Sparkline values={active} />
          <Sparkline values={[84, 83.6, 84, 82.8, 83.1, 82.5, 82.9, 82.4]} tone="danger" />
          <Sparkline values={finished} tone="success" width={120} height={32} />
        </Example>
      </Section>
      <Section title="속성">
        <p className="mb-2 font-mono text-[13px] font-semibold">LineChart</p>
        <PropsTable props={lineProps} />
        <p className="mt-6 mb-2 font-mono text-[13px] font-semibold">BarChart</p>
        <PropsTable props={barProps} />
        <p className="mt-6 mb-2 font-mono text-[13px] font-semibold">DonutChart</p>
        <PropsTable props={donutProps} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '선·막대 그래프는 Tab 으로 들어와 ←→ · Home · End 로 지점을 옮기고 Esc 로 말풍선을 닫습니다.',
            'legend 를 켠 범례는 칩(Chip) 묶음입니다. 칩마다 켜짐 상태(aria-pressed)를 읽고, Space · Enter 로 계열을 켜고 끕니다. 켠 계열이 하나 남으면 그 칩은 끌 수 없습니다.',
            '숨은 표에는 끈 계열도 모두 담습니다 — 화면에서 가린 것과 상관없이 전체 값을 읽습니다. 여러 계열이면 열 머리에 계열 이름이 붙습니다.',
            '점선 계열은 범례에도 점선으로 그려, 색을 구분하기 어려워도 모양으로 구분됩니다.',
            '모든 그래프 아래에 같은 값을 담은 숨은 표가 있어 읽기 프로그램은 표로 읽습니다.',
            '색은 토큰(accent · success · warning · danger · textSubtle)만 쓰고, 모두 바탕 대비 3 이상인 쌍입니다. 범례에 이름을 함께 적어 색만으로 구분하지 않습니다.',
            '라이브러리를 쓰지 않은 이유: 선·막대·도넛 셋이면 수백 줄로 충분하고, 축 글자를 실제 픽셀로 그려 늘어나지 않게 하려면 어차피 크기를 직접 재야 합니다.',
          ]}
        />
      </Section>
    </>
  );
}
