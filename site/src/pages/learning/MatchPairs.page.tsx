import { Button } from '@tenseigo/ui/actions/Button';
import { MatchPairs, type MatchStats } from '@tenseigo/ui/learning/MatchPairs';
import contract from '@tenseigo/ui/learning/MatchPairs.contract.json';
import { cn } from '@tenseigo/ui/lib/cn';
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

// 다섯 글자 인사말 — 좁은 칸에서 낱말이 끊기지 않는지 보는 예제(스모크가 잰다)
const GREETINGS = [
  { id: 'konnichiwa', word: 'こんにちは', pron: '곤니치와', meaning: '안녕하세요' },
  { id: 'hajimemashite', word: '{初|はじ}めまして', pron: '하지메마시테', meaning: '처음 뵙겠습니다' },
  { id: 'arigatou', word: 'ありがとう', pron: '아리가토', meaning: '고마워요' },
  { id: 'sumimasen', word: 'すみません', pron: '스미마셍', meaning: '실례합니다' },
];
// 대화 카드 안 MatchPairs 폭 — 화면 372 · 360 · 320 쯤
const NARROW = [
  { width: 300, max: 'max-w-75' },
  { width: 288, max: 'max-w-72' },
  { width: 248, max: 'max-w-62' },
];
// 여섯 글자 이상 낱말(이슈 #34) — 6 · 7 · 8 · 9 글자, 그대로 남는 다섯 글자, 줄 머리 후리가나가 한자보다 넓은 낱말(承),
// 라틴 글자 낱말(이슈 #37 — 들어가면 중간에서 끊지 않음), 발음 줄 없이 줄을 바꾸는 후리가나 낱말(이슈 #37 — 후리가나 여유가 있어도 칸 가운데),
// 띄어 쓴 라틴 구(이슈 #38 — 줄을 바꾸면 줄마다 가운데). 스모크가 잰다
const LONG = [
  { id: 'konnichiwa', word: 'こんにちは', pron: '곤니치와', meaning: '안녕하세요' },
  { id: 'hajimemashite', word: 'はじめまして', pron: '하지메마시테', meaning: '처음 뵙겠습니다' },
  { id: 'oyasuminasai', word: 'おやすみなさい', pron: '오야스미나사이', meaning: '안녕히 주무세요' },
  { id: 'itterasshai', word: 'いってらっしゃい', pron: '잇테랏샤이', meaning: '다녀오세요' },
  { id: 'issho', word: '{一緒|いっしょ}に{行|い}きましょう', pron: '잇쇼니이키마쇼', meaning: '같이 가요' },
  { id: 'uketamawatte', word: '{承|うけたまわ}っております', pron: '우케타마왓테오리마스', meaning: '잘 받았습니다' },
  { id: 'consonant', word: 'consonant', meaning: '자음' },
  { id: 'isshoukenmei', word: '{一生懸命|いっしょうけんめい}に{頑張|がんば}ります', meaning: '열심히 하겠습니다' },
  // 읽기 모양(읽기 글자 수, 한자 글자 수)이 여섯 가지 — 후리가나 크기 식이 읽기마다 늘어도 상자 폭 식이 풀리는지 스모크가 본다
  { id: 'benkyou', word: '{今日|きょう}と{明日|あした}、{東京駅|とうきょうえき}で{一緒|いっしょ}に{日本語|にほんご}を{勉強|べんきょう}します', meaning: '오늘과 내일 도쿄역에서 같이 일본어를 공부해요' },
  { id: 'pen', word: 'This is a pen.', meaning: '이것은 펜입니다' },
  { id: 'nice', word: 'nice to meet you.', meaning: '만나서 반가워요' },
];
// 칸 하나의 폭 153 · 140 · 120 — 화면 390 의 카드 안 · 화면 360 · 320 쯤
const LONG_WIDTHS = [
  { cell: 153, width: 318, max: 'max-w-79.5' },
  { cell: 140, width: 292, max: 'max-w-73' },
  { cell: 120, width: 252, max: 'max-w-63' },
];
// 영어 낱말(이슈 #40) — 13글자 pronunciation 은 칸 폭 140(화면 360 쯤의 카드 안)에서 작게 그려도 안 들어가 하이픈으로 끊긴다. 나머지는 들어가는 그대로
const ENGLISH = [
  { id: 'pronunciation', word: 'pronunciation', pron: '프러넌시에이션', meaning: '발음' },
  { id: 'consonant', word: 'consonant', meaning: '자음' },
  { id: 'pen', word: 'This is a pen.', meaning: '이것은 펜입니다' },
  { id: 'nice', word: 'nice to meet you', meaning: '만나서 반가워요' },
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
        <Example
          title="좁은 칸"
          description="대화 카드 안처럼 담는 폭이 좁을 때입니다. 글이 칸에 들어가지 않으면 도장 자리가 없는 왼쪽 여백을 줄여 쓰고, 그래도 넘치면 칸 안에서 줄을 바꿉니다. 칸이 줄 폭을 넘지 않습니다. 담는 폭이 296px(container.matchPairs)보다 좁으면 낱말 글자를 한 단계 작게 그려 다섯 글자 낱말이 한 줄에 들어갑니다. 296px 이상에서 글이 들어가는 칸은 넓은 화면과 모양이 같습니다. 칸 높이는 지금처럼 모든 칸을 가장 높은 칸에 맞춥니다."
          code={{
            web: `<div className="w-full max-w-75">
  <MatchPairs pairs={[{ id: 'konnichiwa', word: 'こんにちは', pron: '곤니치와', meaning: '안녕하세요' }, …]} />
</div>`,
            swift: `TMatchPairs(pairs: [TMatchPair(id: "konnichiwa", word: "こんにちは", pron: "곤니치와", meaning: "안녕하세요"), …])
  .frame(maxWidth: 300)`,
            kotlin: `TMatchPairs(
  pairs = listOf(MatchPair(id = "konnichiwa", word = "こんにちは", pron = "곤니치와", meaning = "안녕하세요"), …),
  modifier = Modifier.widthIn(max = 300.dp),
)`,
          }}
        >
          <div className="flex w-full flex-col items-center gap-6">
            {NARROW.map(({ width, max }, i) => (
              <div key={width} data-smoke-narrow={width} className={cn('flex w-full flex-col gap-2', max)}>
                <span className="text-caption text-text-muted">폭 {width}px</span>
                {/* 가운데 맞춘 flex 줄 안에서도 담는 폭을 채우는지 스모크가 본다 */}
                <div className="flex justify-center">
                  <MatchPairs pairs={GREETINGS} defaultMatched={i === 0 ? ['hajimemashite'] : []} />
                </div>
              </div>
            ))}
          </div>
        </Example>
        <Example
          title="긴 낱말"
          description="칸에 들어가지 않는 긴 낱말은 그 낱말만 글자를 한 단계 작게(type.body) 그려 한 줄에 넣습니다. 같은 줄의 짧은 낱말은 그대로입니다. 작게 그려도 들어가지 않으면 칸 안에서 줄을 바꿉니다. 글자가 모두 가나 · 한자 · 전각 부호인 낱말은 줄이 모두 같은 자리에서 시작하고, 줄 덩이는 도장 자리를 비운 채 칸 가운데에 놓입니다(좌우 틈 차이 반 글자 이내). 그래서 한 줄에 들어가는 글자가 하나 줄어 줄 수가 늘 수 있고, 모든 칸이 가장 높은 칸에 맞추므로 판 전체가 높아질 수 있습니다. 발음 줄은 단어 중간에서 꺾이지 않도록 폭을 묶지 않으므로, 발음 줄이 낱말보다 훨씬 길면 좌우 틈 차이가 최대 24px 까지 납니다. 금칙(작은 가나는 줄 머리에 두지 않음)으로 첫 줄이 짧아지면 덩이가 반 글자 이내로 더 치우칩니다. 한자보다 넓은 후리가나도 칸 안에 들어가도록 그만큼 자리를 둡니다. 영어처럼 라틴 글자로 된 낱말(consonant)은 칸에 들어가면 중간에서 끊지 않고, 작게 그려도 칸보다 길 때만 끊습니다. 라틴 글자 · 숫자 · 반각 부호 · 띄어쓰기처럼 네모가 아닌 글자가 섞인 낱말(This is a pen.)은 줄을 바꾸면 줄마다 가운데에 놓되, 도장 자리 앞의 글 자리를 다 쓰므로 칸 가운데보다 최대 12px 왼쪽에 놓입니다. 라틴 글자도 한 글자로 세므로 띄어 쓴 구는 들어갈 폭에서도 작게 그려질 수 있습니다. 글자 수로 정하므로 화면이 뜬 뒤 글자 크기가 바뀌지 않습니다."
          code={{
            web: `<MatchPairs
  pairs={[
    { id: 'hajimemashite', word: 'はじめまして', pron: '하지메마시테', meaning: '처음 뵙겠습니다' },
    { id: 'issho', word: '{一緒|いっしょ}に{行|い}きましょう', pron: '잇쇼니이키마쇼', meaning: '같이 가요' },
    { id: 'isshoukenmei', word: '{一生懸命|いっしょうけんめい}に{頑張|がんば}ります', meaning: '열심히 하겠습니다' },
    { id: 'pen', word: 'This is a pen.', meaning: '이것은 펜입니다' },
    …
  ]}
/>`,
            swift: `TMatchPairs(pairs: [
  TMatchPair(id: "hajimemashite", word: "はじめまして", pron: "하지메마시테", meaning: "처음 뵙겠습니다"),
  TMatchPair(id: "issho", word: "{一緒|いっしょ}に{行|い}きましょう", pron: "잇쇼니이키마쇼", meaning: "같이 가요"),
  TMatchPair(id: "isshoukenmei", word: "{一生懸命|いっしょうけんめい}に{頑張|がんば}ります", meaning: "열심히 하겠습니다"),
  TMatchPair(id: "pen", word: "This is a pen.", meaning: "이것은 펜입니다"),
  …
])`,
            kotlin: `TMatchPairs(
  pairs = listOf(
    MatchPair(id = "hajimemashite", word = "はじめまして", pron = "하지메마시테", meaning = "처음 뵙겠습니다"),
    MatchPair(id = "issho", word = "{一緒|いっしょ}に{行|い}きましょう", pron = "잇쇼니이키마쇼", meaning = "같이 가요"),
    MatchPair(id = "isshoukenmei", word = "{一生懸命|いっしょうけんめい}に{頑張|がんば}ります", meaning = "열심히 하겠습니다"),
    MatchPair(id = "pen", word = "This is a pen.", meaning = "이것은 펜입니다"),
    …
  ),
)`,
          }}
        >
          <div className="flex w-full flex-col items-center gap-6">
            {LONG_WIDTHS.map(({ cell, width, max }) => (
              <div key={width} data-smoke-long={width} className={cn('flex w-full flex-col gap-2', max)}>
                <span className="text-caption text-text-muted">
                  칸 폭 {cell}px (전체 {width}px)
                </span>
                <MatchPairs pairs={LONG} />
              </div>
            ))}
          </div>
        </Example>
      </Section>

      <Section title="일본어가 아닌 낱말">
        <Example
          title="영어 낱말 — 낱말의 언어(wordLang)"
          description="일본어가 아닌 낱말은 wordLang 에 언어를 넘깁니다(예: en). 칸을 읽을 때 낱말을 그 언어(영어) 발음으로 읽습니다. 짝을 맞혔을 때 알림 · 뜻 · 발음 줄 · 줄 이름은 화면 언어 그대로입니다. 칸에 들어가는 낱말과 띄어 쓴 구(nice to meet you)는 wordLang 없이 그릴 때와 글자 크기 · 자리가 같습니다. 작게 그려도 칸에 들어가지 않는 한 낱말(pronunciation)은 아무 글자에서나 끊지 않고, 그 언어 사전의 음절 자리에서 하이픈을 넣어 줄을 바꿉니다. 이 칸 폭에서는 pronuncia- / tion 이고, 끊는 자리는 칸 폭에 따라 다릅니다. 후리가나 표기는 읽지 않고 적힌 글자 그대로 그립니다. 언어는 부품 하나에 하나라서, 한 판 안에서 일본어와 영어를 섞을 수 없습니다."
          code={{
            web: `<MatchPairs
  wordLang="en"
  pairs={[
    { id: 'pronunciation', word: 'pronunciation', pron: '프러넌시에이션', meaning: '발음' },
    { id: 'consonant', word: 'consonant', meaning: '자음' },
    …
  ]}
/>`,
            swift: `TMatchPairs(
  pairs: [
    TMatchPair(id: "pronunciation", word: "pronunciation", pron: "프러넌시에이션", meaning: "발음"),
    TMatchPair(id: "consonant", word: "consonant", meaning: "자음"),
    …
  ],
  wordLang: "en"
)`,
            kotlin: `TMatchPairs(
  pairs = listOf(
    MatchPair(id = "pronunciation", word = "pronunciation", pron = "프러넌시에이션", meaning = "발음"),
    MatchPair(id = "consonant", word = "consonant", meaning = "자음"),
    …
  ),
  wordLang = "en",
)`,
          }}
        >
          <div data-smoke-word-lang className="flex w-full max-w-73 flex-col gap-2">
            <span className="text-caption text-text-muted">칸 폭 140px (전체 292px)</span>
            <MatchPairs wordLang="en" pairs={ENGLISH} />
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
