import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { CharacterReaction, type ReactionState } from '@tenseigo/ui/learning/CharacterReaction';
import contract from '@tenseigo/ui/learning/CharacterReaction.contract.json';
import { useState, type ReactNode } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'CharacterReaction',
  category: 'learning',
  order: 44,
  description: '인물 반응 틀. 넘겨받은 상태별 그림(기본 · 기쁨 · 걱정 · 생각 · 놀람) 중 지금 상태의 것을 보이고, 바뀔 때 겹쳐서 스르륵 바꿉니다. 동작 줄이기에서는 바로 바뀝니다.',
  status: 'beta',
};

// 문서용으로 직접 그린 얼굴 — 실제로는 캐릭터 파일(백오피스 「캐릭터」)의 그림을 상태마다 넘긴다
const MOUTH: Record<ReactionState, string> = {
  idle: 'M38 66H62',
  happy: 'M36 62C42 74 58 74 64 62',
  worried: 'M38 70C44 64 56 64 62 70',
  thinking: 'M42 68H58',
  surprised: 'M50 62A6 7 0 1 0 50.01 62',
};
const BROW: Partial<Record<ReactionState, string>> = { worried: 'M30 34L42 38M70 34L58 38', thinking: 'M30 36H42M58 32L70 34', surprised: 'M30 30H42M58 30H70' };

function Face({ state }: { state: ReactionState }) {
  return (
    <svg viewBox="0 0 100 100" className="size-full fill-none stroke-text" strokeWidth={3} strokeLinecap="round">
      <circle cx={50} cy={52} r={36} className="fill-surface" />
      <circle cx={38} cy={46} r={3} className="fill-text stroke-none" />
      <circle cx={62} cy={46} r={3} className="fill-text stroke-none" />
      {BROW[state] && <path d={BROW[state]} />}
      <path d={MOUTH[state]} />
    </svg>
  );
}

const STATES: ReactionState[] = ['idle', 'happy', 'worried', 'thinking', 'surprised'];
const NAMES: Record<ReactionState, string> = { idle: '기본', happy: '기쁨', worried: '걱정', thinking: '생각', surprised: '놀람' };
const ART = Object.fromEntries(STATES.map((s) => [s, <Face state={s} />])) as Record<ReactionState, ReactNode>;

function SwitchDemo() {
  const [state, setState] = useState<ReactionState>('idle');
  return (
    <div className="flex flex-col items-center gap-4">
      <CharacterReaction state={state} art={ART} label={`하루, ${NAMES[state]}`} className="w-40" />
      <SegmentedControl label="반응" options={STATES.map((s) => ({ value: s, label: NAMES[s] }))} value={state} onValueChange={(v) => setState(v as ReactionState)} />
    </div>
  );
}

export default function CharacterReactionPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CharacterReaction } from '@tenseigo/ui/learning/CharacterReaction';" />

      <Section title="예제">
        <Example
          title="반응 바꾸기"
          description="상태를 바꿔 보세요. 그림은 같은 자리에서 겹쳐 바뀌므로 크기가 들썩이지 않습니다. 부품은 소리도 글도 내지 않고, label 을 주면 그림 이름으로 읽힙니다(없으면 꾸밈으로 숨김)."
          code={{
            web: `<CharacterReaction
  state={answered ? 'happy' : 'thinking'}
  art={{ idle: <img src={haru.idle} alt="" />, happy: <img src={haru.happy} alt="" />, thinking: <img src={haru.thinking} alt="" /> }}
  label="하루, 기쁨"
/>`,
            swift: `TCharacterReaction(state: answered ? .happy : .thinking, label: "하루, 기쁨") { state in
  Image(haru.image(for: state)).resizable().scaledToFit()
}`,
            kotlin: `TCharacterReaction(state = if (answered) Reaction.Happy else Reaction.Thinking, label = "하루, 기쁨") { state ->
  Image(painterResource(haru.image(state)), contentDescription = null)
}`,
          }}
        >
          <SwitchDemo />
        </Example>
      </Section>

      <Section title="상태" description="그림이 없는 상태는 기본(idle) 그림을 씁니다.">
        <VariantGrid columns={5}>
          {STATES.map((s) => (
            <Variant key={s} label={`state="${s}"`} note={NAMES[s]}>
              <CharacterReaction state={s} art={ART} className="w-24" />
            </Variant>
          ))}
        </VariantGrid>
      </Section>

      <Section title="그림 데이터">
        <p className="text-body text-text-muted">부품 안에는 캐릭터 그림이 없습니다. 위 얼굴은 문서용으로 직접 그린 것이고, 실제로는 백오피스 「캐릭터」에 올린 캐릭터 파일의 그림을 상태마다 넘깁니다.</p>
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
