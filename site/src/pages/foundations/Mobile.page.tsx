import { CodeTabs, PageHeader, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Mobile',
  category: 'foundations',
  order: 9,
  description: '휴대폰 화면 규칙 — 모바일 전용 부품 없이 부품 하나가 폭에 맞춰 바뀝니다. 320 폭, 화면 높이, 안전 영역, 화면 키보드, 가로 화면을 다룹니다(DESIGN.md 6장).',
  status: 'stable',
};

const RULES: [string, string][] = [
  ['기준 폭', '390 에서 디자인하고 320×568 에서도 가로로 밀리거나 글이 잘리지 않아야 합니다. 가로로 굴리는 것은 표와 칩·카드 줄처럼 처음부터 굴리게 만든 칸뿐입니다.'],
  ['폭에 반응하는 기준', '화면 틀은 화면 너비 토큰(breakpoint)으로, 부품은 놓인 칸의 너비(컨테이너 쿼리)로 바꿉니다. 같은 부품이 휴대폰 전체에도, 넓은 화면의 옆 패널에도 놓이기 때문입니다.'],
  ['좁을 때 바뀌는 모양', '가로 버튼 묶음은 세로로 쌓고 주요 버튼이 맨 위, 취소가 맨 아래로 갑니다(Dialog 와 같음). 이름표와 값을 한 줄에 둔 줄은 두 줄로 나눕니다. 글은 줄이지 않고 줄을 바꿉니다.'],
  ['누르는 곳', '모두 44×44(size.touch) 이상, 그림이 작으면 hit-area 로 누르는 영역만 넓힙니다. 누를 것끼리는 space.2 이상 띄웁니다.'],
  ['화면 높이', '100vh 대신 dvh. 화면에 붙이는 것은 위 막대와 아래 주요 버튼 칸뿐이고, 큰 칸은 화면 높이 700 이상일 때만 붙입니다. 붙은 칸 뒤로 초점이 숨지 않게 scroll-padding 을 붙은 칸 높이만큼 줍니다(학습 앱은 공용 훅이 막대마다 잽니다).'],
  ['안전 영역', '화면 가장자리에 붙는 것만 env(safe-area-inset-*) 만큼 띄웁니다. TopBar·TabBar 는 safeArea 속성, Sheet·Toast 는 부품이 알아서 합니다.'],
  ['화면 키보드', '키보드가 열리면 화면 높이가 줄어(resizes-content) 아래 버튼 칸이 키보드 위로 올라옵니다. 열림 판정은 초점 + 보이는 높이가 120 넘게 줄었을 때. 열린 동안 큰 장식은 접고, 입력칸 글자는 16px 이상입니다. iOS Safari 는 resizes-content 를 지원하지 않아 키보드가 아래 버튼 칸을 덮으므로, 입력칸에서 Enter 로도 제출됩니다(알려진 한계).'],
  ['가로 화면', '막지 않습니다. 높이가 낮아질 뿐이라 「화면 높이」 규칙대로 붙이는 칸이 줄고, 휴대폰 가로(높이 480 미만, 폭이 높이의 1.5배 이상)면 위 막대·아래 버튼 칸도 붙이지 않습니다. 높이만 보면 키보드가 열린 세로 화면까지 걸립니다. 폭이 lg 이상이면 넓은 화면 배치가 됩니다.'],
  ['큰 글자 설정', '200% 까지 키워도 높이를 고정해 자르지 않습니다. 320 폭에서도 줄바꿈이 늘 뿐 가로로 밀리지 않습니다.'],
];

export default function MobilePage() {
  return (
    <>
      <PageHeader meta={meta} />

      <Section
        title="규칙"
        description="학습 앱과 메인 사이트에 적용합니다. 백오피스는 넓은 화면(1024 이상)이 기준이고, 태블릿 폭(768)에서 겹치거나 가로로 밀리지만 않으면 됩니다."
      >
        <dl className="divide-y divide-border rounded-xl border border-border bg-surface px-5">
          {RULES.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-3 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-4">
              <dt className="text-label font-semibold">{k}</dt>
              <dd className="text-[15px] leading-[24px] text-text-muted">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="부품은 놓인 칸의 너비로" description="화면 너비가 아니라 부품을 감싼 칸의 너비를 봅니다. 휴대폰 화면에서도, 넓은 화면의 옆 패널에서도 같은 부품이 알맞게 바뀝니다.">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<div className="@container">\n  {/* DOM 은 [취소, 확인] — 넓으면 가로로 취소 왼쪽·확인 오른쪽(읽는 순서 = Tab 순서), 좁으면 확인이 위로 */}\n  {/* 좁을 때 Tab 순서까지 위→아래로 맞추려면 Dialog 처럼 칸 모양에 따라 DOM 순서를 바꾼다(orderDialogActions) */}\n  <div className="flex flex-col-reverse gap-2 @sm:flex-row">\n    <Button variant="secondary">취소</Button>\n    <Button variant="primary">확인</Button>\n  </div>\n</div>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `ViewThatFits(in: .horizontal) {\n  HStack(spacing: TenseigoSpace.s2) { cancel; confirm }\n  VStack(spacing: TenseigoSpace.s2) { confirm; cancel }\n}` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `BoxWithConstraints {\n  if (maxWidth >= 384.dp) Row(horizontalArrangement = Arrangement.spacedBy(TenseigoSpace.s2)) { Cancel(); Confirm() }\n  else Column(verticalArrangement = Arrangement.spacedBy(TenseigoSpace.s2)) { Confirm(); Cancel() }\n}` },
          ]}
        />
      </Section>

      <Section title="안전 영역" description="토큰 간격과 안전 영역 중 큰 쪽을 씁니다. 홈 막대가 없는 휴대폰에서도 간격이 0 이 되지 않습니다.">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<div className="sticky bottom-0 px-5 pt-3 pb-[max(var(--space-5),env(safe-area-inset-bottom))]">\n  <Button variant="primary" block>다음</Button>\n</div>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `content\n  .safeAreaInset(edge: .bottom) {\n    TButton("다음") { next() }.padding(TenseigoSpace.s5)\n  }` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `Box(Modifier.windowInsetsPadding(WindowInsets.navigationBars).padding(TenseigoSpace.s5)) {\n  TButton(text = "다음", onPress = { next() })\n}` },
          ]}
        />
      </Section>

      <Section title="화면 높이와 키보드" description="웹은 dvh 와 resizes-content 로, 앱은 플랫폼 기본 키보드 피하기로 같은 결과를 냅니다.">
        <CodeTabs
          items={[
            { id: 'web', label: '웹 (React · Tailwind)', lang: 'tsx', code: `<!-- index.html -->\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content" />\n\n<div className="flex min-h-dvh flex-col">…</div>` },
            { id: 'swift', label: 'SwiftUI', lang: 'swift', code: `// 키보드는 SwiftUI 가 기본으로 피한다 — 입력칸이 가려지지 않게 ScrollView 안에 둔다\nScrollView { form }.scrollDismissesKeyboard(.interactively)` },
            { id: 'kotlin', label: 'Compose', lang: 'kotlin', code: `Column(Modifier.fillMaxSize().imePadding().verticalScroll(rememberScrollState())) { form }` },
          ]}
        />
      </Section>
    </>
  );
}
