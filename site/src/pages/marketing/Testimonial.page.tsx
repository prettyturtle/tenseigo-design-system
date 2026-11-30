import { hanamaru } from '@tenseigo/ui/learning/Stamp';
import { schoolStamps } from '@tenseigo/ui/stamps/SchoolStamp';
import { sealStamps } from '@tenseigo/ui/stamps/SealStamp';
import { Testimonial } from '@tenseigo/ui/marketing/Testimonial';
import contract from '@tenseigo/ui/marketing/Testimonial.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Testimonial',
  category: 'marketing',
  order: 5,
  description: '사용 후기 카드 — 인용 · 한 글자 얼굴(Avatar) · 이름 · 한 줄, 귀퉁이에 장식 도장. 화면 속 이름과 후기는 모두 가상의 예시입니다.',
  status: 'beta',
};

export default function TestimonialPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Testimonial } from '@tenseigo/ui/marketing/Testimonial';" />

      <Section title="예제">
        <Example
          align="stretch"
          code={{
            web: `<Testimonial
  quote="출퇴근길에 한 장면씩 들었더니 …"
  name="지은"
  meta="직장인 · 학습 94일째"
  avatar="지"
  stamp={hanamaru}
/>`,
            swift: `TTestimonial(
  quote: "출퇴근길에 한 장면씩 들었더니 …",
  name: "지은",
  meta: "직장인 · 학습 94일째",
  avatar: "지",
  stamp: .hanamaru
)`,
            kotlin: `TTestimonial(
  quote = "출퇴근길에 한 장면씩 들었더니 …",
  name = "지은",
  meta = "직장인 · 학습 94일째",
  avatar = "지",
  stamp = TStamps.Hanamaru,
)`,
          }}
        >
          <div className="grid gap-5 md:grid-cols-3">
            <Testimonial quote="출퇴근길에 한 장면씩 들었더니, 일본 여행에서 편의점 점원 말이 처음으로 들렸어요." name="지은" meta="직장인 · 학습 94일째" avatar="지" stamp={hanamaru} />
            <Testimonial quote="틀려도 빨간 X 가 아니라 조용한 체크라서 덜 무서웠어요. 하나마루 받으려고 다시 하게 돼요." name="민호" meta="대학생 · 中学2年 진행 중" avatar="민" stamp={schoolStamps.yokudekimashita} />
            <Testimonial quote="선배한테 존댓말 쓰는 장면에서 진짜 긴장했어요. 교과서로는 못 느끼는 감각이에요." name="Sora" meta="워홀 준비 · 학습 41일째" avatar="空" stamp={sealStamps.goukaku} />
          </div>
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
