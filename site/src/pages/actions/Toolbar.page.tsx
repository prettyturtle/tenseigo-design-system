import { Button } from '@tenseigo/ui/actions/Button';
import { ButtonGroup } from '@tenseigo/ui/actions/ButtonGroup';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Toolbar } from '@tenseigo/ui/actions/Toolbar';
import contract from '@tenseigo/ui/actions/Toolbar.contract.json';
import { Divider } from '@tenseigo/ui/data-display/Divider';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Slider } from '@tenseigo/ui/inputs/Slider';
import { AlignCenter, AlignLeft, AlignRight, Bold, Code, Italic, Link2, List, ListOrdered, Quote, Redo2, Strikethrough, Underline, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Toolbar',
  category: 'actions',
  order: 23,
  description: '도구 막대. 버튼 · 아이콘 버튼 · 버튼 묶음을 한 줄로 두고 탭 멈춤은 하나, 막대 안은 방향키 · Home · End 로 옮깁니다. 묶음 사이는 Divider 로 나눕니다.',
  status: 'beta',
};

function FormatDemo() {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [align, setAlign] = useState('left');
  return (
    <Toolbar label="글자 서식">
      <IconButton label="되돌리기" icon={Undo2} variant="ghost" onClick={() => toast('되돌리기')} />
      <IconButton label="다시 실행" icon={Redo2} variant="ghost" disabled />
      <Divider orientation="vertical" />
      <IconButton label="굵게" icon={Bold} variant="ghost" pressed={bold} onPressedChange={setBold} />
      <IconButton label="기울임" icon={Italic} variant="ghost" pressed={italic} onPressedChange={setItalic} />
      <IconButton label="밑줄" icon={Underline} variant="ghost" pressed={underline} onPressedChange={setUnderline} />
      <Divider orientation="vertical" />
      <ButtonGroup label="정렬" attached>
        <IconButton label="왼쪽 정렬" icon={AlignLeft} variant="outline" pressed={align === 'left'} onPressedChange={() => setAlign('left')} />
        <IconButton label="가운데 정렬" icon={AlignCenter} variant="outline" pressed={align === 'center'} onPressedChange={() => setAlign('center')} />
        <IconButton label="오른쪽 정렬" icon={AlignRight} variant="outline" pressed={align === 'right'} onPressedChange={() => setAlign('right')} />
      </ButtonGroup>
      <Divider orientation="vertical" />
      <Button variant="ghost" size="sm" leadingIcon={Link2} onClick={() => toast('링크 추가')}>
        링크 추가
      </Button>
    </Toolbar>
  );
}

// 넘침 칸 — 막대에서는 node, 「더 보기」 메뉴에서는 label · icon
const MORE = [
  { value: 'strike', label: '취소선', icon: Strikethrough },
  { value: 'code', label: '코드', icon: Code },
  { value: 'quote', label: '인용', icon: Quote },
  { value: 'bullet', label: '글머리 기호 목록', icon: List },
  { value: 'number', label: '번호 목록', icon: ListOrdered },
];

function OverflowDemo() {
  const [width, setWidth] = useState(420);
  const overflow = MORE.map((m) => ({ ...m, node: <IconButton label={m.label} icon={m.icon} variant="ghost" onClick={() => toast(m.label)} />, onSelect: () => toast(m.label) }));
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="max-w-full rounded-md p-1 shadow-[inset_0_0_0_1px_var(--color-border)]" style={{ width }}>
        <Toolbar label="글자 서식" overflow={overflow}>
          <IconButton label="되돌리기" icon={Undo2} variant="ghost" onClick={() => toast('되돌리기')} />
          <Divider orientation="vertical" />
          <IconButton label="굵게" icon={Bold} variant="ghost" onClick={() => toast('굵게')} />
          <IconButton label="기울임" icon={Italic} variant="ghost" onClick={() => toast('기울임')} />
        </Toolbar>
      </div>
      <Slider label="막대 폭" value={width} onValueChange={setWidth} min={200} max={560} step={8} format={(v) => `${v}px`} className="w-full max-w-xs" />
    </div>
  );
}

