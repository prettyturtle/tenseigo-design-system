import { TreeSelect, type TreeNode } from '@tenseigo/ui/inputs/TreeSelect';
import contract from '@tenseigo/ui/inputs/TreeSelect.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'TreeSelect',
  category: 'inputs',
  order: 10.6,
  description: '나무 고르기 — 입력칸 모양 버튼을 누르면 칸 아래에 Tree 가 열립니다. 하나 고르기와 체크 상자로 여럿 고르기, 이름으로 찾기를 지원합니다.',
  status: 'beta',
  isNew: true,
};

const COURSE: TreeNode[] = [
  {
    id: 'kinder',
    label: '유치원',
    children: [
      { id: 'k-1', label: '인사하기', children: [{ id: 'k-1-1', label: '아침 인사' }, { id: 'k-1-2', label: '헤어질 때' }] },
      { id: 'k-2', label: '좋아하는 것', children: [{ id: 'k-2-1', label: '간식 고르기' }] },
    ],
  },
  {
    id: 'e1',
    label: '초등 1학년',
    children: [
      { id: 'e1-1', label: '학교 생활', children: [{ id: 'e1-1-1', label: '입학식' }, { id: 'e1-1-2', label: '급식 시간' }, { id: 'e1-1-3', label: '청소 당번', disabled: true }] },
      { id: 'e1-2', label: '친구', children: [{ id: 'e1-2-1', label: '놀이터에서' }] },
    ],
  },
  { id: 'm1', label: '중학 1학년', children: [{ id: 'm1-1', label: '부활동', children: [{ id: 'm1-1-1', label: '야구부 입부' }] }] },
];

function SingleDemo() {
  const [scene, setScene] = useState('');
  return (
    <div className="w-full max-w-sm">
      <TreeSelect label="장면" nodes={COURSE} value={scene} onValueChange={setScene} searchable placeholder="장면을 선택해 주세요" help={scene ? `고른 장면 id: ${scene}` : '「급식」 처럼 이름으로 찾을 수 있어요'} />
    </div>
  );
}

function MultiDemo() {
  const [ids, setIds] = useState<string[]>(['k-1-1', 'k-1-2']);
  return (
    <div className="w-full max-w-sm">
      <TreeSelect label="복습할 장면" multiple searchable nodes={COURSE} value={ids} onValueChange={setIds} defaultExpanded={['kinder']} help={`${ids.length}개 장면`} />
    </div>
  );
}

export default function TreeSelectPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TreeSelect } from '@tenseigo/ui/inputs/TreeSelect';" />
      <Section title="예제" description="키보드는 Tree 그대로입니다 — ↑↓ 줄, → 펼치기 · 첫 자식, ← 접기 · 부모, Home · End, 글자로 찾기. 찾기 칸에서 ↓ 를 누르면 나무로 갑니다. Esc 나 바깥을 누르면 닫히고 칸으로 돌아갑니다.">
        <Example
          title="하나 고르기 — 찾기 칸"
          description="잎(장면)을 누르면 고르고 닫힙니다. 자식이 있는 줄(급 · 단원)을 누르면 펼치기만 합니다(selectableParents 로 바꿀 수 있음). 찾으면 맞는 길만 남기고 펼칩니다. 앱은 넓은 화면(아이패드 · 맥)에서 칸에 붙는 팝오버로, 휴대폰에서 아래 시트로 엽니다."
          code={{
            web: `<TreeSelect label="장면" nodes={course} value={scene} onValueChange={setScene} searchable placeholder="장면을 선택해 주세요" />`,
            swift: `TTreeSelect("장면", nodes: course, value: $scene, searchable: true, placeholder: "장면을 선택해 주세요")`,
            kotlin: `TTreeSelect(label = "장면", nodes = course, value = scene, onValueChange = { scene = it }, searchable = true, placeholder = "장면을 선택해 주세요")`,
          }}
        >
          <SingleDemo />
        </Example>
        <Example
          title="여럿 고르기 — 체크 상자"
          description="multiple 이면 줄마다 체크 상자(켜짐 · 꺼짐 · 일부)입니다. 값은 체크한 잎 id 이고 부모는 잎에서 계산합니다. 칸에는 「첫 이름 외 n개」, 아래 줄에 「선택 해제」 · 「닫기」. 찾는 중에 부모 줄을 켜면 보이는 잎만 켜집니다."
          code={{
            web: `<TreeSelect label="복습할 장면" multiple searchable nodes={course} value={ids} onValueChange={setIds} />   // ['k-1-1', 'k-1-2']`,
            swift: `TTreeSelect("복습할 장면", nodes: course, multiple: true, value: $ids, searchable: true)   // 잎 id`,
            kotlin: `TTreeSelect(label = "복습할 장면", nodes = course, multiple = true, value = ids, onValueChange = { ids = it }, searchable = true)`,
          }}
        >
          <MultiDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <TreeSelect className="w-full" label="장면" nodes={COURSE} />
          </Variant>
          <Variant label="selected">
            <TreeSelect className="w-full" label="장면" nodes={COURSE} defaultValue="e1-1-2" />
          </Variant>
          <Variant label="multiple">
            <TreeSelect className="w-full" label="장면" multiple nodes={COURSE} defaultValue={['e1-1-1', 'e1-1-2', 'm1-1-1']} />
          </Variant>
          <Variant label="error">
            <TreeSelect className="w-full" label="장면" nodes={COURSE} status="error" help="장면을 선택해 주세요" />
          </Variant>
          <Variant label="disabled">
            <TreeSelect className="w-full" label="장면" nodes={COURSE} defaultValue="k-1-1" disabled />
          </Variant>
        </VariantGrid>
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
