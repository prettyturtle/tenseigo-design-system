import { Button } from '@tenseigo/ui/actions/Button';
import { AnswerLine, type AnswerResult, type AnswerTile } from '@tenseigo/ui/learning/AnswerLine';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import type { ExampleCode } from '../../kit';

const TILES: AnswerTile[] = [
  { id: 'desu', text: 'です' },
  { id: 'senpai', text: '{先輩|せんぱい}' },
  { id: 'watashi', text: '{私|わたし}は' },
  { id: 'chugakusei', text: '{中学生|ちゅうがくせい}' },
];
const ANSWER = ['watashi', 'chugakusei', 'desu'];

/** WordTile · AnswerLine 페이지가 함께 쓰는 문장 만들기 시연 (시안 C 와 같은 문제) */
export function SentenceDemo() {
  const [value, setValue] = useState<string[]>([]);
  const [result, setResult] = useState<AnswerResult>(null);
  const correct = result === 'correct';
  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <p className="text-label font-normal text-text-muted">
        다음 문장을 일본어로 — <b className="font-semibold text-text">저는 중학생입니다.</b>
      </p>
      <AnswerLine
        tiles={TILES}
        value={value}
        result={result}
        disabled={correct}
        onChange={(v) => {
          setValue(v);
          setResult(null);
        }}
      />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button disabled={value.length === 0 || correct} onClick={() => setResult(value.join() === ANSWER.join() ? 'correct' : 'wrong')}>
          확인
        </Button>
        <Button
          variant="ghost"
          leadingIcon={RotateCcw}
          disabled={value.length === 0}
          onClick={() => {
            setValue([]);
            setResult(null);
          }}
        >
          처음부터
        </Button>
        <span aria-live="polite" className="text-caption text-text-muted">
          {result === 'correct' ? '정답! 私は中学生です。[와타시와 츄-가쿠세-데스]' : result === 'wrong' ? '순서를 다시 확인해 볼까요?' : ''}
        </span>
      </div>
    </div>
  );
}

export const SENTENCE_CODE: ExampleCode = {
  web: `const [value, setValue] = useState<string[]>([]);
const [result, setResult] = useState<AnswerResult>(null);

<AnswerLine
  tiles={[
    { id: 'desu', text: 'です' },
    { id: 'senpai', text: '{先輩|せんぱい}' },
    { id: 'watashi', text: '{私|わたし}は' },
    { id: 'chugakusei', text: '{中学生|ちゅうがくせい}' },
  ]}
  value={value}
  result={result}
  onChange={(v) => { setValue(v); setResult(null); }}
/>
<Button onClick={() => setResult(value.join() === ANSWER.join() ? 'correct' : 'wrong')}>확인</Button>`,
  swift: `// snippet: partial
@State private var value: [String] = []
@State private var result: TAnswerLineResult? = nil

// 조각 이동(matchedGeometryEffect · .snappy)은 TAnswerLine 이 맡는다
TAnswerLine(
  tiles: [
    TAnswerTile(id: "desu", text: "です"),
    TAnswerTile(id: "senpai", text: "{先輩|せんぱい}"),
    TAnswerTile(id: "watashi", text: "{私|わたし}は"),
    TAnswerTile(id: "chugakusei", text: "{中学生|ちゅうがくせい}"),
  ],
  value: $value,
  result: result
)
.onChange(of: value) { result = nil }
TButton("확인") { result = value == answer ? .correct : .wrong }`,
  kotlin: `var value by remember { mutableStateOf(listOf<String>()) }
var result by remember { mutableStateOf<TAnswerLineResult?>(null) }

// 조각 이동(SharedTransitionLayout · sharedElement)은 TAnswerLine 이 맡는다
TAnswerLine(
  tiles = listOf(
    TAnswerTile(id = "desu", text = "です"),
    TAnswerTile(id = "senpai", text = "{先輩|せんぱい}"),
    TAnswerTile(id = "watashi", text = "{私|わたし}は"),
    TAnswerTile(id = "chugakusei", text = "{中学生|ちゅうがくせい}"),
  ),
  value = value,
  result = result,
  onChange = { value = it; result = null },
)
TButton(text = "확인", onPress = { result = if (value == ANSWER) TAnswerLineResult.Correct else TAnswerLineResult.Wrong })`,
};
