import { Button } from '@tenseigo/ui/actions/Button';
import { MatchPairs, type MatchStats } from '@tenseigo/ui/learning/MatchPairs';
import contract from '@tenseigo/ui/learning/MatchPairs.contract.json';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'MatchPairs',
  category: 'learning',
  order: 43,
  description: '짝 맞추기. 왼쪽 낱말과 오른쪽 뜻에서 하나씩 눌러 짝을 맞춥니다. 짝이면 정답 칠(○)로 남고, 아니면 흔들린 뒤 ✓ 를 잠깐 보이고 돌아옵니다. 칠·누름·도장은 ChoiceCard 와 같습니다.',
  status: 'beta',
};

const PAIRS = [
  { id: 'neko', word: '{猫|ねこ}', pron: '네코', meaning: '고양이' },
  { id: 'inu', word: '{犬|いぬ}', pron: '이누', meaning: '개' },
  { id: 'mizu', word: '{水|みず}', pron: '미즈', meaning: '물' },
  { id: 'hana', word: '{花|はな}', pron: '하나', meaning: '꽃' },
];

function Game() {
  const [round, setRound] = useState(0);
  const [stats, setStats] = useState<MatchStats | null>(null);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <MatchPairs key={round} pairs={PAIRS} seed={round + 1} onComplete={setStats} />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="ghost" size="sm" leadingIcon={RotateCcw} onClick={() => (setRound((r) => r + 1), setStats(null))}>
          다시
        </Button>
        {stats && (
          <span className="text-caption text-text-muted">
            {stats.pairs}쌍 · 시도 {stats.attempts}번 · 틀림 {stats.mistakes}번
          </span>
        )}
      </div>
    </div>
  );
}

export default function MatchPairsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { MatchPairs } from '@tenseigo/ui/learning/MatchPairs';" />

      <Section title="예제">
        <Example
          title="낱말 ↔ 뜻"
          description="어느 줄부터 눌러도 됩니다. 같은 줄에서 다시 누르면 고른 것이 바뀌고, 고른 칸을 또 누르면 풀립니다. 뜻 줄은 seed 로 섞어 서버와 브라우저의 첫 그림이 같습니다. 다 맞히면 onComplete 가 시도·틀림 수를 넘깁니다."
          code={{
            web: `<MatchPairs
  pairs={[{ id: 'neko', word: '{猫|ねこ}', pron: '네코', meaning: '고양이' }, …]}
  seed={round}
  onComplete={({ attempts, mistakes }) => save(attempts, mistakes)}
/>`,
            swift: `TMatchPairs(
  pairs: [TMatchPair(id: "neko", word: "{猫|ねこ}", pron: "네코", meaning: "고양이"), …],
  seed: round,
  onComplete: { stats in save(stats.attempts, stats.mistakes) }
)`,
            kotlin: `TMatchPairs(
  pairs = listOf(MatchPair(id = "neko", word = "{猫|ねこ}", pron = "네코", meaning = "고양이"), …),
  seed = round,
  onComplete = { stats -> save(stats.attempts, stats.mistakes) },
)`,
          }}
        >
          <Game />
        </Example>
        <Example
          title="맞힌 짝 정해 두기"
          description="matched(제어) · defaultMatched 로 맞힌 짝을 정합니다. 맞힌 칸은 정답 칠로 남고 더 누를 수 없습니다."
          code={{
            web: `<MatchPairs pairs={pairs} defaultMatched={['inu', 'hana']} />`,
            swift: `TMatchPairs(pairs: pairs, matched: .constant(["inu", "hana"]))`,
            kotlin: `TMatchPairs(pairs = pairs, matched = setOf("inu", "hana"))`,
          }}
        >
          <div className="w-full max-w-md">
            <MatchPairs pairs={PAIRS} defaultMatched={['inu', 'hana']} />
          </div>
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
