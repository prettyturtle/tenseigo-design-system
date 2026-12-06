import { Button } from '@tenseigo/ui/actions/Button';
import { WordTile, type WordTileState } from '@tenseigo/ui/learning/WordTile';
import contract from '@tenseigo/ui/learning/WordTile.contract.json';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { SENTENCE_CODE, SentenceDemo } from './SentenceDemo.tsx';

export const meta: PageMeta = {
  title: 'WordTile',
  category: 'learning',
  order: 5,
  description: '답 줄로 옮겨 붙이는 낱말 조각. 누르면 아래 두께만큼 내려앉고, 보관함과 답 줄 사이를 공유 요소 전환으로 날아갑니다. 떠난 자리의 빈 칸도 같은 부품이 그립니다.',
  status: 'stable',
};

// 들은 대사는 「朝ごはんを食べました」 — 화면에는 食べました 를 作りました 로 바꿔 보인다. 마침표는 고를 수 없다
const SPOT = ['{朝|あさ}ごはんを', '{作|つく}りました', '。'];
const CHANGED = 1;

/** 바뀐 낱말 찾기 — 하나를 고르면 채점하고, 틀리면 바뀐 조각을 정답 색으로 함께 보인다 */
function SpotTheChange() {
  const [picked, setPicked] = useState<number | null>(null);
  const state = (i: number): WordTileState => (picked === null ? 'idle' : i === CHANGED ? 'correct' : i === picked ? 'wrong' : 'idle');
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap gap-2">
        {SPOT.map((t, i) => (
          <WordTile key={t} text={t} state={state(i)} disabled={t === '。' || (picked !== null && state(i) === 'idle')} onPress={() => setPicked(i)} />
        ))}
      </div>
      <Button variant="ghost" size="sm" leadingIcon={RotateCcw} disabled={picked === null} onClick={() => setPicked(null)}>
        다시
      </Button>
    </div>
  );
}

export default function WordTilePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Button } from '@tenseigo/ui/actions/Button';
import { WordTile, type WordTileState } from '@tenseigo/ui/learning/WordTile';" />

      <Section title="예제">
        <Example
          description="WordTile 은 보통 AnswerLine 안에서 씁니다. 조각을 누르면 snappy 스프링으로 날아가고, 보관함에는 같은 크기의 빈 칸이 남습니다."
          code={SENTENCE_CODE}
        >
          <SentenceDemo />
        </Example>
      </Section>

      <Section title="상태" description="빈 칸은 같은 글자를 보이지 않게 그리므로 크기를 재지 않아도 조각과 똑같습니다.">
        <VariantGrid columns={3}>
          <Variant label="기본" note="borderStrong + 두께 2">
            <WordTile text="{中学生|ちゅうがくせい}" />
          </Variant>
          <Variant label="후리가나 없음" note="최소 높이 52">
            <WordTile text="です" />
          </Variant>
          <Variant label="empty" note="떠난 자리 — 같은 크기">
            <WordTile text="{中学生|ちゅうがくせい}" empty />
          </Variant>
          <Variant label="disabled" note="state.disabled">
            <WordTile text="{私|わたし}は" disabled />
          </Variant>
          <Variant label="pron" note="조각 아래 한국어 발음 줄">
            <WordTile text="かわいいね" pron="카와이이네" />
          </Variant>
        </VariantGrid>
      </Section>

      <Section
        title="크기"
        description="size=&quot;sm&quot; 은 글자를 본문 크기로, 높이를 44 로, 좌우 여백을 12 로 줄입니다. 영어 문장처럼 조각이 많은 문제에 씁니다. AnswerLine 안에서는 AnswerLine 의 size 를 모든 조각이 함께 따릅니다."
      >
        <VariantGrid columns={3}>
          <Variant label="md (기본)" note="type.jaLine · 최소 높이 52">
            <WordTile text="breakfast" />
          </Variant>
          <Variant label='size="sm"' note="type.body · 최소 높이 44">
            <WordTile text="breakfast" size="sm" />
          </Variant>
          <Variant label='size="sm" · 후리가나' note="후리가나를 그대로 그림">
            <WordTile text="{朝|あさ}ごはんを" size="sm" />
          </Variant>
        </VariantGrid>
        <Example
          description="혼자 쓰는 조각도 size 로 크기를 고릅니다. 한 줄에 놓는 조각은 모두 같은 크기로 맞춥니다. AnswerLine 밖에서 혼자 쓰는 sm 조각은 후리가나 있는 조각과 없는 조각의 높이를 맞추지 않으니, 높이가 같아야 하면 AnswerLine 의 size 를 씁니다."
          code={{
            web: `<WordTile text="breakfast" size="sm" onPress={pick} />`,
            swift: `TWordTile(text: "breakfast", size: .sm) { pick() }`,
            kotlin: `TWordTile(text = "breakfast", size = TWordTileSize.Sm, onPress = { pick() })`,
          }}
        >
          <div className="flex flex-wrap gap-2">
            {['I', 'eat', 'breakfast'].map((w) => (
              <WordTile key={w} text={w} size="sm" />
            ))}
          </div>
        </Example>
      </Section>

      <Section title="채점 상태" description="조각 하나를 눌러 고르는 문제(듣고 틀린 곳 찾기)에서 고른 조각을 채점해 보여 줍니다. 채점된 조각은 두께 없이 바닥에 붙고 더 누를 수 없습니다. 크기와 줄 높이는 그대로입니다.">
        <VariantGrid columns={3}>
          <Variant label="기본" note="state='idle'">
            <WordTile text="{食|た}べました" />
          </Variant>
          <Variant label="정답" note="correctSoft + correct">
            <WordTile text="{作|つく}りました" state="correct" />
          </Variant>
          <Variant label="오답" note="wrongSoft + wrong">
            <WordTile text="{朝|あさ}ごはんを" state="wrong" />
          </Variant>
        </VariantGrid>
        <Example
          description="대사의 낱말 하나를 바꿔 보이고, 바뀐 조각을 누르게 합니다. 고른 조각이 틀리면 바뀐 조각을 정답 색으로 함께 보여 줍니다."
          code={{
            web: `const state = (i: number) => (picked === null ? 'idle' : i === wrong ? 'correct' : i === picked ? 'wrong' : 'idle');

<div className="flex flex-wrap gap-2">
  {tiles.map((t, i) => (
    <WordTile key={i} text={t} state={state(i)} onPress={() => setPicked(i)} />
  ))}
</div>`,
            swift: `// snippet: partial
func state(_ i: Int) -> TWordTileState {
  guard let picked else { return .idle }
  return i == wrong ? .correct : i == picked ? .wrong : .idle
}

TFlowLayout(spacing: 8) {
  ForEach(tiles.indices, id: \\.self) { i in
    TWordTile(text: tiles[i], state: state(i)) { picked = i }
  }
}`,
            kotlin: `fun state(i: Int): TWordTileState = when {
  picked == null -> TWordTileState.Idle
  i == wrong -> TWordTileState.Correct
  i == picked -> TWordTileState.Wrong
  else -> TWordTileState.Idle
}

FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
  tiles.forEachIndexed { i, t ->
    TWordTile(text = t, state = state(i), onPress = { picked = i })
  }
}`,
          }}
        >
          <SpotTheChange />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="날아가는 움직임은 matchedGeometryEffect(SwiftUI) · SharedTransitionLayout(Compose) 와 같은 공유 요소 전환입니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
