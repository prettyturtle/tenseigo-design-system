import { Button } from '@tenseigo/ui/actions/Button';
import { AudioButton } from '@tenseigo/ui/learning/AudioButton';
import type { ChoiceState } from '@tenseigo/ui/learning/ChoiceCard';
import { KanaCard } from '@tenseigo/ui/learning/KanaCard';
import contract from '@tenseigo/ui/learning/KanaCard.contract.json';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { useSpeech } from './speech.ts';

export const meta: PageMeta = {
  title: 'KanaCard',
  category: 'learning',
  order: 18,
  description: '가나 카드(かるた). 「글자 놀이」에서 소리를 듣고 고르는 큰 가나 한 장입니다. 칠·누름·흔들림·도장은 ChoiceCard 와 같고, 세로로 긴 카드 가운데에 가나를 크게 둡니다.',
  status: 'beta',
};

const CARDS = ['か', 'さ', 'た', 'な'];

function Karuta() {
  const [picked, setPicked] = useState<number | null>(null);
  const [playing, say] = useSpeech('か');
  const state = (i: number): ChoiceState => (picked === null ? 'idle' : i === 0 ? 'correct' : i === picked ? 'wrong' : 'dim');
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <AudioButton playing={playing} onPlayingChange={(p) => say(p)} label="소리 듣기" />
        <Button variant="ghost" size="sm" leadingIcon={RotateCcw} onClick={() => setPicked(null)}>
          다시
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {CARDS.map((k, i) => (
          <KanaCard key={k} kana={k} index={i + 1} state={state(i)} onSelect={() => setPicked(i)} />
        ))}
      </div>
    </div>
  );
}

export default function KanaCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { KanaCard } from '@tenseigo/ui/learning/KanaCard';" />

      <Section title="예제">
        <Example
          description="소리(か)를 듣고 카드를 골라 보세요. 맞히면 ○ 도장, 틀리면 좌우로 흔들린 뒤 ✓, 나머지 카드는 흐려집니다."
          code={{
            web: `<KanaCard kana="か" index={1} state={state} onSelect={pick} />`,
            swift: `TKanaCard(kana: "か", index: 1, state: state) { pick() }`,
            kotlin: `TKanaCard(kana = "か", index = 1, state = state, onSelect = { pick() })`,
          }}
        >
          <Karuta />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={4}>
          {(['idle', 'selected', 'correct', 'wrong', 'dim'] as const).map((s) => (
            <Variant key={s} label={`state="${s}"`}>
              <KanaCard className="w-28" kana="きゃ" index={2} state={s} />
            </Variant>
          ))}
          <Variant label="readonly" note="누를 수 없는 문제 카드(가나 보고 소리 고르기)">
            <KanaCard className="w-28" kana="いぬ" readonly />
          </Variant>
          <Variant label="긴 가나" note="다섯 글자 넘으면 type.title — 낱말 가운데가 끊기지 않게">
            <KanaCard className="w-28" kana="はじめまして" readonly />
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
