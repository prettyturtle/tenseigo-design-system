import { STATUS_LABEL, StatusBadge, type ContentStatus } from '@tenseigo/ui/backoffice/StatusBadge';
import { TreeTable, type TreeTableColumn, type TreeTableNode } from '@tenseigo/ui/backoffice/TreeTable';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { scenes, type SceneRow } from './demo.ts';

export const meta: PageMeta = {
  title: 'TreeTable',
  category: 'backoffice',
  order: 1.5,
  description: '펼쳐 보는 표 — 학기 → 단원 → 장면처럼 계층이 있는 목록을 열과 함께 봅니다. DataTable 과 같은 겉모양에, 키보드는 WAI-ARIA treegrid 그대로입니다.',
  status: 'beta',
};

interface CourseRow {
  kind: '학기' | '단원' | '장면';
  scenes: number;
  status?: ContentStatus;
}

// 문서용 작은 예시 — 실제 화면은 교육 과정 API 의 학기 · 단원 · 장면을 이 모양으로 바꿔 넘긴다
const nodes: TreeTableNode<CourseRow>[] = [
  {
    id: 't1',
    label: '초등학교 1학년 1학기',
    row: { kind: '학기', scenes: 5 },
    children: [
      {
        id: 'u1',
        label: '단원 1 · 인사',
        row: { kind: '단원', scenes: 3 },
        children: [
          { id: 's1', label: '朝の挨拶', row: { kind: '장면', scenes: 1, status: 'published' } },
          { id: 's2', label: '自己紹介', row: { kind: '장면', scenes: 1, status: 'review' } },
          { id: 's3', label: 'ありがとう', row: { kind: '장면', scenes: 1, status: 'draft' } },
        ],
      },
      {
        id: 'u2',
        label: '단원 2 · 학교',
        row: { kind: '단원', scenes: 2 },
        children: [
          { id: 's4', label: '教室で', row: { kind: '장면', scenes: 1, status: 'published' } },
          { id: 's5', label: '図書室で静かに', row: { kind: '장면', scenes: 1, status: 'failed' } },
        ],
      },
    ],
  },
  {
    id: 't2',
    label: '초등학교 1학년 2학기',
    row: { kind: '학기', scenes: 1 },
    children: [{ id: 'u3', label: '단원 1 · 동아리', row: { kind: '단원', scenes: 1 }, children: [{ id: 's6', label: '放課後の部活', row: { kind: '장면', scenes: 1, status: 'draft' } }] }],
  },
];

const columns: TreeTableColumn<CourseRow>[] = [
  { key: 'title', header: '이름', cell: (r, n) => (r.kind === '장면' ? <span lang="ja" className="jp">{n.label}</span> : <span className="font-medium">{n.label}</span>) },
  { key: 'kind', header: '종류', width: 80, cell: (r) => <span className="text-text-muted">{r.kind}</span> },
  { key: 'scenes', header: '장면 수', width: 88, align: 'end' },
  { key: 'status', header: '상태', width: 110, cell: (r) => (r.status ? <StatusBadge status={r.status} /> : null) },
];

function Demo() {
  const [expanded, setExpanded] = useState(['t1', 'u1']);
  const [active, setActive] = useState<string>();
  return (
    <TreeTable
      label="교육 과정"
      columns={columns}
      nodes={nodes}
      expanded={expanded}
      onExpandedChange={setExpanded}
      activeRowId={active}
      onRowActivate={(n) => {
        setActive(n.id);
        toast(`${n.label} 열기`);
      }}
      minWidth={560}
    />
  );
}

/** 표 묶어 보기 — 평평한 행을 고른 기준으로 묶어 TreeTable 노드로 바꾼다. 묶음 행은 개수만 보인다 */
type GroupKey = 'status' | 'term' | 'none';
type GroupRow = { group: true; count: number } | ({ group: false } & SceneRow);
const STATUS_ORDER: ContentStatus[] = ['draft', 'review', 'published', 'failed'];

function groupBy(rows: SceneRow[], key: GroupKey): TreeTableNode<GroupRow>[] {
  const leaf = (r: SceneRow): TreeTableNode<GroupRow> => ({ id: r.id, label: r.ja, row: { group: false, ...r } });
  if (key === 'none') return rows.map(leaf);
  const keys = key === 'status' ? STATUS_ORDER.filter((s) => rows.some((r) => r.status === s)) : [...new Set(rows.map((r) => r.term))];
  return keys.map((k) => {
    const members = rows.filter((r) => r[key] === k);
    return { id: `g:${k}`, label: key === 'status' ? STATUS_LABEL[k as ContentStatus] : k, row: { group: true, count: members.length }, children: members.map(leaf) };
  });
}

const groupColumns: TreeTableColumn<GroupRow>[] = [
  { key: 'title', header: '장면', cell: (r, n) => (r.group ? <span className="font-medium">{n.label}</span> : <span lang="ja" className="jp">{n.label}</span>) },
  { key: 'term', header: '학기', width: 80, cell: (r) => (r.group ? null : <span className="text-text-muted">{r.term}</span>) },
  { key: 'lines', header: '대사', width: 72, align: 'end', cell: (r) => (r.group ? <span className="text-text-muted">{`${r.count}개 장면`}</span> : r.lines) },
  { key: 'status', header: '상태', width: 110, cell: (r) => (r.group ? null : <StatusBadge status={r.status} />) },
];

