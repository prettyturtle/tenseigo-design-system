import { Button } from '@tenseigo/ui/actions/Button';
import { ButtonGroup } from '@tenseigo/ui/actions/ButtonGroup';
import contract from '@tenseigo/ui/actions/ButtonGroup.contract.json';
import { ChevronLeft, ChevronRight, LogOut, Save } from 'lucide-react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ButtonGroup',
  category: 'actions',
  order: 3,
  description: '버튼 묶음. 떨어진 묶음 · 붙인 묶음 · 세로 묶음 · 너비 채우기. 버튼 순서는 세 플랫폼 모두 "취소 왼쪽, 확인 오른쪽"입니다.',
  status: 'stable',
};

export default function ButtonGroupPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ButtonGroup } from '@tenseigo/ui/actions/ButtonGroup';" />
      <Section title="예제">
        <Example
          title="대화 상자 아래 — 오른쪽 정렬"
          code={{
            web: `<ButtonGroup align="end">
  <Button variant="secondary">취소</Button>
  <Button>그만두기</Button>
</ButtonGroup>`,
            swift: `TButtonGroup(align: .end) {
  TButton("취소", variant: .secondary) { }
  TButton("그만두기") { }
}`,
            kotlin: `TButtonGroup(align = TButtonGroupAlign.End) {
  TButton(text = "취소", variant = TButtonVariant.Secondary, onPress = { })
  TButton(text = "그만두기", onPress = { })
}`,
          }}
          align="stretch"
        >
          <ButtonGroup align="end">
            <Button variant="secondary">취소</Button>
            <Button>그만두기</Button>
          </ButtonGroup>
        </Example>
        <Example
          title="붙인 묶음 — 도구"
          code={{
            web: `<ButtonGroup attached label="문제 이동">
  <Button variant="secondary" leadingIcon={ChevronLeft}>이전</Button>
  <Button variant="secondary">3 / 10</Button>
  <Button variant="secondary" trailingIcon={ChevronRight}>다음</Button>
</ButtonGroup>`,
            swift: `TButtonGroup(label: "문제 이동", attached: true) {
  TButton("이전", variant: .secondary, leadingIcon: TIcon.chevronLeft) { }
  TButton("3 / 10", variant: .secondary) { }
  TButton("다음", variant: .secondary, trailingIcon: TIcon.chevronRight) { }
}`,
            kotlin: `TButtonGroup(label = "문제 이동", attached = true) {
  TButton(text = "이전", variant = TButtonVariant.Secondary, leadingIcon = TIcons.ChevronLeft, onPress = { })
  TButton(text = "3 / 10", variant = TButtonVariant.Secondary, onPress = { })
  TButton(text = "다음", variant = TButtonVariant.Secondary, trailingIcon = TIcons.ChevronRight, onPress = { })
}`,
          }}
        >
          <ButtonGroup attached label="문제 이동">
            <Button variant="secondary" leadingIcon={ChevronLeft}>
              이전
            </Button>
            <Button variant="secondary">3 / 10</Button>
            <Button variant="secondary" trailingIcon={ChevronRight}>
              다음
            </Button>
          </ButtonGroup>
        </Example>
        <Example
          title="세로 — 선택지가 셋일 때"
          code={{
            web: `<ButtonGroup orientation="vertical" block>
  <Button leadingIcon={Save}>저장하고 나가기</Button>
  <Button variant="secondary" leadingIcon={LogOut}>저장 안 하고 나가기</Button>
  <Button variant="ghost">취소</Button>
</ButtonGroup>`,
            swift: `TButtonGroup(orientation: .vertical, block: true) {
  TButton("저장하고 나가기", leadingIcon: TIcon.save) { }
  TButton("저장 안 하고 나가기", variant: .secondary, leadingIcon: TIcon.logOut) { }
  TButton("취소", variant: .ghost) { }
}`,
            kotlin: `TButtonGroup(orientation = TButtonGroupOrientation.Vertical, block = true) {
  TButton(text = "저장하고 나가기", leadingIcon = TIcons.Save, onPress = { })
  TButton(text = "저장 안 하고 나가기", variant = TButtonVariant.Secondary, leadingIcon = TIcons.LogOut, onPress = { })
  TButton(text = "취소", variant = TButtonVariant.Ghost, onPress = { })
}`,
          }}
        >
          <div className="w-full max-w-xs">
            <ButtonGroup orientation="vertical" block>
              <Button leadingIcon={Save}>저장하고 나가기</Button>
              <Button variant="secondary" leadingIcon={LogOut}>
                저장 안 하고 나가기
              </Button>
              <Button variant="ghost">취소</Button>
            </ButtonGroup>
          </div>
        </Example>
      </Section>
      <Section title="변형">
        <VariantGrid columns={2}>
          <Variant label="spaced" note="간격 space.2">
            <ButtonGroup>
              <Button variant="secondary">나중에</Button>
              <Button>계속하기</Button>
            </ButtonGroup>
          </Variant>
          <Variant label="attached" note="테두리 겹침">
            <ButtonGroup attached>
              <Button variant="secondary">월</Button>
              <Button variant="secondary">주</Button>
              <Button variant="secondary">일</Button>
            </ButtonGroup>
          </Variant>
          <Variant label="block" note="같은 너비로 채움 (모바일 대화 상자)">
            <ButtonGroup block>
              <Button variant="secondary">취소</Button>
              <Button variant="danger">지우기</Button>
            </ButtonGroup>
          </Variant>
          <Variant label="vertical · attached">
            <ButtonGroup orientation="vertical" attached>
              <Button variant="secondary">위로</Button>
              <Button variant="secondary">아래로</Button>
            </ButtonGroup>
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
