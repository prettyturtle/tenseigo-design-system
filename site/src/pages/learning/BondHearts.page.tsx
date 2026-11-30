import { Button } from '@tenseigo/ui/actions/Button';
import { BondHearts } from '@tenseigo/ui/learning/BondHearts';
import contract from '@tenseigo/ui/learning/BondHearts.contract.json';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'BondHearts',
  category: 'learning',
  order: 13,
  description: '인연 하트. 인연이 깊어지면 새 하트가 bouncy 스프링으로 안에서부터 차오르고 고리가 한 번 퍼집니다. 빈 하트는 선만 그립니다.',
  status: 'stable',
};

function LiveDemo() {
  const [bond, setBond] = useState(3);
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3">
        <span aria-hidden className="jp grid size-11 place-items-center rounded-full bg-accent-soft text-headline text-accent-strong">
          大
        </span>
        <div>
          <div className="text-label">다이치 선배</div>
          <div className="text-caption text-text-muted tabular-nums">배구부 2학년 · 인연 {bond}/5</div>
        </div>
      </div>
      <BondHearts value={bond} />
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" leadingIcon={Plus} disabled={bond >= 5} onClick={() => setBond(bond + 1)}>
          인연 +1
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setBond(3)}>
          초기화
        </Button>
      </div>
    </div>
  );
}

export default function BondHeartsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { BondHearts } from '@tenseigo/ui/learning/BondHearts';" />

      <Section title="예제">
        <Example description="인연 +1 을 누르면 다음 하트가 차오르며 고리가 퍼집니다. 동작 줄이기에서는 투명도로만 채워집니다." code={{
            web: `<BondHearts value={bond} />`,
            swift: `TBondHearts(value: bond)`,
            kotlin: `TBondHearts(value = bond)`,
          }}>
          <LiveDemo />
        </Example>
      </Section>

      <Section title="크기와 값">
        <VariantGrid columns={4}>
          <Variant label="md · 0/5" note="빈 하트 — textSubtle 선">
            <BondHearts value={0} />
          </Variant>
          <Variant label="md · 3/5" note="color.accent">
            <BondHearts value={3} />
          </Variant>
          <Variant label="sm · 4/5" note="이름 줄 · 말풍선 머리">
            <BondHearts value={4} size="sm" />
          </Variant>
          <Variant label="max=3" note="하트 수 바꾸기">
            <BondHearts value={3} max={3} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="하트 path 하나(HEART_PATH)를 세 플랫폼이 같이 씁니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
