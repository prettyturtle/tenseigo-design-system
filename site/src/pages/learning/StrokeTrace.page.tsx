import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { StrokeTrace, type StrokeScore } from '@tenseigo/ui/learning/StrokeTrace';
import contract from '@tenseigo/ui/learning/StrokeTrace.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'StrokeTrace',
  category: 'learning',
  order: 40,
  description: '따라 쓰기 칸. 흐린 본보기 위에 손가락·펜·마우스로 한 획씩 긋고, 획마다 방향과 대략의 자리를 채점해 바로 알려 줍니다. 획순 보기·다시 쓰기가 붙어 있습니다.',
  status: 'beta',
};

// 문서용으로 손으로 그린 획(칸 109). 실제 획 데이터는 부르는 쪽이 넘긴다
const SAMPLES: Record<string, string[]> = {
  く: ['M72 16C58 30 44 44 34 55C44 66 58 80 72 94'],
  し: ['M40 14L40 70C40 92 62 96 82 74'],
  つ: ['M20 46C42 34 78 28 86 48C92 66 74 84 48 88'],
  こ: ['M32 34C46 30 62 30 76 32', 'M28 80C44 85 66 85 82 78'],
};

function TraceDemo() {
  const [char, setChar] = useState('く');
  const [model, setModel] = useState('show');
  const [log, setLog] = useState<string[]>([]);
  const note = (i: number, s: StrokeScore) => setLog((l) => [`${i + 1}획: ${s.reason} (거리 ${s.distance === Infinity ? '—' : s.distance.toFixed(1)})`, ...l].slice(0, 4));
  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl label="글자" options={Object.keys(SAMPLES).map((k) => ({ value: k, label: k }))} value={char} onValueChange={(v) => (setChar(v), setLog([]))} />
        <SegmentedControl
          label="본보기"
          options={[
            { value: 'show', label: '따라 쓰기' },
            { value: 'hide', label: '외워 쓰기' },
          ]}
          value={model}
          onValueChange={setModel}
        />
      </div>
      <StrokeTrace key={char} char={char} strokes={SAMPLES[char]!} showModel={model === 'show'} onStroke={note} />
      <ul className="grid gap-1 font-mono text-caption text-text-muted" aria-label="채점 기록">
        {log.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    </div>
  );
}

export default function StrokeTracePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { StrokeTrace } from '@tenseigo/ui/learning/StrokeTrace';" />

      <Section title="예제">
        <Example
          title="따라 쓰기 — 「く」「し」「つ」「こ」"
          description="동그라미에서 시작해 흐린 획을 따라 그어 보세요. 통과하면 획이 먹 색으로 들고, 거꾸로 긋거나 자리가 다르면 그은 선이 오답 색으로 남고 이유를 알려 줍니다. 「획순 보기」는 획을 차례로 그려 보이고, 동작 줄이기에서는 번호만 붙여 한 번에 보여 줍니다."
          code={{
            web: `<StrokeTrace
  char="く"
  strokes={['M72 16C58 30 44 44 34 55C44 66 58 80 72 94']}
  onStroke={(i, score) => log(i, score.reason)}
  onComplete={({ mistakes }) => next(mistakes)}
/>`,
            swift: `TStrokeTrace(
  char: "く",
  strokes: ["M72 16C58 30 44 44 34 55C44 66 58 80 72 94"],
  onStroke: { i, score in log(i, score.reason) },
  onComplete: { result in next(result.mistakes) }
)`,
            kotlin: `TStrokeTrace(
  char = "く",
  strokes = listOf("M72 16C58 30 44 44 34 55C44 66 58 80 72 94"),
  onStroke = { i, score -> log(i, score.reason) },
  onComplete = { result -> next(result.mistakes) },
)`,
          }}
        >
          <TraceDemo />
        </Example>
      </Section>

      <Section title="획 데이터" description="부품 안에는 획 데이터가 없습니다. 위 예제의 획은 문서용으로 손으로 그린 것입니다.">
        <ul className="grid gap-2 text-body text-text-muted">
          <li>• 획마다 SVG 경로(d)를 쓰는 순서대로 넘깁니다. 좌표는 0 ~ box 칸 안이고, 기본 칸 109 는 KanjiVG 와 같습니다.</li>
          <li>
            • 실제 가나·한자 획 데이터로는 KanjiVG 가 흔히 쓰입니다. KanjiVG 는 <b className="text-text">CC BY-SA 3.0</b>(출처 표시 · 같은 조건으로 배포)이라, 앱에 넣기 전에 사용 허락을 어떻게
            지킬지 먼저 정해야 합니다.
          </li>
          <li>• 채점은 순수 함수 scoreStroke 로 따로 쓸 수 있습니다 — 길이 기준으로 고르게 다시 찍은 점끼리 평균 거리를 재고, 거꾸로 짝지은 거리가 더 가까우면 방향 오류입니다.</li>
        </ul>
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
