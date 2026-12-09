import { Footer, type FooterBusiness, type FooterColumn } from '@tenseigo/ui/marketing/Footer';
import contract from '@tenseigo/ui/marketing/Footer.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Footer',
  category: 'marketing',
  order: 7,
  description: '사이트 바닥 — 브랜드 · 링크 묶음 · 저작권과 약관 줄. 링크(Link subtle)마다 누를 수 있는 높이 44를 지킵니다. 메인 사이트 전용 부품입니다.',
  status: 'beta',
};

const COLUMNS: FooterColumn[] = [
  { title: '배우기', links: [{ label: '배우는 방식', href: '#' }, { label: '계절 이벤트', href: '#' }, { label: '요금제', href: '#' }] },
  { title: '함께', links: [{ label: '학교·기관', href: '#' }, { label: '블로그', href: '#' }, { label: '채용', href: '#' }] },
  { title: '도움', links: [{ label: '자주 묻는 질문', href: '#' }, { label: '문의하기', href: '#' }] },
];

// 문서 사이트는 브라우저에서만 그린다 — 서버 첫 화면이 없어 여기서 구해도 어긋나지 않는다
const YEAR = new Date().getFullYear();

// 예제 값 — 실제 등록 정보가 아니다
const BUSINESS: FooterBusiness = {
  name: '주식회사 텐세이고',
  ceo: '홍길동',
  registrationNumber: '000-00-00000',
  mailOrderNumber: '제0000-서울강남-0000호',
  address: '서울특별시 강남구 테헤란로 000, 0층',
  phone: '0000-0000',
  email: 'help@example.com',
  hosting: '예시 클라우드',
  verifyHref: '#',
};

export default function FooterPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Footer } from '@tenseigo/ui/marketing/Footer';" />

      <Section title="예제">
        <Example
          align="stretch"
          className="[&>div>div:first-child]:p-0"
          code={{
            web: `<Footer
  year={2026}
  tagline="일본에서 다시 태어나 배우는 일본어"
  columns={[{ title: '배우기', links: [{ label: '배우는 방식', href: '/how' }, …] }, …]}
  legal={[{ label: '이용약관', href: '/terms' }, { label: '개인정보처리방침', href: '/privacy' }]}
/>`,
            swift: `// 앱에는 Footer 가 없다 (사이트 전용) — 설정 화면 아래 약관 링크만 같은 문구 · 같은 순서로
HStack(spacing: TenseigoSpace.s4) {
  TLink("이용약관", href: "/terms")
  TLink("개인정보처리방침", href: "/privacy")
}`,
            kotlin: `// 앱에는 Footer 가 없다 (사이트 전용) — 설정 화면 아래 약관 링크만 같은 문구 · 같은 순서로
Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s4)) {
  TLink(text = "이용약관", href = "/terms")
  TLink(text = "개인정보처리방침", href = "/privacy")
}`,
          }}
        >
          <Footer
            year={YEAR}
            tagline="일본에서 다시 태어나 배우는 일본어"
            columns={COLUMNS}
            legal={[
              { label: '이용약관', href: '#' },
              { label: '개인정보처리방침', href: '#' },
            ]}
          />
        </Example>
      </Section>

      <Section title="사업자 정보 (business)">
        <Example
          align="stretch"
          className="[&>div>div:first-child]:p-0"
          description="물건이나 이용권을 파는 사이트는 전자상거래법에 따라 상호, 대표, 사업자등록번호, 통신판매업 신고번호, 주소, 고객센터를 바닥에 보여야 합니다. business 를 주면 저작권 줄 위에 작은 글로 두고, verifyHref 를 주면 공정거래위원회 「사업자 정보 확인」 링크를 붙입니다. 안 주면 지금 모양 그대로입니다."
          code={{
            web: `<Footer
  year={2026}
  columns={columns}
  legal={legal}
  business={{
    name: '주식회사 텐세이고',
    ceo: '홍길동',
    registrationNumber: '000-00-00000',
    mailOrderNumber: '제0000-서울강남-0000호',
    address: '서울특별시 강남구 테헤란로 000, 0층',
    phone: '0000-0000',
    email: 'help@example.com',
    hosting: '예시 클라우드',
    verifyHref: 'https://www.ftc.go.kr/bizCommPop.do?wrkr_no=0000000000',
  }}
/>`,
            swift: `// 앱에는 Footer 가 없다 (사이트 전용) — 앱 안 결제 화면에 사업자 정보가 필요하면 같은 항목 · 같은 순서로
TDescriptionList(items: [.init("상호", value: "주식회사 텐세이고"), .init("대표", value: "홍길동"), .init("사업자등록번호", value: "000-00-00000")])`,
            kotlin: `// 앱에는 Footer 가 없다 (사이트 전용) — 앱 안 결제 화면에 사업자 정보가 필요하면 같은 항목 · 같은 순서로
TDescriptionList(items = listOf(TDescription("상호", "주식회사 텐세이고"), TDescription("대표", "홍길동"), TDescription("사업자등록번호", "000-00-00000")))`,
          }}
        >
          <Footer
            year={YEAR}
            tagline="일본에서 다시 태어나 배우는 일본어"
            columns={COLUMNS}
            legal={[
              { label: '이용약관', href: '#' },
              { label: '개인정보처리방침', href: '#' },
            ]}
            business={BUSINESS}
          />
        </Example>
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
