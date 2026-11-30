import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { Card } from '@tenseigo/ui/data-display/Card';
import { Timeline } from '@tenseigo/ui/data-display/Timeline';
import { HISTORY, TEAM } from '../content.ts';
import { PageIntro, Section, SectionTitle, usePageTitle } from '../ui.tsx';

export function About() {
  usePageTitle('소개');
  return (
    <>
      <PageIntro
        eyebrow="소개"
        title="외우다 지친 사람들이 만들었어요"
        description="단어장을 몇 번이고 처음부터 다시 펼쳤던 경험에서 시작했습니다. 말은 장면과 함께 기억된다고 믿고, 그 장면을 하나씩 만들고 있어요."
      />

      <Section>
        <SectionTitle title="함께 만드는 사람들" />
        <ul className="grid gap-4 md:grid-cols-3">
          {TEAM.map((m) => (
            <li key={m.name}>
              <Card className="flex items-center gap-4 p-5">
                <Avatar name={m.name} size="lg" />
                <div className="min-w-0">
                  <p className="text-label font-semibold">{m.name}</p>
                  <p className="text-caption text-text-muted">{m.role}</p>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section>
        <SectionTitle title="걸어온 길" />
        <Timeline label="연혁" items={HISTORY} />
      </Section>
    </>
  );
}
