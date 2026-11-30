import { Pagination } from '@tenseigo/ui/navigation/Pagination';
import contract from '@tenseigo/ui/navigation/Pagination.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Pagination',
  category: 'navigation',
  order: 6,
  description: '쪽 넘기기. 처음·끝은 늘 보이고 가운데를 줄이되 칸 수가 언제나 같아, 쪽을 옮겨도 버튼들이 제자리에 있습니다. 좁은 곳은 「3 / 12」.',
  status: 'stable',
};

const WORDS = ['先輩', '後輩', '部活', '練習', '放課後', '教室', '図書館', '宿題', '試験', '友達', '雨', '傘', '弁当', '購買', '体育館', '文化祭', '修学旅行', '卒業', '入学', '担任'];
const PER = 4;

function ListDemo() {
  const [page, setPage] = useState(1);
  const count = Math.ceil(WORDS.length / PER);
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ul className="grid w-full max-w-sm grid-cols-1 divide-y divide-border rounded-lg border border-border">
        {WORDS.slice((page - 1) * PER, page * PER).map((w, i) => (
          <li key={w} className="flex items-center justify-between px-4 py-3 text-[15px]">
            <span className="jp">{w}</span>
            <span className="font-mono text-[12px] text-text-subtle">#{(page - 1) * PER + i + 1}</span>
          </li>
        ))}
      </ul>
      <Pagination page={page} pageCount={count} onChange={setPage} label="단어 목록 쪽" />
    </div>
  );
}

export default function PaginationPage() {
  const [big, setBig] = useState(10);
  return (
    <>
      <PageHeader meta={meta} importLine="import { Pagination } from '@tenseigo/ui/navigation/Pagination';" />

      <Section title="예제">
        <Example
          title="목록 쪽 넘기기"
          description="쪽마다 줄 수가 같아 목록 높이도 그대로입니다."
          code={{
            web: `const [page, setPage] = useState(1);
<Pagination page={page} pageCount={5} onChange={setPage} label="단어 목록 쪽" />`,
            swift: `@State private var page = 1

TPagination(page: $page, pageCount: 5, label: "단어 목록 쪽")`,
            kotlin: `var page by remember { mutableStateOf(1) }

TPagination(page = page, pageCount = 5, onChange = { page = it }, label = "단어 목록 쪽")`,
          }}
        >
          <ListDemo />
        </Example>
        <Example
          title="쪽이 많을 때 — 칸 수 고정"
          description="1쪽에서 20쪽까지 옮겨 보세요. 「…」 의 자리만 바뀌고 칸은 7개 그대로라 이전·다음 버튼이 움직이지 않습니다."
          code={{
            web: `<Pagination page={page} pageCount={20} onChange={setPage} />  // siblings=1 → 칸 7개`,
            swift: `TPagination(page: $page, pageCount: 20)  // siblings = 1 → 칸 7개`,
            kotlin: `TPagination(page = page, pageCount = 20, onChange = { page = it })  // siblings = 1 → 칸 7개`,
          }}
        >
          <Pagination page={big} pageCount={20} onChange={setBig} />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="compact" note="좁은 화면 · 앱">
            <Pagination variant="compact" defaultPage={3} pageCount={12} />
          </Variant>
          <Variant label="쪽이 적음" note="pageCount ≤ 7 이면 전부">
            <Pagination defaultPage={2} pageCount={4} />
          </Variant>
          <Variant label="첫 쪽" note="이전 비활성">
            <Pagination defaultPage={1} pageCount={20} />
          </Variant>
          <Variant label="마지막 쪽" note="다음 비활성">
            <Pagination defaultPage={20} pageCount={20} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/Pagination.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
