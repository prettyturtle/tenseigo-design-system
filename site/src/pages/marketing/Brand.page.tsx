import { Brand, BrandMark } from '@tenseigo/ui/marketing/Brand';
import contract from '@tenseigo/ui/marketing/Brand.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Brand',
  category: 'marketing',
  order: 0.25,
  description: '로고 칸(한 글자) + 이름 한 덩어리. 사이트 머리(SiteHeader) · 바닥(Footer) 과 같은 그림이고, 앱 · 백오피스 · 문서 사이트 머리도 이것을 씁니다.',
  status: 'beta',
};

export default function BrandPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Brand } from '@tenseigo/ui/marketing/Brand';" />

      <Section title="예제">
        <Example
          title="사이트 머리 · 바닥"
          description="기본(md)은 로고 칸 28 과 headline 크기 이름입니다. SiteHeader · Footer 가 이 그림을 그대로 씁니다. 누르면 홈으로 가게 하려면 부르는 쪽이 링크로 감쌉니다."
          code={{
            web: `<a href="/" aria-label="Tenseigo 홈">
  <Brand />
</a>`,
            swift: `Link(destination: home) { TBrand() }.accessibilityLabel("Tenseigo 홈")`,
            kotlin: `TBrand(modifier = Modifier.clickable(onClickLabel = "Tenseigo 홈") { openHome() })`,
          }}
        >
          <Brand />
        </Example>

        <Example
          title="앱 · 백오피스 머리"
          description="sm 은 로고 칸 24 와 body 굵은 이름입니다. suffix 로 어느 화면인지 작은 글을 뒤에 붙입니다."
          code={{
            web: `<Brand size="sm" suffix="백오피스" />`,
            swift: `TBrand(size: .sm, suffix: "백오피스")`,
            kotlin: `TBrand(size = TBrandSize.Sm, suffix = "백오피스")`,
          }}
        >
          <div className="flex flex-wrap items-center gap-8">
            <Brand size="sm" suffix="백오피스" />
            <Brand size="sm" suffix="디자인 시스템" />
          </div>
        </Example>

        <Example
          title="좁은 칸에서는 로고 칸만"
          description="wordmark=&quot;responsive&quot; 는 감싼 칸(@container)이 24rem 보다 좁으면 이름을 숨깁니다. SiteHeader 가 이렇게 씁니다. 그때는 이름이 읽히지 않으니 감싼 링크에 aria-label 을 줍니다."
          code={{
            web: `<header className="@container">
  <a href="/" aria-label="Tenseigo 홈">
    <Brand wordmark="responsive" />
  </a>
</header>`,
            swift: `Link(destination: home) { TBrand(wordmark: .responsive) }.accessibilityLabel("Tenseigo 홈")`,
            kotlin: `TBrand(wordmark = TBrandWordmark.Responsive, modifier = Modifier.clickable(onClickLabel = "Tenseigo 홈") { openHome() })`,
          }}
        >
          <div className="grid w-full max-w-xl gap-3">
            <div className="@container w-48 rounded-md border border-border p-3">
              <Brand wordmark="responsive" />
            </div>
            <div className="@container w-full rounded-md border border-border p-3">
              <Brand wordmark="responsive" />
            </div>
          </div>
        </Example>
      </Section>

      <Section title="앱마다 한 글자">
        <Example
          title="모양은 하나, 칸 안 글자만 다르게"
          description="로고 칸의 모양(primary 바탕의 둥근 칸 · 오른쪽 아래로 비어져 나온 계절 포인트 점 · 크기)은 이 디자인 시스템을 쓰는 모든 앱이 같은 Brand 를 씁니다. 칸 안의 굵은 글자 한 자만 각 앱이 mark 로 자기 글자를 넘깁니다. 일본어 · 영어 · 한국어 중 그 앱에 맞는 글자를 고릅니다(Tenseigo 는 転). 아래는 mark 를 바꿔 본 예시입니다."
          code={{
            web: `<Brand />                          {/* 기본 mark — 転 */}
<Brand size="sm" mark="A" suffix="사이트 A" />
<Brand size="sm" mark="B" suffix="사이트 B" />`,
            swift: `TBrand()
TBrand(mark: "A", size: .sm, suffix: "사이트 A")
TBrand(mark: "B", size: .sm, suffix: "사이트 B")`,
            kotlin: `TBrand()
TBrand(mark = "A", size = TBrandSize.Sm, suffix = "사이트 A")
TBrand(mark = "B", size = TBrandSize.Sm, suffix = "사이트 B")`,
          }}
        >
          <div className="flex flex-wrap items-center gap-8">
            <Brand />
            <Brand size="sm" mark="A" suffix="사이트 A" />
            <Brand size="sm" mark="B" suffix="사이트 B" />
          </div>
        </Example>
      </Section>

      <Section title="변형">
        <VariantGrid columns={4}>
          <Variant label="md" note="기본 — 사이트">
            <Brand />
          </Variant>
          <Variant label="sm" note="앱 · 백오피스 머리">
            <Brand size="sm" />
          </Variant>
          <Variant label="wordmark={false}" note="로고 칸만 — 이름은 읽어 주기만">
            <Brand wordmark={false} />
          </Variant>
          <Variant label="BrandMark" note="로고 칸 하나 — 점은 계절 포인트 색">
            <BrandMark />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '로고 칸은 꾸밈이라 읽지 않고, 이름 글자가 읽힙니다. wordmark 를 꺼도 이름은 화면 읽기 프로그램에 남습니다.',
            '링크로 감싸면 링크의 이름(예: 「Tenseigo 홈」)을 링크가 정합니다. 누르는 영역 44 도 링크가 맡습니다.',
            'wordmark="responsive" 로 이름이 숨으면 읽어 주는 이름도 없어집니다. 감싼 링크에 aria-label 을 꼭 줍니다.',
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
