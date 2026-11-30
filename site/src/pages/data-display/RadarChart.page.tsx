import { RadarChart } from '@tenseigo/ui/data-display/RadarChart';
import contract from '@tenseigo/ui/data-display/RadarChart.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'RadarChart',
  category: 'data-display',
  order: 31,
  description: '거미줄(레이더) 그래프. 통지표의 기술별 고르기를 한눈에 보여 줍니다. 축 3~8개, 계열 하나나 둘(이번 학기 · 지난 학기), 같은 값을 보이지 않는 표로 읽어 줍니다.',
  status: 'beta',
};

// 실제 값은 통지표(reportCards)의 기술별 5단계 성적에서 온다. 여기서는 작은 견본
const AXES = ['듣기', '말하기', '읽기', '쓰기', '한자'];

export default function RadarChartPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RadarChart } from '@tenseigo/ui/data-display/RadarChart';" />

      <Section title="예제">
        <Example
          description="이번 학기는 포인트 색 선과 옅은 면, 지난 학기는 점선입니다. 5단계 성적이면 max={5} 로 고리가 한 칸씩 그려집니다. 크기를 재지 않고 그려 서버 그림과 첫 화면이 같습니다."
          code={{
            web: `<RadarChart
  axes={['듣기', '말하기', '읽기', '쓰기', '한자']}
  series={[
    { name: '이번 학기', values: [5, 4, 4, 3, 2] },
    { name: '지난 학기', values: [4, 3, 4, 2, 2] },
  ]}
  max={5}
  label="기술별 성적"
/>`,
            swift: `TRadarChart(
  axes: ["듣기", "말하기", "읽기", "쓰기", "한자"],
  series: [
    .init(name: "이번 학기", values: [5, 4, 4, 3, 2]),
    .init(name: "지난 학기", values: [4, 3, 4, 2, 2]),
  ],
  max: 5,
  label: "기술별 성적"
)`,
            kotlin: `TRadarChart(
  axes = listOf("듣기", "말하기", "읽기", "쓰기", "한자"),
  series = listOf(
    RadarSeries(name = "이번 학기", values = listOf(5, 4, 4, 3, 2)),
    RadarSeries(name = "지난 학기", values = listOf(4, 3, 4, 2, 2)),
  ),
  max = 5,
  label = "기술별 성적",
)`,
          }}
        >
          <RadarChart
            axes={AXES}
            series={[
              { name: '이번 학기', values: [5, 4, 4, 3, 2] },
              { name: '지난 학기', values: [4, 3, 4, 2, 2] },
            ]}
            max={5}
            label="기술별 성적"
          />
        </Example>
      </Section>

      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="계열 하나" note="이번 학기만">
            <RadarChart axes={AXES} series={[{ name: '이번 학기', values: [3, 4, 2, 5, 3] }]} max={5} size={220} />
          </Variant>
          <Variant label="축 셋" note="듣기 · 말하기 · 쓰기">
            <RadarChart axes={['듣기', '말하기', '쓰기']} series={[{ name: '이번 학기', values: [4, 2, 3] }]} max={5} size={220} />
          </Variant>
          <Variant label="축 여덟 · 100점" note="고리 4칸">
            <RadarChart
              axes={['인사', '숫자', '날짜', '가족', '학교', '음식', '날씨', '부탁']}
              series={[{ name: '정답률', values: [90, 70, 55, 80, 65, 95, 40, 60] }]}
              max={100}
              size={220}
            />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '그래프 그림은 숨기고, 같은 값을 보이지 않는 표(제목 = label, 줄 = 축, 칸 = 계열)로 읽어 줍니다.',
            '두 계열은 색만이 아니라 실선 · 점선으로도 가릅니다.',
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
