import { Tree, type TreeNode } from '@tenseigo/ui/data-display/Tree';
import contract from '@tenseigo/ui/data-display/Tree.contract.json';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Tree',
  category: 'data-display',
  order: 21,
  description: '펼쳐 보는 계층 (급 → 단원 → 장면). 줄 하나를 고르고, 원하면 줄마다 세 갈래 체크 상자를 둡니다. 키보드는 WAI-ARIA tree 그대로 — 화살표 · Home · End · 글자로 찾기.',
  status: 'beta',
};

const curriculum: TreeNode[] = [
  {
    id: 'n5',
    label: 'N5',
    trailing: <Badge tone="neutral" count={5} label="장면 5개" />,
    children: [
      {
        id: 'n5-1',
        label: '단원 1 · 인사',
        children: [
          { id: 's1', label: 'はじめまして', lang: 'ja' },
          { id: 's2', label: 'おはよう', lang: 'ja' },
          { id: 's3', label: 'ありがとう', lang: 'ja' },
        ],
      },
      {
        id: 'n5-2',
        label: '단원 2 · 학교',
        children: [
          { id: 's4', label: '教室', lang: 'ja' },
          { id: 's5', label: '図書館', lang: 'ja', disabled: true },
        ],
      },
    ],
  },
  {
    id: 'n4',
    label: 'N4',
    children: [{ id: 'n4-1', label: '단원 1 · 동아리', children: [{ id: 's6', label: '部活', lang: 'ja' }] }],
  },
];

function Pick() {
  const [selected, setSelected] = useState<string | null>('s2');
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Tree nodes={curriculum} label="교육 과정" defaultExpanded={['n5', 'n5-1']} selected={selected} onSelectedChange={setSelected} />
      <p className="text-caption text-text-muted">고른 줄: {selected ?? '없음'}</p>
    </div>
  );
}

function Check() {
  const [checked, setChecked] = useState<string[]>(['s1']);
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Tree nodes={curriculum} label="배포할 장면" checkable defaultExpanded={['n5', 'n5-1', 'n5-2']} checked={checked} onCheckedChange={setChecked} />
      <p className="text-caption text-text-muted">체크한 장면 {checked.length}개</p>
    </div>
  );
}

export default function TreePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Tree, type TreeNode } from '@tenseigo/ui/data-display/Tree';" />

      <Section title="예제">
        <Example
          title="하나 고르기"
          description="줄을 누르거나 Enter 로 고릅니다. › 를 누르거나 → 로 펼치고 ← 로 접습니다. 줄에 포커스를 두고 글자를 치면 그 글자로 시작하는 줄로 갑니다."
          code={{
            web: `<Tree
  label="교육 과정"
  nodes={[{ id: 'n5', label: 'N5', children: [{ id: 'n5-1', label: '단원 1 · 인사', children: [{ id: 's1', label: 'はじめまして', lang: 'ja' }] }] }]}
  defaultExpanded={['n5']}
  selected={selected}
  onSelectedChange={setSelected}
/>`,
            swift: `TTree("교육 과정", nodes: curriculum, expanded: $expanded, selection: $selected)`,
            kotlin: `TTree(label = "교육 과정", nodes = curriculum, expanded = expanded, onExpandedChange = { expanded = it }, selected = selected, onSelectedChange = { selected = it })`,
          }}
        >
          <Pick />
        </Example>
        <Example
          title="체크 상자 (세 갈래)"
          description="체크는 잎(장면) id 로 주고받고, 부모는 잎에서 계산합니다 — 다 켜지면 켜짐, 일부면 ―. 부모를 누르면 다 켜거나 다 끕니다. 비활성 장면은 그대로 둡니다. 키보드는 Space."
          code={{
            web: `<Tree label="배포할 장면" nodes={curriculum} checkable checked={checked} onCheckedChange={setChecked} />`,
            swift: `TTree("배포할 장면", nodes: curriculum, expanded: $expanded, checked: $checked)`,
            kotlin: `TTree(label = "배포할 장면", nodes = curriculum, checkable = true, checked = checked, onCheckedChange = { checked = it })`,
          }}
        >
          <Check />
        </Example>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>Tab 자리는 계층 전체에 하나입니다. 들어오면 마지막에 포커스한 줄(없으면 고른 줄, 없으면 첫 줄)로 갑니다.</li>
          <li>↓ ↑ 보이는 줄 이동 · → 펼치기 또는 첫 자식 · ← 접기 또는 부모 · Home · End · 글자로 찾기(0.5초 안에 이어 치면 한 낱말).</li>
          <li>줄마다 깊이 · 자리(「3개 중 2번째」) · 펼침 · 고름을 읽습니다. 체크는 줄의 상태(켜짐 · 꺼짐 · 일부)로 읽히고, 체크 상자는 따로 Tab 자리를 갖지 않습니다.</li>
          <li>비활성 줄은 포커스는 가지만 고르거나 체크할 수 없습니다. 닫힌 자식은 읽지 않습니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Tree.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
