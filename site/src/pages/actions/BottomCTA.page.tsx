import { BottomCTA } from '@tenseigo/ui/actions/BottomCTA';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import contract from '@tenseigo/ui/actions/BottomCTA.contract.json';
import type { ReactNode } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'BottomCTA',
  category: 'actions',
  order: 20,
  description: '모바일 화면 아래에 붙는 큰 주요 버튼 칸. 버튼이 폭을 꽉 채우고 홈 표시줄(안전 영역)만큼 아래를 띄웁니다. 버튼 하나, 또는 주요 + 보조 둘을 나란히 · 위아래로 놓습니다.',
  status: 'beta',
};

/** 휴대폰 틀 안에서 굴러가는 본문 — BottomCTA 가 그 칸의 아래에 붙는다 */
function Screen({ children }: { children: ReactNode }) {
  return (
    <DeviceFrame height={496} scroll="none">
      <div data-scroll-region="y" className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col gap-3 p-5">
          <p className="text-headline">학습 목표를 정해 주세요</p>
          {/* 틀보다 길어야 굴려 볼 수 있다 — 붙어 있음과 위쪽 덮임이 굴릴 때만 보인다 */}
          {['하루 5분', '하루 10분', '하루 15분', '하루 20분', '하루 30분', '하루 45분', '하루 60분'].map((s) => (
            <div key={s} className="rounded-md bg-surface px-4 py-3 text-label shadow-[inset_0_0_0_1px_var(--color-border)]">
              {s}
            </div>
          ))}
        </div>
        {children}
      </div>
    </DeviceFrame>
  );
}

