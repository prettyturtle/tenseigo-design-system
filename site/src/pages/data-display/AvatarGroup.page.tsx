import { AvatarGroup } from '@tenseigo/ui/data-display/AvatarGroup';
import contract from '@tenseigo/ui/data-display/AvatarGroup.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'AvatarGroup',
  category: 'data-display',
  order: 2,
  description: '겹쳐 놓은 얼굴들 (장면 출연진, 함께 공부하는 친구). 얼굴 사이를 면 색 고리로 끊고, 많으면 「+N」 하나로 줄입니다.',
  status: 'stable',
};

const CAST = [{ name: '大地' }, { name: '桜' }, { name: '優' }, { name: '健太', tone: 'neutral' as const }, { name: '美咲' }, { name: '翔' }, { name: 'Mina Kim', tone: 'neutral' as const }];

export default function AvatarGroupPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AvatarGroup } from '@tenseigo/ui/data-display/AvatarGroup';" />

      <Section title="예제">
        <Example
          title="장면 출연진"
          description="묶음 전체가 하나의 그림으로 읽힙니다 — “출연 7명: 大地, 桜, …”."
          code={{
            web: `<AvatarGroup label="출연" members={[{ name: '大地' }, { name: '桜' }, { name: '優' }, …]} max={4} />`,
            swift: `TAvatarGroup(members: [TAvatarGroupMember(name: "大地"), TAvatarGroupMember(name: "桜"), TAvatarGroupMember(name: "優"), …], max: 4, label: "출연")`,
            kotlin: `TAvatarGroup(members = listOf(TAvatarGroupMember(name = "大地"), TAvatarGroupMember(name = "桜"), TAvatarGroupMember(name = "優"), …), max = 4, label = "출연")`,
          }}
        >
          <AvatarGroup label="출연" members={CAST} />
          <span className="text-[14px] text-text-muted">3과 · 先輩に挨拶</span>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={3}>
          {(['sm', 'md', 'lg'] as const).map((s) => (
            <Variant key={s} label={`size=${s}`} note={`겹침 ${s === 'sm' ? 8 : s === 'md' ? 12 : 16}`}>
              <AvatarGroup size={s} members={CAST} max={4} />
            </Variant>
          ))}
          <Variant label="max 안쪽" note="+N 없음">
            <AvatarGroup members={CAST.slice(0, 3)} />
          </Variant>
          <Variant label="max=6" note="5명 + “+2”">
            <AvatarGroup size="sm" members={CAST} max={6} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/AvatarGroup.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
