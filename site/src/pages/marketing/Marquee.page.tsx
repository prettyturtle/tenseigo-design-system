import { Tag } from '@tenseigo/ui/data-display/Tag';
import { Marquee } from '@tenseigo/ui/marketing/Marquee';
import contract from '@tenseigo/ui/marketing/Marquee.contract.json';
import { Testimonial } from '@tenseigo/ui/marketing/Testimonial';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Marquee',
  category: 'marketing',
  order: 13,
  description: '옆으로 끝없이 흐르는 띠 — 후기나 낱말을 늘어놓습니다. 마우스를 올리거나 포커스가 오면 멈추고 멈춤 버튼도 있습니다. 동작 줄이기에서는 흐르지 않습니다. 화면 속 후기는 가상의 예시입니다.',
  status: 'beta',
};

const WORDS = ['おはよう', 'ありがとう', 'いただきます', 'お疲れさま', 'よろしく', 'またね'];
const REVIEWS = [
  { quote: '아침마다 장면 하나씩, 출근길에 딱 좋아요.', name: '김하늘', meta: '학습 21일째', avatar: '하' },
  { quote: '일본 여행에서 주문을 혼자 해냈어요.', name: '박서준', meta: '학습 48일째', avatar: '서' },
  { quote: '인물들이 말을 걸어 줘서 계속 하게 돼요.', name: '이유나', meta: '학습 9일째', avatar: '유' },
];

export default function MarqueePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Marquee } from '@tenseigo/ui/marketing/Marquee';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="낱말 띠"
          description="한 벌의 내용을 넘기면 칸을 채우도록 복사본을 붙여 이음매 없이 흐릅니다. 복사본은 읽어 주지 않고 Tab 으로도 가지 않습니다."
          code={{
            web: `<Marquee label="오늘 배울 인사">
  {words.map((w) => <Tag key={w} tone="accent" lang="ja">{w}</Tag>)}
</Marquee>`,
            swift: `TMarquee(label: "오늘 배울 인사") {
  ForEach(words, id: \\.self) { TTag($0, tone: .accent).environment(\\.locale, Locale(identifier: "ja")) }
}`,
            kotlin: `TMarquee(label = "오늘 배울 인사") {
  words.forEach { TTag(text = it, tone = TTagTone.Accent, locale = Locale.JAPANESE) }
}`,
          }}
        >
          <Marquee label="오늘 배울 인사">
            {WORDS.map((w) => (
              <Tag key={w} tone="accent" lang="ja">
                {w}
              </Tag>
            ))}
          </Marquee>
        </Example>

        <Example
          align="stretch"
          title="후기 띠 — 천천히, 반대쪽으로"
          description="speed 는 초당 움직이는 거리, direction 은 흐르는 쪽입니다. 카드 안 내용을 읽는 동안에는 마우스를 올려 멈출 수 있습니다."
          code={{
            web: `<Marquee label="사용 후기" speed={24} direction="end">
  {reviews.map((r) => <div key={r.name} className="w-80"><Testimonial {...r} /></div>)}
</Marquee>`,
            swift: `// snippet: partial
TMarquee(label: "사용 후기", speed: 24, direction: .end) {
  ForEach(reviews) { TTestimonial($0).frame(width: 320) }
}`,
            kotlin: `TMarquee(label = "사용 후기", speed = 24.dp, direction = TMarqueeDirection.End) {
  reviews.forEach { TTestimonial(it, Modifier.width(320.dp)) }
}`,
          }}
        >
          <Marquee label="사용 후기" speed={24} direction="end">
            {REVIEWS.map((r) => (
              <div key={r.name} className="w-80">
                <Testimonial {...r} />
              </div>
            ))}
          </Marquee>
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '5초 넘게 움직이는 내용이라 멈춤 버튼(「자동 재생 정지」 · 「자동 재생 시작」)을 둡니다. 마우스를 올리거나 안에 포커스가 와도 멈춥니다.',
            '복사본은 aria-hidden 과 inert 라 같은 내용을 두 번 읽거나 두 번 Tab 하지 않습니다.',
            '동작 줄이기에서는 흐르지 않고 한 벌만 놓여 옆으로 굴려 볼 수 있습니다.',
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
