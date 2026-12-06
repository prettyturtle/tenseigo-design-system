import { AnswerLine, type AnswerTile } from '@tenseigo/ui/learning/AnswerLine';
import contract from '@tenseigo/ui/learning/AnswerLine.contract.json';
import type { WordTileSize } from '@tenseigo/ui/learning/WordTile';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { SENTENCE_CODE, SentenceDemo } from './SentenceDemo.tsx';

export const meta: PageMeta = {
  title: 'AnswerLine',
  category: 'learning',
  order: 6,
  description: '답 줄 + 조각 보관함. 떠난 조각 자리는 같은 크기의 빈 칸으로 남고, 답 줄에서 다시 누르면 맨 뒤가 아니라 원래 자리로 돌아갑니다. 보관함은 고르는 동안 모양이 변하지 않습니다.',
  status: 'stable',
};

const TILES = [
  { id: 'a', text: '{私|わたし}は' },
  { id: 'b', text: '{中学生|ちゅうがくせい}' },
  { id: 'c', text: 'です' },
];
const noop = () => {};

// 「I eat breakfast with my family before going to school」을 섞어 둔 조각 10개
const EN: AnswerTile[] = ['breakfast', 'I', 'school', 'with', 'eat', 'before', 'my', 'going', 'family', 'to'].map((w) => ({ id: w, text: w }));
// 후리가나가 섞인 문제 — size="sm" 이면 후리가나 없는 조각도 같은 읽기 자리를 둔다
const JA_SM: AnswerTile[] = [
  { id: 'gakkou', text: '{学校|がっこう}に' },
  { id: 'mae', text: '{行|い}く{前|まえ}に' },
  { id: 'asagohan', text: '{朝|あさ}ごはんを' },
  { id: 'tabemasu', text: '{食|た}べます' },
  { id: 'kazoku', text: '{家族|かぞく}と' },
  { id: 'watashi', text: '{私|わたし}は' },
  { id: 'itsumo', text: 'いつも' },
];

/** 크기 비교 — 고르는 동안의 모양도 보이게 직접 눌러 볼 수 있다 */
function SizeDemo({ tiles, size, label }: { tiles: AnswerTile[]; size: WordTileSize; label: string }) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <div className="flex w-full flex-col gap-2" data-smoke-tiles={label}>
      <p className="text-caption text-text-muted">{label === 'md' ? '기본 (md)' : label === 'sm' ? 'size="sm"' : 'size="sm" · 후리가나가 섞인 문제'}</p>
      <AnswerLine className="w-full" tiles={tiles} value={value} onChange={setValue} size={size} />
    </div>
  );
}

