import { Button } from '@tenseigo/ui/actions/Button';
import { sealStamps } from '@tenseigo/ui/stamps/SealStamp';
import { seasonStamps } from '@tenseigo/ui/stamps/SeasonStamp';
import { rallyStamps, StampRally, type StampRallySlot } from '@tenseigo/ui/stamps/StampRally';
import contract from '@tenseigo/ui/stamps/StampRally.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { FamilyDemo } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'StampRally',
  category: 'stamps',
  order: 6,
  description: '스탬프 랠리 카드 — 계절 이벤트·명소·첫 경험 도장을 칸마다 모으고, 진행 막대(Progress)가 차고, 다 모으면 하나마루가 찍힙니다. 명소 도장(후지산 · 도리이)도 여기 있습니다.',
  status: 'beta',
};

const SLOTS: Omit<StampRallySlot, 'collected'>[] = [
  { stamp: seasonStamps.sakura, label: '봄 · お花見' },
  { stamp: rallyStamps.torii, label: '첫 참배' },
  { stamp: seasonStamps.hanabi, label: '여름 · 夏祭り' },
  { stamp: rallyStamps.fuji, label: '후지산 등산' },
  { stamp: seasonStamps.momiji, label: '가을 · 紅葉' },
  { stamp: sealStamps.goukaku, label: '고교 입시' },
  { stamp: seasonStamps.yuki, label: '겨울 · お正月' },
  { stamp: sealStamps.hatsu, label: '첫 출근' },
];

function RallyDemo() {
  const [n, setN] = useState(3);
  const [latest, setLatest] = useState<number | undefined>(undefined);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          size="sm"
          disabled={n >= SLOTS.length}
          onClick={() => {
            setLatest(n);
            setN(n + 1);
          }}
        >
          도장 받기
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setLatest(undefined);
            setN(0);
          }}
        >
          처음부터
        </Button>
      </div>
      <StampRally
        className="max-w-2xl"
        title="一年スタンプラリー"
        description="일본의 1년을 살며 모으는 도장 8개 · 다 모으면 하나마루"
        slots={SLOTS.map((s, i) => ({ ...s, collected: i < n }))}
        latest={latest}
      />
    </div>
  );
}

export default function StampRallyPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { StampRally, rallyStamps } from '@tenseigo/ui/stamps/StampRally';" />

      <Section title="예제">
        <Example
          description="도장 받기를 누르면 다음 칸이 찍히고 막대(Progress)가 gentle 스프링으로 찹니다. 빈 칸은 점선 동그라미로 자리를 지켜 칸 크기가 바뀌지 않습니다. 카드 폭에 따라 3 · 4 · 5 · 6 열."
          code={{
            web: `<StampRally
  title="一年スタンプラリー"
  description="다 모으면 하나마루"
  slots={[{ stamp: seasonStamps.sakura, label: '봄 · お花見', collected: true }, …]}
  latest={justCollected}
/>`,
            swift: `TStampRally(
  title: "一年スタンプラリー",
  description: "다 모으면 하나마루",
  slots: [TStampRallySlot(stamp: .sakura, label: "봄 · お花見", collected: true), …],
  latest: justCollected
)`,
            kotlin: `TStampRally(
  title = "一年スタンプラリー",
  description = "다 모으면 하나마루",
  slots = listOf(TStampRallySlot(stamp = TStamps.Sakura, label = "봄 · お花見", collected = true), …),
  latest = justCollected,
)`,
          }}
        >
          <RallyDemo />
        </Example>
      </Section>

      <Section title="명소 도장">
        <FamilyDemo stamps={Object.values(rallyStamps)} code={{
            web: `<Stamp stamp={rallyStamps.fuji} />\n<Stamp stamp={rallyStamps.torii} />`,
            swift: `TStamp(stamp: .fuji)
TStamp(stamp: .torii)`,
            kotlin: `TStamp(stamp = TStamps.Fuji)
TStamp(stamp = TStamps.Torii)`,
          }} />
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
