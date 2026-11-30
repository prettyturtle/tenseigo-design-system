import { Button } from '@tenseigo/ui/actions/Button';
import { check, hanamaru, maru, Stamp } from '@tenseigo/ui/learning/Stamp';
import { FeatureCard } from '@tenseigo/ui/marketing/FeatureCard';
import contract from '@tenseigo/ui/marketing/FeatureCard.contract.json';
import { Ear, Leaf, Stamp as StampIcon } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'FeatureCard',
  category: 'marketing',
  order: 2,
  description: '기능 소개 카드 — 아이콘 · 제목 · 설명 · 아래 그림 자리. 나란히 두면 화면에 들어올 때 차례로 떠오릅니다. 마우스를 올려 살짝 뜨는 것은 웹 장식입니다.',
  status: 'beta',
};

const SEASONS = [
  { ja: '花見', ko: '4월' },
  { ja: '夏祭り', ko: '8월' },
  { ja: '紅葉', ko: '11월' },
  { ja: 'お正月', ko: '1월' },
];

/** 카드가 떠오르고 도장이 찍히는 것은 한 번뿐이라, 지나간 뒤에도 다시 볼 수 있게 key 를 바꿔 처음부터 */
function Cards() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex flex-col items-center gap-5">
      <div key={round} className="grid w-full gap-5 md:grid-cols-3">
        <FeatureCard
          index={0}
          icon={Ear}
          title="듣기부터 시작해요"
          description="아기가 말을 배우듯 먼저 듣고 반응합니다. 글자는 필요할 때만 꺼내 보고, 후리가나와 한국어 발음이 받쳐 줘요."
          art={<span className="pron">[잇쇼니 카에로-]</span>}
        />
        <FeatureCard
          index={1}
          icon={StampIcon}
          title="일본 학교식으로 채점해요"
          description="맞으면 빨간 ○, 틀리면 조용한 ✓, 다 맞으면 하나마루. 틀려도 겁주지 않고 왜 그런지 다시 들려줘요."
          art={
            <>
              <Stamp stamp={maru} size={44} delay={300} />
              <Stamp stamp={check} size={44} delay={480} />
              <Stamp stamp={hanamaru} size={44} delay={660} />
            </>
          }
        />
        <FeatureCard
          index={2}
          icon={Leaf}
          title="진짜 일본의 1년을 지나요"
          description="달력이 넘어가면 이야기도 계절을 따라가요. 4월엔 꽃구경, 8월엔 여름 축제, 11월엔 단풍, 1월엔 설날."
          art={
            <div className="grid w-full grid-cols-4 gap-2">
              {SEASONS.map((s) => (
                <span key={s.ja} className="rounded-md bg-surface px-1 py-2 text-center shadow-[inset_0_0_0_1px_var(--color-border)]">
                  <span className="jp block text-caption font-semibold text-text">{s.ja}</span>
                  <span className="block text-caption text-text-subtle">{s.ko}</span>
                </span>
              ))}
            </div>
          }
        />
      </div>
      <Button size="sm" variant="secondary" onClick={() => setRound((n) => n + 1)}>
        다시 보기
      </Button>
    </div>
  );
}

export default function FeatureCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FeatureCard } from '@tenseigo/ui/marketing/FeatureCard';" />

      <Section title="예제">
        <Example
          align="stretch"
          description="화면에 들어오면 카드가 차례로 떠오르고 도장이 찍힙니다. 「다시 보기」를 누르면 처음부터 다시 봅니다."
          code={{
            web: `<FeatureCard
  index={1}
  icon={Stamp}
  title="일본 학교식으로 채점해요"
  description="맞으면 빨간 ○, 틀리면 조용한 ✓ …"
  art={<><Stamp stamp={maru} size={44} /><Stamp stamp={check} size={44} /><Stamp stamp={hanamaru} size={44} /></>}
/>`,
            swift: `TFeatureCard(
  icon: TIcon.stamp,
  title: "일본 학교식으로 채점해요",
  description: "맞으면 빨간 ○, 틀리면 조용한 ✓ …",
  art: {
    HStack {
      TStamp(stamp: .maru, size: 44)
      TStamp(stamp: .check, size: 44)
      TStamp(stamp: .hanamaru, size: 44)
    }
  },
  index: 1
)`,
            kotlin: `TFeatureCard(
  icon = TIcons.Stamp,
  title = "일본 학교식으로 채점해요",
  description = "맞으면 빨간 ○, 틀리면 조용한 ✓ …",
  art = {
    Row {
      TStamp(stamp = TStamps.Maru, size = 44.dp)
      TStamp(stamp = TStamps.Check, size = 44.dp)
      TStamp(stamp = TStamps.Hanamaru, size = 44.dp)
    }
  },
  index = 1,
)`,
          }}
        >
          <Cards />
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
