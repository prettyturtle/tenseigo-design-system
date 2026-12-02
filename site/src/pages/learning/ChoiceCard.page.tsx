import { Button } from '@tenseigo/ui/actions/Button';
import { ChoiceCard, type ChoiceState } from '@tenseigo/ui/learning/ChoiceCard';
import contract from '@tenseigo/ui/learning/ChoiceCard.contract.json';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ChoiceCard',
  category: 'learning',
  order: 4,
  description: '답 고르기 칸. 기본 · 선택 · 정답 · 오답 · 흐림 다섯 상태. 정답은 ○ 도장이 찍히고, 오답은 좌우로 두 번 흔들린 뒤 ✓. 선택 표시는 안쪽 테두리라 크기가 변하지 않습니다.',
  status: 'stable',
};

const CHOICES = [
  { text: 'おはよう！', pron: '[오하요-]', meaning: '안녕! (아침)' },
  { text: 'いただきます。', pron: '[이타다키마스]', meaning: '잘 먹겠습니다' },
  { text: 'お{疲|つか}れ{様|さま}です！', pron: '[오츠카레사마데스]', meaning: '수고하셨습니다' },
  { text: 'ご{苦労|くろう}{様|さま}です。', pron: '[고쿠로-사마데스]', meaning: '수고했어요 (윗사람이 아랫사람에게)' },
];
const ANSWER = 2;

function Quiz() {
  const [picked, setPicked] = useState<number | null>(null);
  const [graded, setGraded] = useState(false);
  const state = (i: number): ChoiceState => {
    if (!graded) return picked === i ? 'selected' : 'idle';
    if (i === picked) return i === ANSWER ? 'correct' : 'wrong';
    return 'dim';
  };
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <p className="text-headline">부활동이 끝났어요. 선배에게 알맞은 인사는?</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {CHOICES.map((c, i) => (
          <ChoiceCard key={c.text} index={i + 1} text={c.text} pron={c.pron} state={state(i)} onSelect={() => setPicked(i)} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={picked === null || graded} onClick={() => setGraded(true)}>
          확인
        </Button>
        <Button
          variant="ghost"
          leadingIcon={RotateCcw}
          disabled={picked === null && !graded}
          onClick={() => {
            setGraded(false);
            setPicked(null);
          }}
        >
          다시 풀기
        </Button>
        <span aria-live="polite" className="text-caption text-text-muted">
          {graded ? (picked === ANSWER ? '정답이에요 — 선배에게는 お疲れ様です。' : '아쉬워요 — 정답은 3번 お疲れ様です。') : picked !== null ? `${picked + 1}번을 골랐어요` : ''}
        </span>
      </div>
    </div>
  );
}

/** 뜻 고르기 — 누른 칸이 선택으로 바뀐다 */
function MeaningPick() {
  const [picked, setPicked] = useState(0);
  return (
    <div className="grid w-full max-w-xl gap-3 sm:grid-cols-2">
      {['수고하셨습니다', '잘 먹겠습니다'].map((m, i) => (
        <ChoiceCard key={m} index={i + 1} meaning={m} state={picked === i ? 'selected' : 'idle'} onSelect={() => setPicked(i)} />
      ))}
    </div>
  );
}

export default function ChoiceCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ChoiceCard } from '@tenseigo/ui/learning/ChoiceCard';" />

      <Section title="예제">
        <Example
          description="하나를 고르고 확인을 누르세요. 3번이 정답이고, 4번을 고르면 흔들림 + ✓ 을 볼 수 있습니다. 채점 뒤 나머지 선택지는 흐려지고 누를 수 없습니다."
          code={{
            web: `// i 는 배열 위치(0부터), index 는 카드에 보이는 번호(1부터)
const state = (i) => !graded ? (picked === i ? 'selected' : 'idle')
  : i === picked ? (i === ANSWER ? 'correct' : 'wrong') : 'dim';

{choices.map((c, i) => (
  <ChoiceCard key={c.text} index={i + 1} text={c.text} pron={c.pron}
    state={state(i)} onSelect={() => setPicked(i)} />
))}`,
            swift: `// snippet: partial
// i 는 배열 위치(0부터), index 는 카드에 보이는 번호(1부터)
func state(_ i: Int) -> TChoiceCardState {
  guard graded else { return picked == i ? .selected : .idle }
  return i == picked ? (i == answer ? .correct : .wrong) : .dim
}

ForEach(Array(choices.enumerated()), id: \\.element.text) { i, c in
  TChoiceCard(index: i + 1, text: c.text, pron: c.pron,
    state: state(i), onSelect: { picked = i })
}`,
            kotlin: `// i 는 배열 위치(0부터), index 는 카드에 보이는 번호(1부터)
fun state(i: Int) = when {
  !graded -> if (picked == i) TChoiceCardState.Selected else TChoiceCardState.Idle
  i == picked -> if (i == ANSWER) TChoiceCardState.Correct else TChoiceCardState.Wrong
  else -> TChoiceCardState.Dim
}

choices.forEachIndexed { i, c ->
  TChoiceCard(index = i + 1, text = c.text, pron = c.pron,
    state = state(i), onSelect = { picked = i })
}`,
          }}
        >
          <Quiz />
        </Example>
        <Example
          title="한국어 뜻 고르기"
          description="text 없이 meaning 만 주면 한국어 본문이 됩니다."
          code={{
            web: `<ChoiceCard index={1} meaning="수고하셨습니다" state="selected" />
<ChoiceCard index={2} meaning="잘 먹겠습니다" />`,
            swift: `TChoiceCard(index: 1, meaning: "수고하셨습니다", state: .selected)
TChoiceCard(index: 2, meaning: "잘 먹겠습니다")`,
            kotlin: `TChoiceCard(index = 1, meaning = "수고하셨습니다", state = TChoiceCardState.Selected)
TChoiceCard(index = 2, meaning = "잘 먹겠습니다")`,
          }}
        >
          <MeaningPick />
        </Example>
      </Section>

      <Section title="변형과 상태" description="상태가 바뀌어도 칸 크기는 같습니다. 도장 자리는 오른쪽에 늘 비워 둡니다.">
        <VariantGrid columns={2}>
          {(['idle', 'selected', 'correct', 'wrong', 'dim'] as const).map((s) => (
            <Variant key={s} label={`state="${s}"`} note={contract.states.find((x) => x.id === (s === 'idle' ? 'default' : s === 'dim' ? 'dimmed' : s))?.description}>
              <ChoiceCard index={2} text="お{疲|つか}れ{様|さま}です！" pron="[오츠카레사마데스]" state={s} />
            </Variant>
          ))}
          <Variant label="disabled" note="state.disabled">
            <ChoiceCard index={2} text="いただきます。" pron="[이타다키마스]" disabled />
          </Variant>
          <Variant label='emphasis="sound"' note="아기 단계 — 발음이 크게 위, 일본어는 작게">
            <ChoiceCard index={1} text="かわいいね" pron="[카와이이네]" emphasis="sound" />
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
