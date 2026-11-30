import { QueryBuilder, type QueryField, type QueryGroup } from '@tenseigo/ui/backoffice/QueryBuilder';
import { STATUS_LABEL } from '@tenseigo/ui/backoffice/StatusBadge';
import { JsonViewer } from '@tenseigo/ui/data-display/JsonViewer';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'QueryBuilder',
  category: 'backoffice',
  order: 2.5,
  description: '조건 만들기 — 항목 · 비교 방법 · 값을 한 줄씩 쌓고 「모두 만족」 · 「하나라도 만족」으로 묶어 복잡한 필터를 만듭니다. 결과는 JSON 나무이고, 같은 조건을 한 문장으로 미리 보여 줍니다.',
  status: 'beta',
  isNew: true,
};

const fields: QueryField[] = [
  { key: 'status', label: '상태', type: 'enum', options: (['draft', 'review', 'published', 'failed'] as const).map((s) => ({ value: s, label: STATUS_LABEL[s] })) },
  { key: 'title', label: '제목', type: 'text' },
  { key: 'lines', label: '대사 수', type: 'number' },
  { key: 'createdAt', label: '만든 날', type: 'date' },
  { key: 'voiced', label: '음성', type: 'boolean', booleanLabels: ['있음', '없음'] },
];

const initial: QueryGroup = {
  kind: 'group',
  id: 'q0',
  combinator: 'and',
  children: [
    { kind: 'rule', id: 'q1', field: 'status', op: 'equals', value: 'published' },
    { kind: 'rule', id: 'q2', field: 'createdAt', op: 'onOrAfter', value: '2026-11-01' },
    {
      kind: 'group',
      id: 'q3',
      combinator: 'or',
      children: [
        { kind: 'rule', id: 'q4', field: 'title', op: 'contains', value: '挨拶' },
        { kind: 'rule', id: 'q5', field: 'lines', op: 'gte', value: 12 },
      ],
    },
  ],
};

function Demo() {
  const [tree, setTree] = useState<QueryGroup>(initial);
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <QueryBuilder label="장면 필터" fields={fields} value={tree} onChange={setTree} />
      <JsonViewer label="조건 나무" value={tree} expandDepth={4} />
    </div>
  );
}

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '조건 묶음 전체의 읽어 주는 이름 (「장면 필터」)' },
  {
    name: 'fields',
    type: 'QueryField[]',
    required: true,
    description: "{ key, label, type('text' | 'number' | 'date' | 'enum' | 'boolean'), options?(enum), booleanLabels?(boolean) } — 종류마다 비교 방법과 값 입력칸이 정해진다",
  },
  { name: 'value · defaultValue · onChange', type: 'QueryGroup', default: '빈 그룹', description: "{ kind: 'group', id, combinator: 'and' | 'or', children: (QueryRule | QueryGroup)[] }. 조건은 { kind: 'rule', id, field, op, value? }" },
  { name: 'maxDepth', type: 'number', default: '2', description: '그룹을 몇 겹까지 (맨 위 그룹이 1). 끝 겹에서는 「조건 그룹 추가」가 없다' },
  { name: 'preview', type: 'boolean', default: 'true', description: '아래 한 문장 미리보기. 끄더라도 화면 읽기 프로그램용 설명으로 남는다' },
];

export default function QueryBuilderPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { QueryBuilder, summarizeQuery } from '@tenseigo/ui/backoffice/QueryBuilder';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="항목을 바꾸면 그 종류에 맞는 비교 방법과 값 입력칸으로 바뀝니다(글자 · 숫자 · 날짜 · 목록 · 예/아니요). 그룹은 두 겹까지 둘 수 있습니다. 아래 JSON 이 onChange 로 받는 값이고, 서버에는 이 나무를 그대로 보냅니다. 나무는 화면에서 고칠 수 있는 값이므로 서버는 겹 수 · 항목 · 비교 방법 · 값의 종류를 다시 확인한 뒤 검색에 씁니다. 숫자 칸에 숫자가 아닌 글자를 치면 칸이 오류로 바뀌고 그 조건은 빠집니다."
          code={`const [tree, setTree] = useState<QueryGroup>(emptyQuery());

<QueryBuilder
  label="장면 필터"
  fields={[
    { key: 'status', label: '상태', type: 'enum', options: STATUS_OPTIONS },
    { key: 'title', label: '제목', type: 'text' },
    { key: 'lines', label: '대사 수', type: 'number' },
    { key: 'createdAt', label: '만든 날', type: 'date' },
    { key: 'voiced', label: '음성', type: 'boolean', booleanLabels: ['있음', '없음'] },
  ]}
  value={tree}
  onChange={setTree}
/>

// 서버 · 다른 화면에서 같은 문장이 필요하면
summarizeQuery(tree, fields, UI_TEXT.ko, 'ko-KR'); // 「상태가 배포됨이고 만든 날이 2026년 11월 1일 이후이고 (…)」`}
        >
          <div data-smoke-dynamic className="w-full">
            <Demo />
          </div>
        </Example>
      </Section>

      <Section title="상태">
        <Example align="stretch" title="조건 없음" code={`<QueryBuilder label="장면 필터" fields={fields} />`}>
          <QueryBuilder label="빈 장면 필터" fields={fields} />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={props} />
      </Section>

      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '맨 위 그룹은 label 을 이름으로 한 role="group" 이고, 아래 미리보기 문장을 설명(aria-describedby)으로 읽습니다. 조건 한 줄 · 하위 그룹도 「n번째 조건」 · 「n번째 조건 그룹」 이름의 group 입니다.',
            '칸마다 공유 입력 부품(Select · TextField · DatePicker · SegmentedControl)이라 키보드는 각 부품 그대로이고, Tab 순서는 화면 순서와 같습니다.',
            '「조건 추가」 · 「조건 그룹 추가」를 누르면 새 줄의 항목 칸으로, 조건을 제거하면 그 그룹의 「조건 추가」로 포커스가 옮겨 갑니다. 마지막 조건을 빼서 빈 하위 그룹은 함께 사라집니다.',
            '미리보기 문장은 값까지 채운 조건만 읽고, 하위 그룹은 괄호로 감쌉니다. 항목 이름 뒤 조사는 받침에 맞춰 고릅니다. 입력할 때마다 읽어 주지는 않습니다.',
          ]}
        />
      </Section>
    </>
  );
}
