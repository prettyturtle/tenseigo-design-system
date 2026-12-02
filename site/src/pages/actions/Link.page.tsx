import { Link } from '@tenseigo/ui/actions/Link';
import contract from '@tenseigo/ui/actions/Link.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Link',
  category: 'actions',
  order: 4,
  description: '글자 링크. 문장 속 링크는 색만이 아니라 밑줄로도 알리고, 혼자 서는 링크는 › 와 누르는 모양이 있습니다. 바깥 사이트는 ↗.',
  status: 'stable',
};

export default function LinkPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Link } from '@tenseigo/ui/actions/Link';" />
      <Section title="예제">
        <Example
          code={{
            web: `<p>처음이라면 <Link href="#guide">학습 안내</Link>를 먼저 읽어 보세요.</p>
<Link variant="standalone" href="#all">단어장 전체 보기</Link>
<Link variant="standalone" external href="https://www.nhk.or.jp/">NHK 뉴스 웹 이지</Link>`,
            swift: `Text("처음이라면 \\(TLink("학습 안내", href: "#guide"))를 먼저 읽어 보세요.") // 링크 색은 .tenseigo() 아래면 저절로 accentStrong
TLink("단어장 전체 보기", href: "#all", variant: .standalone)
TLink("NHK 뉴스 웹 이지", href: "https://www.nhk.or.jp/", variant: .standalone, external: true)`,
            kotlin: `Text(buildAnnotatedString {
  append("처음이라면 ")
  withLink(TLink.annotation(href = "#guide")) { append("학습 안내") }
  append("를 먼저 읽어 보세요.")
})
TLink(text = "단어장 전체 보기", href = "#all", variant = TLinkVariant.Standalone)
TLink(text = "NHK 뉴스 웹 이지", href = "https://www.nhk.or.jp/", variant = TLinkVariant.Standalone, external = true)`,
          }}
        >
          <p className="max-w-md text-body text-text">
            처음이라면 <Link href="#guide">학습 안내</Link>를 먼저 읽어 보세요. 틀린 문제는 <Link href="#review">복습 노트</Link>에 모여요.
          </p>
          <div className="flex w-full flex-wrap justify-center gap-6">
            <Link variant="standalone" href="#all">
              단어장 전체 보기
            </Link>
            <Link variant="standalone" external href="https://www.nhk.or.jp/">
              NHK 뉴스 웹 이지
            </Link>
          </div>
        </Example>
        <Example
          title="subtle — 링크만 모인 줄"
          description="사이트 바닥 · 약관 줄처럼 링크가 모여 있는 곳에서는 흐린 글자로 둡니다. 밑줄 · › 없이 누르는 높이 44 를 지키고, 글자 크기는 둘레를 따릅니다."
          code={{
            web: `<ul className="flex flex-wrap gap-x-3">
  <li><Link variant="subtle" href="/terms" className="text-caption">이용약관</Link></li>
  <li><Link variant="subtle" href="/privacy" className="text-caption">개인정보 처리방침</Link></li>
</ul>`,
            swift: `HStack(spacing: TenseigoSpace.s3) {
  TLink("이용약관", href: "/terms", variant: .subtle).tenseigoText(ts.type.caption)
  TLink("개인정보 처리방침", href: "/privacy", variant: .subtle).tenseigoText(ts.type.caption)
}`,
            kotlin: `Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s3)) {
  TLink(text = "이용약관", href = "/terms", variant = TLinkVariant.Subtle, style = Tenseigo.type.caption)
  TLink(text = "개인정보 처리방침", href = "/privacy", variant = TLinkVariant.Subtle, style = Tenseigo.type.caption)
}`,
          }}
        >
          <ul className="flex flex-wrap gap-x-3">
            <li>
              <Link variant="subtle" href="#terms" className="text-caption">
                이용약관
              </Link>
            </li>
            <li>
              <Link variant="subtle" href="#privacy" className="text-caption">
                개인정보 처리방침
              </Link>
            </li>
          </ul>
        </Example>
      </Section>
      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="inline" note="늘 밑줄, 올리면 밑줄이 굵어짐">
            <p className="text-body">
              <Link href="#a">개인정보 처리방침</Link>에 동의해요
            </p>
          </Variant>
          <Variant label="standalone" note="› + 누르는 영역 44">
            <Link variant="standalone" href="#b">
              더 보기
            </Link>
          </Variant>
          <Variant label="subtle" note="흐린 글자 · 밑줄 없음 · 높이 44">
            <Link variant="subtle" href="#c" className="text-body">
              회사 소개
            </Link>
          </Variant>
          <Variant label="external" note="새 창 · ↗ · '새 창' 읽기">
            <Link external href="https://example.com/">
              도움말 센터
            </Link>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="사용자가 넣은 주소" description="글쓴이 · 사용자가 넣은 주소를 링크로 보일 때는 safeHref 로 걸러 http · https · mailto 만 href 에 넣습니다. javascript: · data: 같은 주소는 null 이 되어 글자로만 남깁니다. external 이면 준 rel(nofollow 등)에 noopener noreferrer 를 더합니다.">
        <Example
          code={{
            web: `import { safeHref } from '@tenseigo/ui/lib/url';

const href = safeHref(post.url);
{href ? <Link external rel="nofollow" href={href}>{post.url}</Link> : <span>{post.url}</span>}`,
            swift: `if let url = TLink.safeURL(post.url) { TLink(post.url, href: url, external: true) } else { Text(post.url) }`,
            kotlin: `val href = TUrl.safe(post.url)
if (href != null) TLink(text = post.url, href = href, external = true) else Text(post.url)`,
          }}
        >
          <Link external rel="nofollow" href="https://example.com/">
            https://example.com/
          </Link>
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
