import { TagGroup } from '@tenseigo/ui/data-display/TagGroup';
import contract from '@tenseigo/ui/data-display/TagGroup.contract.json';
import { Slider } from '@tenseigo/ui/inputs/Slider';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'TagGroup',
  category: 'data-display',
  order: 6.5,
  description: '태그 묶음 — 정한 줄 수를 넘으면 남은 태그를 「+N」 하나로 줄이고, 누르면 나머지를 팝오버로 보입니다. 폭이 바뀌면 다시 셉니다.',
  status: 'beta',
};

// 문서용 작은 예시 — 실제 화면은 어휘 · 장면의 태그 필드를 그대로 넘긴다
const TAGS = ['문형', '경어', '배구부', '선배', '인사', '3과', '방과 후', '동아리', '학교 생활', '여름 축제'];

function Resizable() {
  const [width, setWidth] = useState(320);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="w-full max-w-full rounded-md p-3 shadow-[inset_0_0_0_1px_var(--color-border)]" style={{ width }}>
        <TagGroup tags={[{ label: '계절 이벤트', tone: 'accent', icon: Sparkles }, ...TAGS]} />
      </div>
      <Slider label="묶음 폭" value={width} onValueChange={setWidth} min={160} max={560} step={8} format={(v) => `${v}px`} className="w-full max-w-xs" />
    </div>
  );
}

export default function TagGroupPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TagGroup } from '@tenseigo/ui/data-display/TagGroup';" />

      <Section title="예제">
        <Example
          description="막대로 묶음 폭을 바꿔 보세요. 한 줄에 들어가는 만큼만 남기고 나머지는 「+N」 으로 줄입니다. 「+N」 을 누르면 나머지 태그가 뜹니다."
          code={{
            web: `<TagGroup tags={[{ label: '계절 이벤트', tone: 'accent', icon: Sparkles }, '문형', '경어', '배구부', …]} />`,
            swift: `TTagGroup(tags: [TTagItem("계절 이벤트", tone: .accent, icon: TIcon.sparkles), "문형", "경어", "배구부"])`,
            kotlin: `TTagGroup(tags = listOf(TTagItem("계절 이벤트", tone = TTagTone.Accent, icon = TIcons.Sparkles), TTagItem("문형"), TTagItem("경어"), TTagItem("배구부")))`,
          }}
        >
          <Resizable />
        </Example>
        <Example
          title="두 줄까지"
          description="lines 를 주면 그 줄 수까지 보입니다."
          code={{
            web: `<TagGroup tags={tags} lines={2} size="sm" variant="outline" />`,
            swift: `TTagGroup(tags: tags, lines: 2, size: .sm, variant: .outline)`,
            kotlin: `TTagGroup(tags = tags, lines = 2, size = TTagSize.Sm, variant = TTagVariant.Outline)`,
          }}
        >
          <div className="w-full max-w-xs">
            <TagGroup tags={[...TAGS, '체육대회', '도서실', '매점']} lines={2} size="sm" variant="outline" />
          </div>
        </Example>
      </Section>

      <Section title="처음 그림" description="서버와 브라우저의 첫 그림은 묶음 폭을 모릅니다. 그래서 태그를 모두 그린 채 정한 줄 높이로 잘라 두고, 화면이 뜬 뒤 보이지 않는 줄에서 태그 자리를 재어 「+N」 을 붙입니다. 첫 그림과 다른 곳은 마지막 줄 끝의 「+N」 자리뿐이고, 묶음 높이는 처음부터 같습니다.">
        <VariantGrid columns={2}>
          <Variant label="sm" note="높이 24">
            <div className="w-48">
              <TagGroup tags={TAGS} size="sm" />
            </div>
          </Variant>
          <Variant label="md" note="높이 32 · 기본">
            <div className="w-48">
              <TagGroup tags={TAGS} />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/TagGroup.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
