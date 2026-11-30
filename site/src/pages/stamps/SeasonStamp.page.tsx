import { seasonStamps } from '@tenseigo/ui/stamps/SeasonStamp';
import contract from '@tenseigo/ui/stamps/SeasonStamp.contract.json';
import { ContractPanel, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { FamilyDemo, SizeToneGrid } from './StampKit.tsx';

export const meta: PageMeta = {
  title: 'SeasonStamp',
  category: 'stamps',
  order: 5,
  description: '계절 도장 — 봄 벚꽃 · 여름 불꽃놀이 · 가을 단풍 · 겨울 눈 결정. 계절 이벤트를 끝냈을 때와 스탬프 랠리 칸에 씁니다. 기본 색은 그 계절의 고정색이라 넷을 나란히 둬도 각자 제 색입니다.',
  status: 'beta',
};

export default function SeasonStampPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SeasonStamp, seasonStamps } from '@tenseigo/ui/stamps/SeasonStamp';" />

      <Section title="예제" description="각 도장은 그 계절 고정색(color.season.*)이라 위 막대의 계절과 무관합니다. tone 을 accent 로 주면 지금 계절 색을 따릅니다. 불꽃놀이는 줄기들이 거의 동시에 터지듯 그어집니다.">
        <FamilyDemo
          stamps={Object.values(seasonStamps)}
          code={{
            web: `<SeasonStamp kind="sakura" />   // 4월 お花見
<SeasonStamp kind="hanabi" />   // 8월 夏祭り
<SeasonStamp kind="momiji" />   // 11월 紅葉狩り
<SeasonStamp kind="yuki" />     // 1월 お正月 · 눈

// 이벤트 색과 무관하게 붉은 잉크로
<SeasonStamp kind="sakura" tone="correct" />`,
            swift: `TSeasonStamp(kind: .sakura)   // 4월 お花見
TSeasonStamp(kind: .hanabi)   // 8월 夏祭り
TSeasonStamp(kind: .momiji)   // 11월 紅葉狩り
TSeasonStamp(kind: .yuki)     // 1월 お正月 · 눈

// 이벤트 색과 무관하게 붉은 잉크로
TSeasonStamp(kind: .sakura, tone: .correct)`,
            kotlin: `TSeasonStamp(kind = TSeasonStampKind.Sakura)   // 4월 お花見
TSeasonStamp(kind = TSeasonStampKind.Hanabi)   // 8월 夏祭り
TSeasonStamp(kind = TSeasonStampKind.Momiji)   // 11월 紅葉狩り
TSeasonStamp(kind = TSeasonStampKind.Yuki)     // 1월 お正月 · 눈

// 이벤트 색과 무관하게 붉은 잉크로
TSeasonStamp(kind = TSeasonStampKind.Sakura, tone = TStampTone.Correct)`,
          }}
        />
      </Section>

      <Section title="크기와 색">
        <SizeToneGrid stamp={seasonStamps.sakura} />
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
