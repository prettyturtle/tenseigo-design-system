import { Button } from '@tenseigo/ui/actions/Button';
import { CharacterCard } from '@tenseigo/ui/learning/CharacterCard';
import contract from '@tenseigo/ui/learning/CharacterCard.contract.json';
import { useRef, useState, type KeyboardEvent } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'CharacterCard',
  category: 'learning',
  order: 14,
  description: '인물 도감 칸. 잠긴 인물은 그림의 실루엣과 "？？？", 해금되면 그림 · 이름 · 인연 하트가 나타납니다. 겹친 층이라 해금해도 칸 크기가 그대로입니다.',
  status: 'stable',
};

function Dex() {
  const [daichi, setDaichi] = useState(false);
  const [opened, setOpened] = useState('');
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <CharacterCard name="사쿠라" nameJa="桜" role="소꿉친구" image={asset('/characters/sakura.png')} unlocked bond={4} onPress={() => setOpened('사쿠라 소개')} />
        <CharacterCard name="켄타" nameJa="健太" role="같은 반" image={asset('/characters/kenta.png')} unlocked bond={2} onPress={() => setOpened('켄타 소개')} />
        <CharacterCard
          name="다이치"
          nameJa="大地"
          role="배구부 2학년"
          image={asset('/characters/daichi.png')}
          unlocked={daichi}
          isNew={daichi}
          bond={1}
          hint="부활동 견학에서 만나요"
          onPress={() => setOpened('다이치 소개')}
        />
        <CharacterCard name="다나카" nameJa="田中" role="담임" image={asset('/characters/tanaka.png')} unlocked={false} hint="4월 7일 입학식" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {/* 이름이 바뀌면 버튼 폭이 달라지므로 같은 이름 + aria-pressed 로 켜고 끈다 */}
        <Button variant="secondary" size="sm" aria-pressed={daichi} onClick={() => setDaichi(!daichi)}>
          다이치 해금
        </Button>
        <span aria-live="polite" className="text-caption text-text-muted">
          {opened}
        </span>
      </div>
    </div>
  );
}

const CAST = [
  { name: '사쿠라', nameJa: '桜', role: '소꿉친구', image: asset('/characters/sakura.png') },
  { name: '켄타', nameJa: '健太', role: '같은 반', image: asset('/characters/kenta.png') },
  { name: '다이치', nameJa: '大地', role: '배구부 2학년', image: asset('/characters/daichi.png') },
];

/** 하나 고르기 — 고른 칸에만 Tab 이 서고 ← → 로 옮기며 고른다 (등장인물 앱의 인물 목록) */
function Roster() {
  const [sel, setSel] = useState(0);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (sel + step + CAST.length) % CAST.length;
    setSel(next);
    cards.current[next]?.focus();
  };
  return (
    <div role="group" aria-label="등장인물 고르기" onKeyDown={onKey} className="grid w-full max-w-md grid-cols-3 gap-3">
      {CAST.map((c, i) => (
        <CharacterCard
          key={c.name}
          ref={(el) => {
            cards.current[i] = el;
          }}
          {...c}
          unlocked
          selected={i === sel}
          tabIndex={i === sel ? 0 : -1}
          onPress={() => setSel(i)}
        />
      ))}
    </div>
  );
}

