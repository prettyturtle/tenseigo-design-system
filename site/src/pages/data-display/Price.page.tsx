import { Price } from '@tenseigo/ui/data-display/Price';
import contract from '@tenseigo/ui/data-display/Price.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Price',
  category: 'data-display',
  order: 24.5,
  description: '가격입니다. 할인율, 판매가, 줄 그은 정가를 한 줄에 두고 아래에 단위 가격을 붙입니다. 줄 긋기는 화면 읽기가 읽지 않아서 「판매가」 · 「정가」 이름을 숨겨 붙입니다.',
  status: 'beta',
  isNew: true,
};

export default function PricePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Price } from '@tenseigo/ui/data-display/Price';" />

      <Section title="예제">
        <Example
          description="정가(original)가 판매가보다 크면 할인율을 세어 앞에 두고, 정가는 뒤에 줄 그어 둡니다. 할인율은 내림이라 실제보다 크게 보이지 않습니다. 화면 읽기는 「23% 할인, 판매가 9,900원, 정가 12,900원」 차례로 읽습니다."
          code={{
            web: `<Price amount={9900} original={12900} />`,
            swift: `TPrice(amount: 9900, original: 12900)`,
            kotlin: `TPrice(amount = 9900, original = 12900)`,
          }}
        >
          <Price amount={9900} original={12900} />
        </Example>
        <Example
          title="부터 · 단위 가격"
          description="옵션마다 값이 다르면 가장 싼 값에 from 을 줘 「부터」를 붙입니다. 용량이 다른 상품을 견주게 하려면 unit 으로 단위 가격 줄을 더합니다. 값은 화면 언어와 통화(기본 KRW)로 그립니다."
          code={{
            web: `<Price amount={9900} from />
<Price amount={12900} unit={{ amount: 1290, per: '100g' }} />`,
            swift: `TPrice(amount: 9900, from: true)
TPrice(amount: 12900, unit: .init(amount: 1290, per: "100g"))`,
            kotlin: `TPrice(amount = 9900, from = true)
TPrice(amount = 12900, unit = TPriceUnit(amount = 1290, per = "100g"))`,
          }}
        >
          <Price amount={9900} from />
          <Price amount={12900} unit={{ amount: 1290, per: '100g' }} />
        </Example>
      </Section>

      <Section title="크기">
        <VariantGrid columns={3}>
          <Variant label="sm" note="상품 카드">
            <Price size="sm" amount={9900} original={12900} />
          </Variant>
          <Variant label="md" note="목록 · 장바구니 (기본)">
            <Price amount={9900} original={12900} />
          </Variant>
          <Variant label="lg" note="상품 상세">
            <Price size="lg" amount={9900} original={12900} unit={{ amount: 990, per: '100g' }} />
          </Variant>
        </VariantGrid>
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
