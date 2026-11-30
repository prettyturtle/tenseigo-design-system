import { Link } from '@tenseigo/ui/actions/Link';
import { FAQ, type FAQItem } from '@tenseigo/ui/marketing/FAQ';
import contract from '@tenseigo/ui/marketing/FAQ.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'FAQ',
  category: 'marketing',
  order: 4,
  description: '자주 묻는 질문 — 가운데 제목과 data-display/Accordion. 여러 질문을 동시에 열 수 있고, 열린 상태는 부모가 가질 수 있습니다.',
  status: 'beta',
};

const ITEMS: FAQItem[] = [
  { id: 'kana', question: '히라가나를 몰라도 시작할 수 있나요?', answer: '네. 처음에는 듣고 고르기만 합니다. 글자는 "글자로 보기"를 눌렀을 때만 나오고, 후리가나와 한국어 발음이 함께 붙어 있어요.' },
  { id: 'time', question: '하루에 얼마나 해야 하나요?', answer: '하루 6분, 한 장면이면 충분해요. 장면 하나가 하루치 이야기라 끊지 않고 끝까지 듣는 편이 좋습니다.' },
  { id: 'free', question: '무료로는 어디까지 할 수 있나요?', answer: '아기 때부터 중학교 1학년 1학기까지 무료예요. 부활동 갈림길과 선배에게 처음 존댓말을 쓰는 장면까지 볼 수 있습니다.' },
  { id: 'yearly', question: '연간 결제는 언제든 취소할 수 있나요?', answer: '다음 결제일 전까지 언제든 해지할 수 있고, 남은 기간 동안은 계속 쓸 수 있어요.' },
  { id: 'device', question: '휴대폰과 컴퓨터에서 이어서 할 수 있나요?', answer: '같은 계정으로 로그인하면 iOS · Android · 웹 어디서든 마지막 장면부터 이어집니다.' },
];

export default function FAQPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FAQ } from '@tenseigo/ui/marketing/FAQ';" />

      <Section title="예제">
        <Example
          align="stretch"
          code={{
            web: `<FAQ
  items={[{ id: 'kana', question: '히라가나를 몰라도 시작할 수 있나요?', answer: '…' }, …]}
  defaultValue={['kana']}
  footer={<>더 궁금한 점은 <Link href="#">문의하기</Link></>}
/>`,
            swift: `TFAQ(
  items: [TFAQItem(id: "kana", question: "히라가나를 몰라도 시작할 수 있나요?", answer: "…"), …],
  defaultValue: ["kana"],
  footer: { HStack(spacing: 0) { Text("더 궁금한 점은 "); TLink("문의하기", href: "#") } }
)`,
            kotlin: `TFAQ(
  items = listOf(TFAQItem(id = "kana", question = "히라가나를 몰라도 시작할 수 있나요?", answer = "…"), …),
  defaultValue = listOf("kana"),
  footer = { Row { Text("더 궁금한 점은 "); TLink(text = "문의하기", href = "#") } },
)`,
          }}
        >
          <FAQ
            items={ITEMS}
            defaultValue={['kana']}
            description="처음 시작할 때 많이 묻는 것들이에요."
            footer={
              <>
                더 궁금한 점은 <Link href="#faq">문의하기</Link>
              </>
            }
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