export default function BottomCTAPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { BottomCTA } from '@tenseigo/ui/actions/BottomCTA';" />

      <Section title="예제">
        <Example
          title="버튼 하나"
          description="굴러가는 칸의 아래에 붙습니다(sticky). 위쪽은 바탕색으로 서서히 덮여, 지나가는 내용이 칸에 잘려 보이지 않습니다."
          code={{
            web: `<BottomCTA primary={{ label: '다음', onClick: next }} />`,
            swift: `.safeAreaInset(edge: .bottom) {
  TBottomCTA(primary: .init("다음", action: next))
}`,
            kotlin: `Scaffold(bottomBar = {
  TBottomCTA(primary = TBottomCTAAction(text = "다음", onPress = next))
}) { … }`,
          }}
        >
          <Screen>
            <BottomCTA primary={{ label: '다음' }} />
          </Screen>
        </Example>

        <Example
          title="주요 + 보조, 나란히"
          description="보조 버튼이 왼쪽, 주요 버튼이 오른쪽입니다(Dialog 와 같은 순서). 폭이 모자라면 주요 버튼이 위로 감깁니다. 버튼 위에 안내 한 줄을 둘 수 있습니다."
          code={{
            web: `<BottomCTA
  helper="목표는 설정에서 언제든 바꿀 수 있어요"
  secondary={{ label: '나중에', onClick: later }}
  primary={{ label: '시작하기', onClick: start }}
/>`,
            swift: `TBottomCTA(
  helper: "목표는 설정에서 언제든 바꿀 수 있어요",
  primary: .init("시작하기", action: start),
  secondary: .init("나중에", action: later)   // 보이는 자리는 보조 왼쪽 · 주요 오른쪽
)`,
            kotlin: `TBottomCTA(
  helper = "목표는 설정에서 언제든 바꿀 수 있어요",
  secondary = TBottomCTAAction(text = "나중에", onPress = later),
  primary = TBottomCTAAction(text = "시작하기", onPress = start),
)`,
          }}
        >
          <Screen>
            <BottomCTA helper="목표는 설정에서 언제든 바꿀 수 있어요" secondary={{ label: '나중에' }} primary={{ label: '시작하기' }} />
          </Screen>
        </Example>

        <Example
          title="위아래로 쌓기"
          description="layout 을 column 으로 주면 주요 버튼이 위, 보조 버튼이 아래입니다. 보조 버튼을 투명(ghost)으로 바꿔 무게를 낮출 수 있습니다."
          code={{
            web: `<BottomCTA
  layout="column"
  primary={{ label: '저장하고 나가기', onClick: save }}
  secondary={{ label: '저장 안 하고 나가기', variant: 'ghost', onClick: leave }}
/>`,
            swift: `TBottomCTA(
  layout: .column,
  primary: .init("저장하고 나가기", action: save),
  secondary: .init("저장 안 하고 나가기", variant: .ghost, action: leave)
)`,
            kotlin: `TBottomCTA(
  layout = TBottomCTALayout.Column,
  primary = TBottomCTAAction(text = "저장하고 나가기", onPress = save),
  secondary = TBottomCTAAction(text = "저장 안 하고 나가기", variant = TButtonVariant.Ghost, onPress = leave),
)`,
          }}
        >
          <Screen>
            <BottomCTA layout="column" primary={{ label: '저장하고 나가기' }} secondary={{ label: '저장 안 하고 나가기', variant: 'ghost' }} />
          </Screen>
        </Example>

        <Example
          title="기다리는 중"
          description="주요 버튼의 loading 을 켜면 폭은 그대로이고 스피너가 겹칩니다."
          code={{
            web: `<BottomCTA primary={{ label: '저장', loading: true }} />`,
            swift: `TBottomCTA(primary: .init("저장", loading: true, action: save))`,
            kotlin: `TBottomCTA(primary = TBottomCTAAction(text = "저장", loading = true, onPress = save))`,
          }}
        >
          <Screen>
            <BottomCTA primary={{ label: '저장', loading: true }} />
          </Screen>
        </Example>

        <Example
          title="탭 막대 위, 안내는 아래"
          description="aboveTabs 를 켜면 홈 표시줄 여백은 아래 탭 막대(TabBar)가 갖고, 이 칸은 아래 여백을 작게 줄입니다. 자리가 좁으면 size 를 md 로, 안내 줄은 helperPlacement 로 버튼 아래에 둘 수 있습니다."
          code={{
            web: `<BottomCTA
  aboveTabs
  size="md"
  helper="오늘 학습은 3분 남았어요"
  helperPlacement="below"
  primary={{ label: '이어서 하기', onClick: resume }}
/>
<TabBar … />`,
            swift: `// snippet: partial
VStack(spacing: 0) {
  TBottomCTA(size: .md, helper: "오늘 학습은 3분 남았어요", helperPlacement: .below, aboveTabs: true,
             primary: .init("이어서 하기", action: resume))
  TTabBar(…)
}`,
            kotlin: `Column {
  TBottomCTA(size = TButtonSize.Md, helper = "오늘 학습은 3분 남았어요", helperPlacement = THelperPlacement.Below, aboveTabs = true,
             primary = TBottomCTAAction(text = "이어서 하기", onPress = resume))
  TTabBar(…)
}`,
          }}
        >
          <Screen>
            <BottomCTA aboveTabs size="md" helper="오늘 학습은 3분 남았어요" helperPlacement="below" primary={{ label: '이어서 하기' }} />
          </Screen>
        </Example>

        <Example
          title="이미 붙어 있는 칸 안에 (static)"
          description="시트 아래처럼 부모가 이미 붙어 있으면 position 을 static 으로 줍니다. 칸이 다시 붙지 않고, 바탕색과 위쪽 그러데이션도 그리지 않아 부모의 바탕이 그대로 보입니다."
          code={{
            web: `<div className="sticky bottom-0 bg-surface">
  <BottomCTA position="static" primary={{ label: '확인', onClick: close }} />
</div>`,
            swift: `TBottomCTA(position: .static, primary: .init("확인", action: close))`,
            kotlin: `TBottomCTA(position = TBottomCTAPosition.Static, primary = TBottomCTAAction(text = "확인", onPress = close))`,
          }}
        >
          <div className="w-full max-w-(--sheet-max-width) rounded-lg bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]">
            <p className="px-5 pt-5 text-label text-text-muted">시트 아래 칸처럼, 부모가 바탕과 자리를 가진 경우</p>
            <BottomCTA position="static" primary={{ label: '확인' }} />
          </div>
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            'Tab 순서는 보이는 순서와 같습니다(가로: 보조 → 주요). 버튼 높이는 52 이상이라 누르는 영역 44 를 넘습니다.',
            '화면에 붙는 칸이므로, 뒤로 초점이 숨지 않게 화면이 scroll-padding 을 칸 높이만큼 줍니다(DESIGN.md 6장 「화면 높이」).',
            '키보드가 열렸을 때나 휴대폰을 가로로 돌렸을 때 붙이지 않는 판정은 화면(앱)이 합니다. 그때는 position 을 바꾸거나 칸을 본문 흐름에 둡니다.',
            'SwiftUI 는 키보드가 뜨면 칸이 키보드 위로 올라오고, 아래 여백이 space.3(탭 위와 같음)으로 바뀌어 버튼이 키보드에 붙지 않습니다.',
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
