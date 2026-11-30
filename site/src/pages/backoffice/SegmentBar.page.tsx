import { SegmentBar, type Segment } from '@tenseigo/ui/backoffice/SegmentBar';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'SegmentBar',
  category: 'backoffice',
  order: 5,
  description: '상태별로 쌓은 진행 막대 — 한 학기의 장면이 배포됨 · 배포 대기 · 검수·음성 제작 · 초안·편집 중에 몇 개씩 있는지. 학기 목록·학기 정보·홈에서 씁니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'segments', type: "{ label, value, tone: 'success' | 'accent' | 'warning' | 'danger' | 'neutral' }[]", required: true, description: '왼쪽부터 쌓을 조각' },
  { name: 'total', type: 'number', description: '막대 전체가 뜻하는 수. 합보다 크면 남는 자리는 바탕으로 비워 둔다' },
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름 — 조각 이름·값을 붙여 읽는다' },
  { name: 'legend', type: 'boolean', default: 'false', description: '오른쪽에 범례' },
];

const term = (published: number, ready: number, mid: number, early: number): Segment[] => [
  { label: '배포됨', value: published, tone: 'success' },
  { label: '배포 대기', value: ready, tone: 'accent' },
  { label: '검수·음성', value: mid, tone: 'warning' },
  { label: '초안·편집 중', value: early, tone: 'neutral' },
];

export default function SegmentBarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SegmentBar } from '@tenseigo/ui/backoffice/SegmentBar';" />
      <AdminNote />
      <Section title="예제">
        <Example
          code={`<SegmentBar
  label="중학교 1학년 1학기 진행"
  legend
  segments={[
    { label: '배포됨', value: 1, tone: 'success' },
    { label: '배포 대기', value: 1, tone: 'accent' },
    { label: '검수·음성', value: 3, tone: 'warning' },
    { label: '초안·편집 중', value: 4, tone: 'neutral' },
  ]}
/>`}
        >
          <SegmentBar className="w-full" label="중학교 1학년 1학기 진행" legend segments={term(1, 1, 3, 4)} />
        </Example>
      </Section>
      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="막대만" note="학기 목록 칸">
            <SegmentBar className="w-40" label="유치원 4살 진행" segments={term(5, 1, 1, 1)} />
          </Variant>
          <Variant label="계획보다 적게 만든 학기" note="total — 남는 자리는 바탕">
            <SegmentBar className="w-40" label="중학교 1학년 2학기 진행" total={13} segments={term(2, 0, 1, 3)} />
          </Variant>
          <Variant label="빈 학기" note="조각이 모두 0">
            <SegmentBar className="w-40" label="고등학교 1학년 1학기 진행" segments={term(0, 0, 0, 0)} />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes items={['막대 하나를 그림(role=img)으로 읽고, 이름에 조각마다 「배포됨 1, 배포 대기 1…」을 붙입니다.', '색만으로 구분하지 않도록 legend 나 옆 글자(배포 1 / 9)를 함께 둡니다.']} />
      </Section>
    </>
  );
}