export default function AnswerLinePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AnswerLine } from '@tenseigo/ui/learning/AnswerLine';" />

      <Section title="예제">
        <Example
          description="조각을 아무 순서로 누른 뒤, 답 줄의 가운데 조각을 다시 눌러 보세요. 맨 뒤가 아니라 처음 있던 자리(빈 칸)로 돌아갑니다. 끌기 없이 누르기만으로 끝나고, Tab · Space 로도 풀 수 있습니다."
          code={SENTENCE_CODE}
        >
          <SentenceDemo />
        </Example>
      </Section>

      <Section title="상태" description="빈 답 줄은 조각 한 줄 높이를 미리 차지해 첫 조각이 들어와도 아래가 밀리지 않습니다.">
        <Example
          title="채점 결과"
          description="result 하나로 밑줄 색 · 도장(○ △ ✓) · 흔들림이 정해집니다. 채점 뒤 더 고칠 수 없게 하려면 disabled 를 함께 줍니다."
          code={{
            web: `<AnswerLine tiles={tiles} value={['a', 'b', 'c']} result="correct" disabled onChange={setValue} />
<AnswerLine tiles={tiles} value={['a', 'c', 'b']} result="partial" disabled onChange={setValue} />
<AnswerLine tiles={tiles} value={['b', 'a', 'c']} result="wrong" onChange={setValue} />`,
            swift: `TAnswerLine(tiles: tiles, value: $value, result: .correct, disabled: true)
TAnswerLine(tiles: tiles, value: $value, result: .partial, disabled: true)
TAnswerLine(tiles: tiles, value: $value, result: .wrong)`,
            kotlin: `TAnswerLine(tiles = tiles, value = value, onChange = { value = it }, result = TAnswerLineResult.Correct, disabled = true)
TAnswerLine(tiles = tiles, value = value, onChange = { value = it }, result = TAnswerLineResult.Partial, disabled = true)
TAnswerLine(tiles = tiles, value = value, onChange = { value = it }, result = TAnswerLineResult.Wrong)`,
          }}
        >
          <div className="grid w-full gap-6">
            <AnswerLine className="w-full" tiles={TILES} value={['a', 'b', 'c']} result="correct" disabled onChange={noop} />
            <AnswerLine className="w-full" tiles={TILES} value={['a', 'c', 'b']} result="partial" disabled onChange={noop} />
          </div>
        </Example>
        <VariantGrid columns={2}>
          <Variant label="빈 답 줄" note="answerLine.minHeight 72">
            <AnswerLine className="w-full" tiles={TILES} value={[]} onChange={noop} />
          </Variant>
          <Variant label="고르는 중" note="보관함에 빈 칸">
            <AnswerLine className="w-full" tiles={TILES} value={['b']} onChange={noop} />
          </Variant>
          <Variant label='result="correct"' note="밑줄 correct + ○">
            <AnswerLine className="w-full" tiles={TILES} value={['a', 'b', 'c']} result="correct" disabled onChange={noop} />
          </Variant>
          <Variant label='result="partial"' note="두 조각 순서만 바뀜 — 밑줄 correct + △, 흔들지 않음">
            <AnswerLine className="w-full" tiles={TILES} value={['a', 'c', 'b']} result="partial" disabled onChange={noop} />
          </Variant>
          <Variant label='result="wrong"' note="흔들림 + 밑줄 wrong + ✓">
            <AnswerLine className="w-full" tiles={TILES} value={['b', 'a', 'c']} result="wrong" onChange={noop} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section
        title="크기"
        description="영어 문장처럼 조각이 많고 후리가나가 없는 문제는 size=&quot;sm&quot; 으로 조각을 작게 그립니다. 글자는 본문 크기, 높이는 44, 좌우 여백은 12 입니다. 문제 하나의 모든 조각(답 줄 · 보관함 · 빈 칸)이 같은 크기를 쓰고, 조각 하나라도 후리가나가 있으면 모든 조각이 읽기 자리를 두어 높이가 같습니다. 기본(md)은 그대로입니다."
      >
        <Example
          title="조각 10개 — 기본과 size=&quot;sm&quot;"
          description="같은 조각 10개를 좁은 화면에서 보면 sm 은 기본보다 보관함 줄 수가 줄어듭니다. 조각 수에 따라 크기를 저절로 바꾸지 않으니, 문제를 만들 때 고릅니다."
          code={{
            web: `const tiles = ['breakfast', 'I', 'school', 'with', 'eat', 'before', 'my', 'going', 'family', 'to']
  .map((w) => ({ id: w, text: w }));

<AnswerLine tiles={tiles} value={value} onChange={setValue} />
<AnswerLine tiles={tiles} value={value} onChange={setValue} size="sm" />`,
            swift: `let tiles = ["breakfast", "I", "school", "with", "eat", "before", "my", "going", "family", "to"]
  .map { TAnswerTile(id: $0, text: $0) }

TAnswerLine(tiles: tiles, value: $value)
TAnswerLine(tiles: tiles, value: $value, size: .sm)`,
            kotlin: `val tiles = listOf("breakfast", "I", "school", "with", "eat", "before", "my", "going", "family", "to")
  .map { TAnswerTile(id = it, text = it) }

TAnswerLine(tiles = tiles, value = value, onChange = { value = it })
TAnswerLine(tiles = tiles, value = value, onChange = { value = it }, size = TWordTileSize.Sm)`,
          }}
        >
          <div className="grid w-full gap-8">
            <SizeDemo tiles={EN} size="md" label="md" />
            <SizeDemo tiles={EN} size="sm" label="sm" />
          </div>
        </Example>
        <Example
          title="후리가나가 섞인 문제"
          description="size=&quot;sm&quot; 에서도 후리가나는 그대로 그립니다. 「いつも」처럼 후리가나가 없는 조각도 같은 읽기 자리를 두어, 글자를 크게 해도 조각 높이가 같습니다."
          code={{
            web: `<AnswerLine
  tiles={[
    { id: 'gakkou', text: '{学校|がっこう}に' },
    { id: 'itsumo', text: 'いつも' },
    // …
  ]}
  value={value}
  onChange={setValue}
  size="sm"
/>`,
            swift: `TAnswerLine(
  tiles: [
    TAnswerTile(id: "gakkou", text: "{学校|がっこう}に"),
    TAnswerTile(id: "itsumo", text: "いつも"),
    // …
  ],
  value: $value,
  size: .sm
)`,
            kotlin: `TAnswerLine(
  tiles = listOf(
    TAnswerTile(id = "gakkou", text = "{学校|がっこう}に"),
    TAnswerTile(id = "itsumo", text = "いつも"),
    // …
  ),
  value = value,
  onChange = { value = it },
  size = TWordTileSize.Sm,
)`,
          }}
        >
          <SizeDemo tiles={JA_SM} size="sm" label="sm-ruby" />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="원래 자리 복귀는 측정이 아니라 데이터로 정해집니다 — 보관함은 tiles 순서대로 조각 또는 빈 칸을 그립니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
