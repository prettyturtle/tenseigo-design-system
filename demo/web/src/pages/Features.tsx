import { Button } from '@tenseigo/ui/actions/Button';
import { Card } from '@tenseigo/ui/data-display/Card';
import { RubyText } from '@tenseigo/ui/learning/RubyText';
import { CTABand } from '@tenseigo/ui/marketing/CTABand';
import { FeatureCard } from '@tenseigo/ui/marketing/FeatureCard';
import { Switch } from '@tenseigo/ui/inputs/Switch';
import { useState } from 'react';
import { ALL_FEATURES } from '../content.ts';
import { href } from '../paths.ts';
import { PageIntro, Section, SectionTitle, usePageTitle } from '../ui.tsx';

export function Features() {
  usePageTitle('기능');
  const [reading, setReading] = useState(true);
  return (
    <>
      <PageIntro eyebrow="기능" title="공부가 이어지게 만드는 것들" description="장면 · 목소리 · 도장 · 계절. 하루 10분을 매일 이어 갈 수 있게 필요한 것만 담았습니다." />

      <Section>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ALL_FEATURES.map((f, i) => (
            <FeatureCard key={f.title} index={i} icon={f.icon} title={f.title} description={f.description} />
          ))}
        </div>
      </Section>

      <Section>
        <SectionTitle title="후리가나, 직접 켜고 꺼 보세요" description="처음엔 읽는 법을 보고, 익숙해지면 숨겨서 스스로 읽어 봅니다. 숨겨도 줄 높이가 그대로라 글이 흔들리지 않아요." />
        <Card className="flex flex-col gap-6 p-6">
          <Switch label="후리가나 보기" checked={reading} onCheckedChange={setReading} />
          <p className="text-title jp" lang="ja">
            <RubyText showReading={reading}>{'{先輩|せんぱい}、{明日|あした}の{練習|れんしゅう}は{何時|なんじ}からですか'}</RubyText>
          </p>
          <p className="text-body text-text-muted">선배, 내일 연습은 몇 시부터예요?</p>
        </Card>
      </Section>

      <Section>
        <CTABand tone="surface" title="어떤 요금제가 맞을지 고민되나요?" actions={<Button href={href('pricing')}>요금제 비교하기</Button>} />
      </Section>
    </>
  );
}
