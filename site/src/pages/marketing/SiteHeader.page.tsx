import { Button } from '@tenseigo/ui/actions/Button';
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { SiteHeader, type SiteNavLink } from '@tenseigo/ui/marketing/SiteHeader';
import contract from '@tenseigo/ui/marketing/SiteHeader.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'SiteHeader',
  category: 'marketing',
  order: 0.5,
  description: '메인 사이트 위 막대입니다. 로고·메뉴·오른쪽 동작이 있고, 내려 읽으면 바탕과 선이 생깁니다. 좁은 칸에서는 메뉴가 「메뉴」 단추 아래 시트로 접힙니다.',
  status: 'beta',
};

const NAV = [
  { label: '배우는 방식', href: '#how' },
  { label: '계절 이벤트', href: '#season' },
  { label: '요금제', href: '#pricing' },
  { label: '자주 묻는 질문', href: '#faq' },
];

const NAV_PANEL: SiteNavLink[] = [
  {
    label: '기능',
    href: '#features',
    panel: [
      {
        title: '배우기',
        links: [
          { label: 'AI 회화', href: '#features/chat', description: '인물과 일본어로 말해요' },
          { label: '오늘 배운 말', href: '#features/words', description: '배운 낱말을 다시 봐요' },
        ],
      },
      {
        title: '함께',
        links: [
          { label: '학교 · 기관', href: '#features/school', description: '반 단위로 배워요' },
          { label: '계절 이벤트', href: '#season', description: '계절마다 새 장면이 열려요' },
        ],
      },
    ],
  },
  { label: '요금제', href: '#pricing' },
  { label: '자주 묻는 질문', href: '#faq' },
];

const actions = (
  <>
    <ThemeToggle variant="ghost" />
    <Button size="sm" variant="ghost" href="#login">
      로그인
    </Button>
  </>
);

const cta = (
  <Button size="sm" href="#start">
    시작하기
  </Button>
);

const code = {
  web: `<SiteHeader
  nav={[{ label: '배우는 방식', href: '/how' }, { label: '요금제', href: '/pricing' }, …]}
  currentPath={pathname}
  actions={<><ThemeToggle variant="ghost" /><Button size="sm" variant="ghost" href="/login">로그인</Button></>}
  cta={<Button size="sm" href="/start">시작하기</Button>}
/>`,
  swift: `// 앱에는 없다 (사이트 전용) — 같은 메뉴가 필요하면 툴바 + Menu 로 같은 순서 · 같은 문구
.toolbar { ToolbarItem(placement: .primaryAction) { Menu("메뉴") { ForEach(nav) { Link($0.label, destination: $0.url) } } } }`,
  kotlin: `// 앱에는 없다 (사이트 전용) — 같은 메뉴가 필요하면 TopAppBar + DropdownMenu 로 같은 순서 · 같은 문구
TopAppBar(title = { Text("Tenseigo") }, actions = { NavMenu(nav) })`,
};

export default function SiteHeaderPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SiteHeader } from '@tenseigo/ui/marketing/SiteHeader';" />
      <Section title="예제">
        <Example
          align="stretch"
          className="[&>div>div:first-child]:p-0"
          description="지금 페이지(요금제)는 강조색 굵은 글자입니다. 미리보기 칸이 좁으면 메뉴와 보조 동작(actions)이 ☰ 시트로 접히고, 주요 동작(cta)만 막대에 남습니다(칸 너비 기준). 로고는 Brand 이고, 더 좁아지면 이름이 숨고 로고 칸만 남습니다."
          code={code}
        >
          <SiteHeader sticky={false} nav={NAV} currentPath="#pricing" actions={actions} cta={cta} />
        </Example>
        <Example
          align="stretch"
          className="[&>div>div:first-child]:p-0"
          title="내려 읽는 중 (scrolled)"
          description="실제 화면에서는 창을 내리면 저절로 바뀝니다. 여기서는 scrolled 로 고정해 보여 줍니다."
          code={{ web: `<SiteHeader scrolled nav={nav} actions={actions} cta={cta} />`, swift: code.swift, kotlin: code.kotlin }}
        >
          <SiteHeader sticky={false} scrolled nav={NAV} actions={actions} cta={cta} />
        </Example>
        <Example
          align="stretch"
          className="[&>div>div:first-child]:p-0"
          title="좁은 칸"
          code={{ web: `<SiteHeader nav={nav} actions={actions} cta={cta} />`, swift: code.swift, kotlin: code.kotlin }}
        >
          <div className="w-full max-w-sm">
            <SiteHeader
              sticky={false}
              nav={NAV}
              currentPath="#how"
              actions={actions}
              cta={cta}
            />
          </div>
        </Example>
        <Example
          align="stretch"
          className="[&>div>div:first-child]:p-0"
          title="펼침 메뉴 (panel)"
          description="메뉴에 panel 을 주면 넓은 칸에서는 「기능 ▾」 버튼이 되고, 누르면 아래로 묶음 제목과 링크 목록이 열립니다(Popover). Esc 나 바깥을 누르면 닫히고 포커스는 버튼으로 돌아옵니다. 좁은 칸의 메뉴 시트에서는 같은 링크가 펼침 묶음(Accordion)으로 들어갑니다. 지금 페이지가 안에 있으면 버튼도 강조되고, 시트의 묶음은 처음부터 펼쳐집니다."
          code={{
            web: `<SiteHeader
  nav={[
    { label: '기능', href: '/features', panel: [
      { title: '배우기', links: [{ label: 'AI 회화', href: '/features/chat', description: '인물과 일본어로 말해요' }, …] },
      { title: '함께', links: [{ label: '학교 · 기관', href: '/school', description: '반 단위로 배워요' }, …] },
    ] },
    { label: '요금제', href: '/pricing' },
  ]}
  currentPath={pathname}
  cta={<Button size="sm" href="/start">시작하기</Button>}
/>`,
            swift: `// 앱에는 없다 (사이트 전용) — 같은 묶음이 필요하면 Menu 안 Section 으로 같은 순서 · 같은 문구
Menu("기능") {
  Section("배우기") { Link("AI 회화", destination: chatURL); Link("오늘 배운 말", destination: wordsURL) }
  Section("함께") { Link("학교 · 기관", destination: schoolURL) }
}`,
            kotlin: `// 앱에는 없다 (사이트 전용) — 같은 묶음이 필요하면 DropdownMenu 안 묶음 제목 + 항목으로 같은 순서 · 같은 문구
DropdownMenu(expanded, onDismissRequest = { expanded = false }) {
  MenuGroupTitle("배우기"); DropdownMenuItem(text = { Text("AI 회화") }, onClick = { open(chatUrl) })
  MenuGroupTitle("함께"); DropdownMenuItem(text = { Text("학교 · 기관") }, onClick = { open(schoolUrl) })
}`,
          }}
        >
          <SiteHeader sticky={false} nav={NAV_PANEL} currentPath="#features/chat" actions={actions} cta={cta} />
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
