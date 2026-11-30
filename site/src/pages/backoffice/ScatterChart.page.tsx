import { ScatterChart } from '@tenseigo/ui/backoffice/ScatterChart';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ScatterChart',
  category: 'backoffice',
  order: 5.4,
  description: '점 그래프 — 두 수의 관계(학습 시간과 정답률)를 점으로 찍습니다. 눈금 · 말풍선 · 범례 · 숨은 표는 선 · 막대 그래프와 같습니다.',
  status: 'beta',
  isNew: true,
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름 — 숨은 표의 제목도 된다' },
  { name: 'series', type: '{ name, points: { x, y, label? }[], tone? }[]', required: true, description: '계열. label 은 말풍선 제목 · 표의 줄 이름 (예: 학습자 이름)' },
  { name: 'xLabel · yLabel', type: 'string', required: true, description: '가로축 · 세로축 이름 — 축 끝에 보이고 말풍선 · 표 머리가 된다' },
  { name: 'height', type: 'number', default: '240', description: '높이 (px). 너비는 부모를 따른다' },
  { name: 'formatX · formatY', type: '(n) => string', description: '값 표시 (기본: 천 단위 쉼표)' },
  { name: 'legend', type: 'boolean', default: 'false', description: '범례를 계열마다 켜고 끄는 칩으로 (Charts 의 legend 와 같다)' },
];

// 문서용 값 — 학습 시간이 길수록 정답률이 오르되 흩어지게 (렌더 중 난수를 쓰지 않는다)
const NAMES = ['하루', '아오이', '켄', '미오', '소라', '유키', '렌', '히나', '카이', '나기', '리코', '타쿠'];
const make = (k: number, lift: number) =>
  NAMES.map((n, i) => {
    const x = 20 + ((i * 37 + k * 53) % 160);
    return { label: `${n}${k}`, x, y: Math.min(100, Math.round(lift + x * 0.2 + ((i * 29 + k * 7) % 31) - 15)) };
  });
const m1 = make(1, 42);
const m2 = make(2, 50);

export default function ScatterChartPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ScatterChart } from '@tenseigo/ui/backoffice/ScatterChart';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="점을 가리키거나, 그림에 Tab 으로 들어와 ←→ 키를 누르면 x 가 작은 점부터 차례로 값이 뜹니다. 겹친 점도 바탕색 테로 갈라 보입니다. 범례 칩으로 계열을 켜고 끕니다."
          code={`<ScatterChart
  label="학습 시간과 정답률"
  xLabel="주간 학습 시간(분)"
  yLabel="정답률(%)"
  series={[
    { name: '중1', points: [{ x: 42, y: 61, label: '하루' }, …] },
    { name: '중2', points: […], tone: 'success' },
  ]}
  legend
/>`}
        >
          <ScatterChart
            label="학습 시간과 정답률"
            xLabel="주간 학습 시간(분)"
            yLabel="정답률(%)"
            series={[
              { name: '중1', points: m1 },
              { name: '중2', points: m2, tone: 'success' },
            ]}
            legend
            formatY={(n) => `${Math.round(n)}`}
          />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            'Tab 으로 그림에 들어와 ←→ · Home · End 로 점을 옮깁니다(x, 같으면 y 순서). Esc 로 말풍선을 닫습니다.',
            '그림 아래에 같은 값을 담은 숨은 표(계열 · 이름 · 두 축)가 있어 읽기 프로그램은 표로 읽습니다. 끈 계열도 표에는 남습니다.',
            '고른 점은 커지고 글자색 테를 둘러 색 말고도 모양으로 구분됩니다.',
          ]}
        />
      </Section>
    </>
  );
}
