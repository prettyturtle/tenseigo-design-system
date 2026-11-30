import { Button } from '@tenseigo/ui/actions/Button';
import { StickerBook, StickerSlot, type Sticker } from '@tenseigo/ui/learning/StickerBook';
import contract from '@tenseigo/ui/learning/StickerBook.contract.json';
import { SchoolStamp } from '@tenseigo/ui/stamps/SchoolStamp';
import { SeasonStamp } from '@tenseigo/ui/stamps/SeasonStamp';
import { useState } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'StickerBook',
  category: 'learning',
  order: 31,
  description: '스티커 수첩. 받은 스티커는 그림과 이름, 못 받은 스티커는 실루엣과 안내로 보입니다. 계절 스티커는 칸 모서리에 연도 도장이 찍히고, 방금 받은 스티커에는 점(Badge dot)이 붙습니다.',
  status: 'beta',
};

// 실제 스티커 그림은 쓰는 앱이 넘긴다. 여기서는 인물 그림과 도장으로 만든 작은 견본만 쓴다
const base: Sticker[] = [
  { id: 'first-tame', name: '사쿠라와 처음 반말', art: asset('/characters/sakura.png'), earned: true },
  { id: 'hanamaru-100', name: '하나마루 백 송이', art: <SchoolStamp kind="taihenYokudekimashita" animate={false} decorative className="size-full" />, earned: true },
  { id: 'tanabata', name: '2027년 칠석', art: <SeasonStamp kind="hanabi" animate={false} decorative className="size-full" />, earned: true, year: 2027, season: 'summer' },
  { id: 'senpai', name: '다이치 선배와 첫 만남', art: asset('/characters/daichi.png'), earned: false, hint: '부활동 견학에서 만나요' },
  { id: 'week-1', name: '첫 주 개근', art: <SchoolStamp kind="ganbarimashita" animate={false} decorative className="size-full" />, earned: false, hint: '7일 연속 등교하면 받아요' },
  { id: 'momiji', name: '2027년 단풍놀이', art: <SeasonStamp kind="momiji" animate={false} decorative className="size-full" />, earned: false, hint: '가을 계절 장면에서 받아요', year: 2027, season: 'autumn' },
];

function Book() {
  const [got, setGot] = useState(false);
  const [opened, setOpened] = useState('');
  const stickers = base.map((s) => (s.id === 'senpai' ? { ...s, earned: got, isNew: got } : s));
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <StickerBook stickers={stickers} onSelect={(id) => setOpened(`${stickers.find((s) => s.id === id)?.name ?? ''} 상세`)} />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" size="sm" aria-pressed={got} onClick={() => setGot(!got)}>
          다이치 스티커 받기
        </Button>
        <span aria-live="polite" className="text-caption text-text-muted">
          {opened}
        </span>
      </div>
    </div>
  );
}

export default function StickerBookPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { StickerBook, StickerSlot } from '@tenseigo/ui/learning/StickerBook';" />

      <Section title="예제">
        <Example
          description="「다이치 스티커 받기」를 누르면 실루엣 위로 그림이 톡 튀어나오고 점이 붙습니다. 칸 크기는 그대로입니다. 그림이 주소면 같은 그림의 윤곽이 실루엣이 되고(CharacterCard 와 같은 방법), 직접 그린 그림이면 못 받은 칸은 점선 빈 칸입니다."
          code={{
            web: `<StickerBook
  stickers={[
    { id: 'first-tame', name: '사쿠라와 처음 반말', art: '/stickers/first-tame.png', earned: true },
    { id: 'tanabata', name: '2027년 칠석', art: '/stickers/tanabata.png', earned: true, year: 2027, season: 'summer', isNew: true },
    { id: 'week-1', name: '첫 주 개근', art: '/stickers/week-1.png', earned: false, hint: '7일 연속 등교하면 받아요' },
  ]}
  onSelect={openSticker}
/>`,
            swift: `TStickerBook(stickers: [
  TSticker(id: "first-tame", name: "사쿠라와 처음 반말", art: URL(string: "/stickers/first-tame.png"), earned: true),
  TSticker(id: "tanabata", name: "2027년 칠석", art: URL(string: "/stickers/tanabata.png"), earned: true, year: 2027, season: .summer, isNew: true),
  TSticker(id: "week-1", name: "첫 주 개근", art: URL(string: "/stickers/week-1.png"), earned: false, hint: "7일 연속 등교하면 받아요"),
]) { id in openSticker(id) }`,
            kotlin: `TStickerBook(
  stickers = listOf(
    TSticker(id = "first-tame", name = "사쿠라와 처음 반말", art = "/stickers/first-tame.png", earned = true),
    TSticker(id = "tanabata", name = "2027년 칠석", art = "/stickers/tanabata.png", earned = true, year = 2027, season = Season.Summer, isNew = true),
    TSticker(id = "week-1", name = "첫 주 개근", art = "/stickers/week-1.png", earned = false, hint = "7일 연속 등교하면 받아요"),
  ),
  onSelect = { id -> openSticker(id) },
)`,
          }}
        >
          <Book />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={4}>
          <Variant label="못 받음" note="실루엣 · 자물쇠 · 안내">
            <StickerSlot name="다이치 선배와 첫 만남" art={asset('/characters/daichi.png')} earned={false} hint="부활동 견학에서 만나요" />
          </Variant>
          <Variant label="받음" note="그림 · 이름">
            <StickerSlot name="사쿠라와 처음 반말" art={asset('/characters/sakura.png')} earned />
          </Variant>
          <Variant label="계절 · 새 스티커" note="year · season · isNew">
            <StickerSlot name="2027년 칠석" art={<SeasonStamp kind="hanabi" animate={false} decorative className="size-full" />} earned year={2027} season="summer" isNew />
          </Variant>
          <Variant label="못 받음 · 직접 그린 그림" note="점선 빈 칸">
            <StickerSlot name="첫 주 개근" art={<SchoolStamp kind="ganbarimashita" animate={false} decorative className="size-full" />} earned={false} hint="7일 연속 등교하면 받아요" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '목록은 「스티커 수첩, 6개 중 3개」처럼 받은 수를 함께 읽습니다.',
            '못 받은 칸은 누를 수 없고(aria-disabled), 「아직 못 받은 스티커, 안내」로 읽습니다. 색만이 아니라 자물쇠로도 알립니다.',
            '그림과 연도 도장은 장식입니다. 연도와 「새 스티커」는 읽는 이름에 들어 있습니다.',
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
