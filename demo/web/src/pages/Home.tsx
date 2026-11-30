import { Button } from '@tenseigo/ui/actions/Button';
import { Card } from '@tenseigo/ui/data-display/Card';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import { CTABand } from '@tenseigo/ui/marketing/CTABand';
import { FeatureCard } from '@tenseigo/ui/marketing/FeatureCard';
import { Hero } from '@tenseigo/ui/marketing/Hero';
import { Testimonial } from '@tenseigo/ui/marketing/Testimonial';
import { HOME_FEATURES, TESTIMONIALS } from '../content.ts';
import { href } from '../paths.ts';
import { Section, SectionTitle, usePageTitle } from '../ui.tsx';

export function Home() {
  usePageTitle();
  return (
    <>
      {/* Hero 는 자체 여백을 가진 칸 — 같은 폭에만 맞춘다 */}
      <div className="mx-auto w-full max-w-6xl">
        <Hero
          eyebrow="봄 · 入学式"
          title={
            <>
              하루 10분, <em>장면으로</em> 배우는 일본어
            </>
          }
          description="교실과 편의점, 동아리방에서 실제로 쓰는 말을 장면째로 익힙니다. 듣고, 따라 말하고, 도장을 모아 보세요."
          actions={
            <>
              <Button size="lg" href={href('pricing')}>
                무료로 시작하기
              </Button>
              <Button size="lg" variant="secondary" href={href('features')}>
                기능 둘러보기
              </Button>
            </>
          }
          trust={['카드 등록 없이 시작', '언제든 그만두기']}
          visual={
            <Card className="p-6">
              <p className="text-caption text-text-muted">오늘의 한 문장</p>
              <p className="mt-3 text-headline jp" lang="ja">
                <RubyText pron="[오츠카레사마데스]">{'お{疲|つか}れ{様|さま}です'}</RubyText>
              </p>
              <p className="mt-3 text-body text-text-muted">수고하셨습니다 — 동아리가 끝나고 선배에게</p>
            </Card>
          }
        />
      </div>

      <Section>
        <SectionTitle title="외우지 말고, 장면 속에서" description="같은 문장도 어디서 누구에게 하느냐에 따라 달라집니다. Tenseigo 는 그 차이를 장면으로 보여 줍니다." />
        <div className="grid gap-4 md:grid-cols-3">
          {HOME_FEATURES.map((f, i) => (
            <FeatureCard key={f.title} index={i} icon={f.icon} title={f.title} description={f.description} />
          ))}
        </div>
      </Section>

      <Section>
        <SectionTitle title="먼저 해 본 사람들" />
        <div className="grid gap-4 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Testimonial key={t.name} {...t} />
          ))}
        </div>
      </Section>

      <Section>
        <CTABand
          title="오늘 첫 장면을 열어 보세요"
          description="무료 요금제로 하루 장면 하나를 기간 제한 없이 공부할 수 있어요."
          actions={<Button href={href('pricing')}>요금제 보기</Button>}
        />
      </Section>
    </>
  );
}
