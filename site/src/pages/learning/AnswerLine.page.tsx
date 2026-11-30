import { AnswerLine } from '@tenseigo/ui/learning/AnswerLine';
import contract from '@tenseigo/ui/learning/AnswerLine.contract.json';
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

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="원래 자리 복귀는 측정이 아니라 데이터로 정해집니다 — 보관함은 tiles 순서대로 조각 또는 빈 칸을 그립니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