function Grouped() {
  const [by, setBy] = useState<GroupKey>('status');
  const nodes = groupBy(scenes, by);
  const [expanded, setExpanded] = useState<string[]>(['g:review']);
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <SegmentedControl
        label="묶는 기준"
        options={[
          { value: 'status', label: '상태' },
          { value: 'term', label: '학기' },
          { value: 'none', label: '묶지 않음' },
        ]}
        value={by}
        onValueChange={(v) => {
          setBy(v as GroupKey);
          setExpanded(groupBy(scenes, v as GroupKey).slice(0, 1).map((n) => n.id));
        }}
      />
      <TreeTable label={`장면 목록 — ${by === 'none' ? '묶지 않음' : by === 'status' ? '상태별' : '학기별'}`} columns={groupColumns} nodes={nodes} expanded={expanded} onExpandedChange={setExpanded} minWidth={560} />
    </div>
  );
}

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '표의 읽어 주는 이름' },
  { name: 'columns', type: 'TreeTableColumn<T>[]', required: true, description: '{ key, header, width?, align?, cell?(row, node) } — 첫 열이 들여쓰기와 펼침 화살표를 갖는다. cell 이 없으면 row[key] (첫 열은 label)' },
  { name: 'nodes', type: 'TreeTableNode<T>[]', required: true, description: '{ id, label, row, children? } — label 은 첫 열 글자, row 는 다른 열이 읽는 값' },
  { name: 'expanded · defaultExpanded · onExpandedChange', type: 'string[]', description: '펼친 행 id. 주면 제어' },
  { name: 'activeRowId · onRowActivate', type: 'string · (node) => void', description: '행 누름 / Enter. 편집 중인 행은 왼쪽 띠' },
  { name: 'empty', type: 'ReactNode', default: "'조건에 맞는 항목이 없어요'", description: '행이 없을 때' },
  { name: 'minWidth', type: 'number', description: '이보다 좁으면 표 안에서 가로 스크롤' },
];

export default function TreeTablePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TreeTable } from '@tenseigo/ui/backoffice/TreeTable';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="화살표를 누르거나 행에서 → · ← 로 펼치고 접어 보세요. 행을 누르거나 Enter 로 엽니다. 행 높이 · 열 폭은 DataTable 과 같아서 펼쳐도 열이 움직이지 않습니다."
          code={`<TreeTable
  label="교육 과정"
  columns={[
    { key: 'title', header: '이름' },                          // 첫 열 — 들여쓰기 + 펼침 화살표
    { key: 'kind', header: '종류', width: 80 },
    { key: 'scenes', header: '장면 수', width: 88, align: 'end' },
    { key: 'status', header: '상태', width: 110, cell: (r) => r.status && <StatusBadge status={r.status} /> },
  ]}
  nodes={[{ id: 't1', label: '초등학교 1학년 1학기', row: { kind: '학기', scenes: 5 }, children: [...] }]}
  expanded={expanded}
  onExpandedChange={setExpanded}
  onRowActivate={(node) => open(node.id)}
/>`}
        >
          <Demo />
        </Example>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 평평한 목록을 묶어 TreeTable 노드로 넘기고, 묶는 기준은 SegmentedControl 로 고릅니다.">
        <Example
          align="stretch"
          title="표 묶어 보기 — 상태별 · 학기별"
          description="묶음 행에는 개수만 두고 나머지 칸은 비웁니다. 기준을 바꾸면 첫 묶음만 펼쳐 둡니다. 「묶지 않음」은 들여쓰기 없는 평평한 표가 됩니다."
          code={`function groupBy(rows, key) {
  const keys = [...new Set(rows.map((r) => r[key]))];
  return keys.map((k) => {
    const members = rows.filter((r) => r[key] === k);
    return { id: \`g:\${k}\`, label: labelOf(k), row: { group: true, count: members.length }, children: members.map((r) => ({ id: r.id, label: r.ja, row: r })) };
  });
}

<SegmentedControl label="묶는 기준" options={[{ value: 'status', label: '상태' }, { value: 'term', label: '학기' }, { value: 'none', label: '묶지 않음' }]} value={by} onValueChange={setBy} />
<TreeTable label="장면 목록 — 상태별" columns={columns} nodes={groupBy(rows, by)} expanded={expanded} onExpandedChange={setExpanded} />`}
        >
          <div data-smoke-dynamic className="w-full">
            <Grouped />
          </div>
        </Example>
      </Section>

      <Section title="상태">
        <Example align="stretch" title="빈 표" code={`<TreeTable label="교육 과정" columns={columns} nodes={[]} empty="아직 학기가 없어요" />`}>
          <TreeTable label="빈 교육 과정" columns={columns} nodes={[]} empty="아직 학기가 없어요" minWidth={560} />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={props} />
      </Section>

      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            'table 에 role="treegrid", 행마다 aria-level · aria-setsize · aria-posinset, 자식이 있는 행은 aria-expanded 가 붙습니다 (WAI-ARIA APG Treegrid).',
            'Tab 자리는 하나입니다. 행에서 ↑↓ 로 행을 옮기고, → 는 닫힌 행을 펼치고 펼친 행 · 잎에서는 첫 칸으로, ← 는 펼친 행을 접고 아니면 부모 행으로 갑니다. Home · End 는 첫 · 끝 행입니다.',
            '칸에서는 ←→ 로 옆 칸(첫 칸에서 ← 는 행으로), ↑↓ 로 같은 열의 위아래 행, Home · End 로 그 행의 첫 · 끝 칸, Ctrl+Home · End 로 같은 열의 첫 · 끝 행에 갑니다. Enter 는 행을 엽니다.',
            '펼침 화살표는 따로 Tab 자리를 갖지 않습니다 — 키보드는 행의 ←→ 로 펼칩니다. 누르는 영역은 44 입니다.',
            '자식은 처음부터 다 받습니다. 수천 행이거나 서버에서 나눠 받아야 하면 DataTable 의 서버 페이지 나누기를 씁니다.',
          ]}
        />
      </Section>
    </>
  );
}