export default function CharacterCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CharacterCard } from '@tenseigo/ui/learning/CharacterCard';" />

      <Section title="예제">
        <Example
          description="'다이치 해금' 을 누르면 실루엣 위로 그림이 톡 튀어나오고 이름 칸이 바뀝니다. 칸 크기와 옆 칸 위치는 그대로입니다. 그림은 image(주소) 하나로, 실루엣은 같은 그림의 윤곽을 글자 색으로 칠한 것입니다."
          code={{
            web: `<CharacterCard
  name="다이치" nameJa="大地" role="배구부 2학년"
  image="/characters/daichi.png"
  unlocked={unlocked} isNew bond={1}
  hint="부활동 견학에서 만나요"
  onPress={openProfile}
/>`,
            swift: `TCharacterCard(
  name: "다이치", nameJa: "大地", role: "배구부 2학년",
  image: URL(string: "/characters/daichi.png"),
  unlocked: unlocked,
  hint: "부활동 견학에서 만나요",
  bond: 1,
) { openProfile() }`,
            kotlin: `TCharacterCard(
  name = "다이치", nameJa = "大地", role = "배구부 2학년",
  image = "/characters/daichi.png",
  unlocked = unlocked,
  hint = "부활동 견학에서 만나요",
  bond = 1, isNew = true,
  onPress = { openProfile() },
)`,
          }}
        >
          <Dex />
        </Example>

        <Example
          title="하나 고르기"
          description="selected 를 주면 고른 칸이 accent 바탕 · 테두리로 바뀌고 켜짐(aria-pressed)으로 읽힙니다. 지금 보고 있는 인물이라는 뜻이면 selectedAs 를 current 로 줍니다. 방향키로 칸을 옮기는 목록은 tabIndex 를 부르는 쪽이 고른 칸에만 0 으로 줍니다."
          code={{
            web: `<div role="group" aria-label="등장인물 고르기" onKeyDown={moveWithArrows}>
  {cast.map((c, i) => (
    <CharacterCard key={c.id} {...c} unlocked selected={i === sel} tabIndex={i === sel ? 0 : -1} onPress={() => setSel(i)} />
  ))}
</div>`,
            swift: `HStack {
  ForEach(cast) { c in
    TCharacterCard(name: c.name, image: c.image, unlocked: true, selected: c.id == sel) { sel = c.id }
  }
}`,
            kotlin: `Row(Modifier.selectableGroup()) {
  cast.forEach { c -> TCharacterCard(name = c.name, image = c.image, unlocked = true, selected = c.id == sel, onPress = { sel = c.id }) }
}`,
          }}
        >
          <Roster />
        </Example>

        <Example
          title="실루엣 모양 — silhouette"
          description="풀린 인물을 잠긴 칸과 같은 윤곽으로만 보여 줍니다. 누를 수 있고 이름도 보이며, 자물쇠와 「？？？」는 없습니다. 등장인물 뷰어의 실루엣 미리보기처럼 잠겼을 때 모습을 확인할 때 씁니다. 윤곽 색은 글자 색(textSubtle)이라 어두운 화면에서도 보입니다."
          code={{
            web: `<CharacterCard name="사쿠라" image="/characters/sakura.png" unlocked silhouette onPress={open} />`,
            swift: `TCharacterCard(name: "사쿠라", image: sakuraURL, unlocked: true, silhouette: true) { open() }`,
            kotlin: `TCharacterCard(name = "사쿠라", image = sakuraUrl, unlocked = true, silhouette = true, onPress = { open() })`,
          }}
        >
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            <CharacterCard name="사쿠라" nameJa="桜" role="소꿉친구" image={asset('/characters/sakura.png')} unlocked silhouette onPress={() => {}} />
            <CharacterCard name="사쿠라" nameJa="桜" role="소꿉친구" image={asset('/characters/sakura.png')} unlocked onPress={() => {}} />
          </div>
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={4}>
          <Variant label="잠김" note="실루엣 · 자물쇠 · 안내">
            <CharacterCard name="다나카" image={asset('/characters/tanaka.png')} unlocked={false} hint="4월 7일 입학식" />
          </Variant>
          <Variant label="해금" note="그림 · 이름 · 하트">
            <CharacterCard name="사쿠라" nameJa="桜" role="소꿉친구" image={asset('/characters/sakura.png')} unlocked bond={4} />
          </Variant>
          <Variant label="새 인물" note="isNew — Badge">
            <CharacterCard name="켄타" nameJa="健太" role="같은 반" image={asset('/characters/kenta.png')} unlocked isNew bond={0} />
          </Variant>
          <Variant label="하트 없음" note="bond 생략">
            <CharacterCard name="다이치" nameJa="大地" role="배구부 2학년" image={asset('/characters/daichi.png')} unlocked />
          </Variant>
          <Variant label="고름" note="selected">
            <CharacterCard name="사쿠라" nameJa="桜" role="소꿉친구" image={asset('/characters/sakura.png')} unlocked selected />
          </Variant>
          <Variant label="받는 중" note="loading — 그림 칸 Skeleton">
            <CharacterCard name="켄타" nameJa="健太" role="같은 반" image={asset('/characters/kenta.png')} unlocked loading />
          </Variant>
          <Variant label="그림 못 받음" note="대체 아이콘 (Image 와 같음)">
            <CharacterCard name="켄타" nameJa="健太" role="같은 반" image={asset('/characters/__missing__.png')} unlocked />
          </Variant>
        </VariantGrid>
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
