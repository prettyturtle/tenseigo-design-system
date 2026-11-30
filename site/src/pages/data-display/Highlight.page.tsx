import { Highlight } from '@tenseigo/ui/data-display/Highlight';
import contract from '@tenseigo/ui/data-display/Highlight.contract.json';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Highlight',
  category: 'data-display',
  order: 22,
  description: '문장 안의 낱말을 옅은 바탕으로 칠합니다. 낱말 · 낱말 여럿 · 직접 정한 자리로 찾고, 겹치거나 맞닿은 자리는 하나로 합칩니다. 일본어는 낱말 경계를 가정하지 않습니다.',
  status: 'beta',
};

const LINES = ['今日は学校に行きます。', '学校の図書館で本を読みました。', '明日も学校があります。'];

function Search() {
  const [q, setQ] = useState('学校');
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <TextField label="대사 검색" variant="search" value={q} onValueChange={setQ} />
      <ul className="flex flex-col gap-2">
        {LINES.map((l) => (
          <li key={l} className="jp text-body">
            <Highlight lang="ja" text={l} query={q} />
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function HighlightPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Highlight, highlightSegments } from '@tenseigo/ui/data-display/Highlight';" />

      <Section title="예제">
        <Example
          title="검색 결과"
          description="찾은 낱말을 accentSoft 바탕으로 칠합니다. 글자 색은 그대로라 대비가 바뀌지 않습니다."
          code={{
            web: `<Highlight lang="ja" text="今日は学校に行きます。" query={q} />`,
            swift: `THighlight("今日は学校に行きます。", query: q)`,
            kotlin: `THighlight(text = "今日は学校に行きます。", query = q)`,
          }}
        >
          <Search />
        </Example>
        <Example
          title="배운 낱말 · 직접 정한 자리"
          description="낱말 여럿은 배열로, 형태소 분석 결과처럼 위치를 알면 ranges 로 줍니다. 위치는 코드 포인트 단위라 그림 글자(🍣) 하나가 한 칸입니다."
          code={{
            web: `<Highlight lang="ja" text="🍣を食べに行きます。" query={['食べ', '行き']} tone="correct" />
<Highlight lang="ja" text="🍣を食べに行きます。" ranges={[{ start: 0, end: 1 }]} />`,
            swift: `THighlight("🍣を食べに行きます。", query: ["食べ", "行き"], tone: .correct)
THighlight("🍣を食べに行きます。", ranges: [0..<1])`,
            kotlin: `THighlight(text = "🍣を食べに行きます。", query = listOf("食べ", "行き"), tone = HighlightTone.Correct)
THighlight(text = "🍣を食べに行きます。", ranges = listOf(0 until 1))`,
          }}
        >
          <div className="jp flex flex-col gap-2 text-ja-line">
            <Highlight lang="ja" text="🍣を食べに行きます。" query={['食べ', '行き']} tone="correct" />
            <Highlight lang="ja" text="🍣を食べに行きます。" ranges={[{ start: 0, end: 1 }]} />
          </div>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={4}>
          {(['accent', 'correct', 'wrong', 'warning'] as const).map((tone) => (
            <Variant key={tone} label={`tone=${tone}`}>
              <span className="jp text-body">
                <Highlight lang="ja" text="お疲れさまです" query="疲れ" tone={tone} />
              </span>
            </Variant>
          ))}
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>칠했다는 글자를 따로 읽지 않습니다 — 문장은 그대로 읽힙니다.</li>
          <li>색만으로 뜻을 전하지 않습니다. 맞힘 · 틀림은 채점 표시와 함께 씁니다.</li>
          <li>일본어 문장이면 lang="ja" 를 넘깁니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Highlight.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
