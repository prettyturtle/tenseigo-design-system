import { ScrollFog } from '@tenseigo/ui/data-display/ScrollFog';
import contract from '@tenseigo/ui/data-display/ScrollFog.contract.json';
import { Chip } from '@tenseigo/ui/inputs/Chip';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ScrollFog',
  category: 'data-display',
  order: 30.5,
  description: '가로로 넘치는 줄(칩 · 탭 여러 개)의 끝을 흐려 「더 있어요」를 알립니다. 더 볼 것이 있는 쪽만 흐리고, 서버 첫 그림에는 흐림이 없습니다.',
  status: 'beta',
};

const TOPICS = ['인사', '학교', '동아리', '편의점', '아르바이트', '여행', '병원', '계절 행사', '전화', '가족'];

function Chips({ items = TOPICS }: { items?: string[] }) {
  return (
    <div className="flex w-max gap-2 py-1">
      {items.map((t) => (
        <Chip key={t} variant="filter">
          {t}
        </Chip>
      ))}
    </div>
  );
}

export default function ScrollFogPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ScrollFog } from '@tenseigo/ui/data-display/ScrollFog';" />
      <Section title="예제">
        <Example
          align="stretch"
          description="처음엔 오른쪽 끝만 흐리고, 밀면 양쪽, 끝까지 밀면 왼쪽만 흐립니다. Tab 으로 칩을 옮기면 칩이 흐린 폭 안쪽에 멈춥니다."
          code={{
            web: `<ScrollFog>
  <div className="flex w-max gap-2">
    {topics.map((t) => <Chip key={t} variant="filter">{t}</Chip>)}
  </div>
</ScrollFog>`,
            swift: `TScrollFog {
  HStack(spacing: TenseigoSpace.s2) {
    ForEach(topics, id: \\.self) { TChip($0, variant: .filter) }
  }
}`,
            kotlin: `TScrollFog {
  Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s2)) {
    topics.forEach { TChip(text = it, variant = TChipVariant.Filter) }
  }
}`,
          }}
        >
          <div className="w-full max-w-sm">
            <ScrollFog>
              <Chips />
            </ScrollFog>
          </div>
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="넘침" note="스크롤 막대 숨김 (모바일 칩 줄)">
            <div className="w-56">
              <ScrollFog hideScrollbar>
                <Chips />
              </ScrollFog>
            </div>
          </Variant>
          <Variant label="넘치지 않음" note="흐림 없음">
            <div className="w-56">
              <ScrollFog>
                <Chips items={TOPICS.slice(0, 2)} />
              </ScrollFog>
            </div>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            '흐림은 눈에만 보이는 신호입니다. 읽어 주기는 줄의 칸을 모두 그대로 읽습니다.',
            '칸에 포커스가 오면 흐린 폭(space.8)만큼 안쪽에 멈춰 가려지지 않습니다(scroll-padding).',
            '스크롤 상태는 화면이 뜬 뒤에 재므로 서버 첫 그림에는 흐림이 없어 하이드레이션이 어긋나지 않습니다. 손가락 밀기 말고도 Tab · 트랙패드 · Shift+휠로 밀 수 있습니다.',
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