export default function ToolbarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Toolbar } from '@tenseigo/ui/actions/Toolbar';" />
      <Section title="예제">
        <Example
          description="Tab 으로 막대에 들어오면 칸 하나에만 멈춥니다. ←→ 로 옮기고(끝에서는 반대쪽 끝으로), Home · End 로 처음 · 끝으로 갑니다. 꺼진 「다시 실행」은 건너뜁니다. 막대를 나갔다 돌아오면 마지막으로 머문 칸에 멈춥니다."
          code={{
            web: `<Toolbar label="글자 서식">
  <IconButton label="되돌리기" icon={Undo2} variant="ghost" />
  <Divider orientation="vertical" />
  <IconButton label="굵게" icon={Bold} variant="ghost" pressed={bold} onPressedChange={setBold} />
  <ButtonGroup label="정렬" attached>…</ButtonGroup>
</Toolbar>`,
            swift: `TToolbar(label: "글자 서식") {
  TIconButton("되돌리기", icon: TIcon.undo, variant: .ghost) { }
  TDivider(orientation: .vertical)
  TIconButton("굵게", icon: TIcon.bold, variant: .ghost, pressed: $bold)
}`,
            kotlin: `TToolbar(label = "글자 서식") {
  TIconButton(label = "되돌리기", icon = TIcons.Undo, variant = TIconButtonVariant.Ghost, onPress = { })
  TDivider(orientation = TOrientation.Vertical)
  TIconButton(label = "굵게", icon = TIcons.Bold, variant = TIconButtonVariant.Ghost, pressed = bold, onPressedChange = { bold = it })
}`,
          }}
        >
          <FormatDemo />
        </Example>
      </Section>
      <Section title="넘침 — 더 보기" description="overflow 에 준 칸은 children 뒤에 이어 그리고, 가로 막대가 좁아지면 뒤에서부터 「더 보기」 메뉴로 옮깁니다(막대는 한 줄이 됩니다). 칸 폭은 화면이 뜬 뒤 막대 밖의 보이지 않는 줄에서 재고, 막대 폭이 바뀌면 다시 셉니다. 서버와 첫 그림은 모든 칸을 한 줄에 두고 넘치는 부분만 가립니다.">
        <Example
          description="막대 폭을 줄여 보세요. 옮겨진 칸은 「더 보기」 에서 고르고, 「더 보기」 도 ←→ 로 오가는 막대의 한 칸입니다."
          code={{
            web: `<Toolbar
  label="글자 서식"
  overflow={[
    { value: 'strike', label: '취소선', icon: Strikethrough, onSelect: strike,
      node: <IconButton label="취소선" icon={Strikethrough} variant="ghost" onClick={strike} /> },
    …
  ]}
>
  <IconButton label="굵게" icon={Bold} variant="ghost" />
</Toolbar>`,
            swift: `TToolbar(label: "글자 서식", overflow: [
  TToolbarItem(value: "strike", label: "취소선", icon: TIcon.strikethrough) { strike() },
]) {
  TIconButton("굵게", icon: TIcon.bold, variant: .ghost) { }
}`,
            kotlin: `TToolbar(
  label = "글자 서식",
  overflow = listOf(TToolbarItem(value = "strike", label = "취소선", icon = TIcons.Strikethrough, onSelect = { strike() })),
) {
  TIconButton(label = "굵게", icon = TIcons.Bold, variant = TIconButtonVariant.Ghost, onPress = { })
}`,
          }}
        >
          <OverflowDemo />
        </Example>
      </Section>
      <Section title="칸 사이" description="gap 의 기본(xs)은 space.1 이라 아이콘 버튼끼리 촘촘합니다. 글자 버튼을 늘어놓는 막대(백오피스 미리보기 조작 줄 등)는 sm(space.2)으로 띄웁니다.">
        <Example
          code={{
            web: `<Toolbar label="미리보기 조작" gap="sm">
  <Button size="sm" variant="ghost">앞 문제</Button>
  <Button size="sm" variant="ghost">다음 문제</Button>
  <Button size="sm" variant="secondary">처음부터</Button>
</Toolbar>`,
            swift: `TToolbar(label: "미리보기 조작", gap: .sm) { … }`,
            kotlin: `TToolbar(label = "미리보기 조작", gap = TToolbarGap.Sm) { … }`,
          }}
        >
          <Toolbar label="미리보기 조작" gap="sm">
            <Button size="sm" variant="ghost">
              앞 문제
            </Button>
            <Button size="sm" variant="ghost">
              다음 문제
            </Button>
            <Button size="sm" variant="secondary">
              처음부터
            </Button>
          </Toolbar>
        </Example>
      </Section>
      <Section title="방향">
        <VariantGrid columns={2}>
          <Variant label="horizontal" note="기본 · ←→">
            <Toolbar label="재생">
              <IconButton label="되돌리기" icon={Undo2} variant="ghost" />
              <IconButton label="다시 실행" icon={Redo2} variant="ghost" />
            </Toolbar>
          </Variant>
          <Variant label="vertical" note="↑↓">
            <Toolbar label="정렬" orientation="vertical">
              <IconButton label="왼쪽 정렬" icon={AlignLeft} variant="ghost" />
              <IconButton label="가운데 정렬" icon={AlignCenter} variant="ghost" />
              <Divider />
              <IconButton label="오른쪽 정렬" icon={AlignRight} variant="ghost" />
            </Toolbar>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            'role="toolbar" 에 이름(label)이 꼭 있어야 합니다. 세로 막대는 aria-orientation="vertical" 을 답니다.',
            '탭 멈춤은 하나뿐이라 막대가 길어도 Tab 한 번에 지나갑니다(WAI-ARIA APG Toolbar). 오른쪽에서 왼쪽으로 쓰는 화면은 ←→ 가 뒤집힙니다.',
            '막대 안의 글자 칸에서는 ←→ 가 글자 사이를 옮기고, 막대에서 연 메뉴 · 목록의 키는 막대가 가로채지 않습니다.',
            '넘침이 있으면 「더 보기」 단추도 막대의 한 칸입니다. 열면 옮겨진 칸이 메뉴 항목(이름 · 아이콘)으로 나오고 ↑↓ 로 고릅니다. 폭을 재는 보이지 않는 줄은 aria-hidden · inert 라 읽지도 Tab 으로 가지도 않습니다.',
            'SwiftUI 막대는 폭에 맞는 모양을 고르느라 칸을 여러 벌 그려 둡니다. 화면을 돌리거나 창 크기를 바꾸면 칸이 스스로 든 상태가 처음으로 돌아가므로, 켜짐 · 고름은 앱의 바인딩(pressed: $bold 같은)으로 넘깁니다.',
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
