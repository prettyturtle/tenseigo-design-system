import { CopyButton } from '@tenseigo/ui/actions/CopyButton';
import { Card } from '@tenseigo/ui/data-display/Card';
import { DescriptionList } from '@tenseigo/ui/data-display/DescriptionList';
import contract from '@tenseigo/ui/data-display/DescriptionList.contract.json';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'DescriptionList',
  category: 'data-display',
  order: 20,
  description: '「항목: 값」 짝을 보여 주는 상세 정보 목록. 이름표를 옆에 두거나 위에 두고, 놓인 칸이 넓으면 2~3칸으로 늘어납니다. 빈 값은 「—」 로 보이고 「없음」 으로 읽힙니다.',
  status: 'beta',
};

const scene = [
  { label: '제목', value: '첫 등교' },
  { label: '학기', value: '중1 1학기' },
  { label: '순서', value: 3 },
  { label: '상태', value: <Tag size="sm" tone="accent">배포 대기</Tag> },
  { label: '장면 ID', value: 'scene-0312', action: <CopyButton text="scene-0312" label="장면 ID 복사" size="sm" /> },
  { label: '메모', value: '' },
];

export default function DescriptionListPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { DescriptionList } from '@tenseigo/ui/data-display/DescriptionList';" />

      <Section title="예제">
        <Example
          title="장면 정보"
          description="이름표는 왼쪽 1/3 칸, 값은 나머지. 놓인 칸이 320 보다 좁으면 이름표가 값 위로 올라갑니다. 값 옆 뒤 칸에는 복사 같은 버튼을 둡니다."
          code={{
            web: `<DescriptionList items={[
  { label: '제목', value: '첫 등교' },
  { label: '학기', value: '중1 1학기' },
  { label: '장면 ID', value: 'scene-0312', action: <CopyButton text="scene-0312" label="장면 ID 복사" size="sm" /> },
  { label: '메모', value: '' }, // 「—」 로 보이고 「없음」 으로 읽힘
]} />`,
            swift: `TDescriptionList(items: [
  .init("제목", value: "첫 등교"),
  .init("학기", value: "중1 1학기"),
  .init("장면 ID", value: "scene-0312") { TCopyButton(text: "scene-0312", label: "장면 ID 복사") },
  .init("메모", value: nil),
])`,
            kotlin: `TDescriptionList(items = listOf(
  DescriptionItem("제목", value = "첫 등교"),
  DescriptionItem("학기", value = "중1 1학기"),
  DescriptionItem("장면 ID", value = "scene-0312", action = { TCopyButton(text = "scene-0312", label = "장면 ID 복사") }),
  DescriptionItem("메모", value = null),
))`,
          }}
        >
          <Card className="w-full max-w-xl">
            <DescriptionList items={scene} />
          </Card>
        </Example>
        <Example
          title="여러 칸"
          description="columns 는 놓인 칸이 넓을 때만 늘어납니다 (576 이상 2칸, 768 이상 3칸). 긴 값은 full 로 줄 전체를 씁니다."
          code={{
            web: `<DescriptionList layout="stacked" columns={3} items={[
  { label: '가입일', value: '2026-11-02' },
  { label: '요금제', value: 'Plus' },
  { label: '연속 등교', value: '12일' },
  { label: '자기소개', value: '…', full: true },
]} />`,
            swift: `TDescriptionList(layout: .stacked, columns: 3, items: [
  .init("가입일", value: "2026-11-02"), .init("요금제", value: "Plus"), .init("연속 등교", value: "12일"),
  .init("자기소개", value: "…", full: true),
])`,
            kotlin: `TDescriptionList(layout = DescriptionLayout.Stacked, columns = 3, items = listOf(
  DescriptionItem("가입일", value = "2026-11-02"), DescriptionItem("요금제", value = "Plus"), DescriptionItem("연속 등교", value = "12일"),
  DescriptionItem("자기소개", value = "…", full = true),
))`,
          }}
        >
          <DescriptionList
            layout="stacked"
            columns={3}
            className="w-full"
            items={[
              { label: '가입일', value: '2026-11-02' },
              { label: '요금제', value: 'Plus' },
              { label: '연속 등교', value: '12일' },
              { label: '자기소개', value: '일본 드라마를 자막 없이 보고 싶어서 시작했어요. 출근길 지하철에서 하루 한 장면씩 해요.', full: true },
            ]}
          />
        </Example>
        <Example
          title="촘촘하게 · 값 아래 도움말"
          description="density 를 compact 로 주면 백오피스 상세처럼 글자가 text-label 로 작아지고 줄 사이 선이 빠집니다. 이름표 칸 폭은 labelWidth 로 정합니다(없으면 1/3). description 은 값 아래 작은 도움말 한 줄입니다."
          code={{
            web: `<DescriptionList density="compact" labelWidth={88} items={[
  { label: '대사', value: <span lang="ja">行ってきます</span> },
  { label: '정답 읽는 법', value: <span lang="ja">いってきます</span>, description: '히라가나로 적어요' },
  { label: '음성 인식 결과', value: null },
]} />`,
            swift: `TDescriptionList(density: .compact, labelWidth: 88, items: [
  .init("대사", value: "行ってきます"),
  .init("정답 읽는 법", value: "いってきます", description: "히라가나로 적어요"),
  .init("음성 인식 결과", value: nil),
])`,
            kotlin: `TDescriptionList(density = DescriptionDensity.Compact, labelWidth = 88.dp, items = listOf(
  DescriptionItem("대사", value = "行ってきます"),
  DescriptionItem("정답 읽는 법", value = "いってきます", description = "히라가나로 적어요"),
  DescriptionItem("음성 인식 결과", value = null),
))`,
          }}
        >
          <Card className="w-full max-w-md">
            <DescriptionList
              density="compact"
              labelWidth={88}
              items={[
                { label: '대사', value: <span lang="ja" className="font-jp">行ってきます</span> },
                { label: '정답 읽는 법', value: <span lang="ja" className="font-jp">いってきます</span>, description: '히라가나로 적어요' },
                { label: '음성 인식 결과', value: null },
              ]}
            />
          </Card>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="layout=horizontal" note="이름표 왼쪽 · 아래 선">
            <DescriptionList className="w-full" items={scene.slice(0, 3)} />
          </Variant>
          <Variant label="layout=stacked" note="이름표 위 작은 글자">
            <DescriptionList layout="stacked" className="w-full" items={scene.slice(0, 3)} />
          </Variant>
          <Variant label="빈 값" note="「—」 보이고 「없음」 읽음 · emptyText 로 바꿈">
            <DescriptionList className="w-full" items={[{ label: '메모' }, { label: '담당자', value: null }]} />
          </Variant>
          <Variant label="emptyText" note="넘긴 글자가 보이고 읽힘">
            <DescriptionList className="w-full" emptyText="미입력" items={[{ label: '메모' }]} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>&lt;dl&gt; · &lt;dt&gt; · &lt;dd&gt; 로 그려 이름표와 값이 짝으로 읽힙니다.</li>
          <li>빈 값의 「—」 는 읽지 않게 숨기고 「없음」 을 대신 읽습니다 (일본어 화면은 「なし」).</li>
          <li>뒤 칸 버튼은 그 값만 가리키는 이름을 줍니다 (「장면 ID 복사」).</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/DescriptionList.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
