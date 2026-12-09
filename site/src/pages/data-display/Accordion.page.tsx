import { Button } from '@tenseigo/ui/actions/Button';
import { Accordion, Collapsible, type AccordionItem } from '@tenseigo/ui/data-display/Accordion';
import { Card } from '@tenseigo/ui/data-display/Card';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import contract from '@tenseigo/ui/data-display/Accordion.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Accordion',
  category: 'data-display',
  order: 5,
  description: '펼쳐 보는 묶음 (자주 묻는 질문, 설정 설명). 열 때 높이가 gentle 스프링으로 자라고 화살표가 snappy 로 돕니다.',
  status: 'stable',
};

const FAQ: AccordionItem[] = [
  { id: 'kana', title: '히라가나를 몰라도 시작할 수 있나요?', content: '네. 첫 학기는 한자 위에 후리가나가 붙고, 아래에 한국어 발음 줄도 보여요. 익숙해지면 설정에서 하나씩 끌 수 있어요.' },
  { id: 'time', title: '하루에 얼마나 공부해야 하나요?', content: '장면 하나가 5분 남짓이에요. 목표는 하루 5 · 15 · 30분 중에서 고르고, 언제든 바꿀 수 있어요.' },
  { id: 'offline', title: '인터넷이 없어도 되나요?', content: '받아 둔 장면은 비행기 안에서도 들을 수 있어요. 말하기 채점만 연결이 필요해요.' },
  { id: 'locked', title: '3학기 장면은 언제 열리나요?', content: '2학기를 마치면 열려요.', disabled: true },
];

function CollapsibleDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex w-full flex-col items-start gap-1">
      <Button variant="ghost" size="sm" aria-expanded={open} aria-controls="collapsible-demo" onClick={() => setOpen(!open)}>
        {open ? '접기' : '보기'}
      </Button>
      <Collapsible id="collapsible-demo" open={open} contentClassName="pb-3">
        받아 둔 장면은 비행기 안에서도 들을 수 있어요. 말하기 채점만 연결이 필요해요.
      </Collapsible>
    </div>
  );
}

export default function AccordionPage() {
  const [open, setOpen] = useState<string[]>(['kana']);
  return (
    <>
      <PageHeader meta={meta} importLine="import { Accordion } from '@tenseigo/ui/data-display/Accordion';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="자주 묻는 질문 — 하나만 열기"
          description="다른 항목을 열면 열려 있던 것이 닫힙니다. 닫힌 내용은 읽기·포커스에서 빠집니다(inert)."
          code={{
            web: `const [open, setOpen] = useState(['kana']);
<Accordion items={faq} value={open} onValueChange={setOpen} />`,
            swift: `@State private var open = ["kana"]

TAccordion(items: faq, value: $open)`,
            kotlin: `var open by remember { mutableStateOf(listOf("kana")) }

TAccordion(items = faq, value = open, onValueChange = { open = it })`,
          }}
        >
          <Accordion items={FAQ} value={open} onValueChange={setOpen} />
        </Example>
      </Section>

      <Section title="면 안에 넣기 (flush)">
        <Example
          align="stretch"
          title="옆 목록 — 단계마다 묶은 학기"
          description="Card padding=&quot;none&quot; 안에서 쓰면 제목은 안쪽 여백 16을 두고, 내용은 여백 없이 목록이 가장자리까지 닿습니다. 고른 줄의 바탕도 끝까지 칠해집니다. 백오피스 학기 · 장면 화면의 왼쪽 목록이 이 모양입니다."
          code={{
            web: `<Card padding="none">
  <Accordion variant="flush" type="multiple" defaultValue={['middle']} items={[
    { id: 'middle', title: '중학교 · 9', content: (
      <List variant="plain">
        <ListItem href="?term=m1-1" selected title="중학교 1학년 1학기" description="배포 1 / 9" />
      </List>
    ) },
  ]} />
</Card>`,
            swift: `TCard(padding: .none) {
  TAccordion(items: stages, value: $open, variant: .flush)
}`,
            kotlin: `TCard(padding = CardPadding.None) {
  TAccordion(items = stages, value = open, onValueChange = { open = it }, variant = AccordionVariant.Flush)
}`,
          }}
        >
          <Card padding="none" className="max-w-72">
            <Accordion
              variant="flush"
              type="multiple"
              defaultValue={['middle']}
              items={[
                { id: 'kinder', title: '유치원 · 3', content: <List variant="plain"><ListItem title="유치원 1학기" description="배포 0 / 0 · 비공개" /></List> },
                {
                  id: 'middle',
                  title: '중학교 · 3',
                  content: (
                    <List variant="plain">
                      <ListItem selected title="중학교 1학년 1학기" description="배포 1 / 9 · 공개 예약" />
                      <ListItem title="중학교 1학년 2학기" description="배포 0 / 0 · 비공개" />
                      <ListItem title="중학교 1학년 3학기" description="배포 0 / 0 · 비공개" />
                    </List>
                  ),
                },
                { id: 'high', title: '고등학교 · 9', content: <List variant="plain"><ListItem title="고등학교 1학년 1학기" description="배포 0 / 0 · 비공개" /></List> },
              ]}
            />
          </Card>
        </Example>
      </Section>

      <Section title="제자리 펼침만 (Collapsible)" description="제목 줄 없이 펼치고 접는 칸만 필요할 때 — 약관 동의(Agreement)의 「보기」처럼 여는 단추를 부품이 따로 가질 때 씁니다. 움직임은 Accordion 항목과 같고, 닫힌 내용은 Tab · 읽기에서 빠집니다.">
        <Example
          code={{
            web: `<Button variant="ghost" size="sm" aria-expanded={open} aria-controls="detail" onClick={() => setOpen(!open)}>{open ? '접기' : '보기'}</Button>
<Collapsible id="detail" open={open} contentClassName="pb-3">…</Collapsible>`,
            swift: `TButton(open ? "접기" : "보기", variant: .ghost, size: .sm) { withAnimation(ts.springs.gentle) { open.toggle() } }
if open { Text("…").transition(.opacity) }   // 높이는 부모 VStack 이 자란다`,
            kotlin: `TButton(text = if (open) "접기" else "보기", variant = ButtonVariant.Ghost, size = ButtonSize.Sm, onClick = { open = !open })
AnimatedVisibility(open, enter = expandVertically(Tenseigo.springs.gentle.spec()) + fadeIn(), exit = shrinkVertically() + fadeOut()) { Text("…") }`,
          }}
        >
          <CollapsibleDemo />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="card + multiple" note="항목마다 면 · 여럿 열기">
            <Accordion className="w-full" variant="card" type="multiple" defaultValue={['time']} items={FAQ.slice(0, 3)} />
          </Variant>
          <Variant label="비활성 항목" note="disabled">
            <Accordion className="w-full" items={FAQ.slice(2)} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Accordion.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
