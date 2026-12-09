import { Cascader, type CascaderOption } from '@tenseigo/ui/inputs/Cascader';
import contract from '@tenseigo/ui/inputs/Cascader.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Cascader',
  category: 'inputs',
  order: 31,
  description: '계층 고르기 (급 → 단원 → 장면) — Select 와 같은 칸을 누르면 단계마다 목록이 옆으로 이어집니다. 값은 고른 경로, 모든 단계를 한 번에 찾는 검색칸을 둘 수 있습니다.',
  status: 'beta',
};

// 문서용 작은 샘플 — 실제 화면은 교육 과정(학기 · 단원 · 장면) 데이터를 서버에서 받아 넘깁니다
const curriculum: CascaderOption[] = [
  {
    value: 'n5',
    label: 'N5',
    children: [
      {
        value: 'n5-1',
        label: '단원 1 · 인사',
        children: [
          { value: 's1', label: 'はじめまして', lang: 'ja', keywords: ['처음 뵙겠습니다'] },
          { value: 's2', label: 'おはよう', lang: 'ja', keywords: ['아침 인사'] },
        ],
      },
      {
        value: 'n5-2',
        label: '단원 2 · 학교',
        children: [
          { value: 's3', label: '教室', lang: 'ja', keywords: ['교실'] },
          { value: 's4', label: '宿題', lang: 'ja', keywords: ['숙제'], disabled: true },
        ],
      },
    ],
  },
  {
    value: 'n4',
    label: 'N4',
    children: [{ value: 'n4-1', label: '단원 1 · 여행', children: [{ value: 's5', label: '駅で', lang: 'ja', keywords: ['역에서'] }] }],
  },
  { value: 'n3', label: 'N3 (준비 중)', disabled: true, children: [] },
];
const LEVELS = ['급', '단원', '장면'];

function Pick() {
  const [path, setPath] = useState<string[]>(['n5', 'n5-1', 's2']);
  return (
    <div className="w-full max-w-sm">
      <Cascader label="장면" options={curriculum} levels={LEVELS} value={path} onValueChange={setPath} help={`값: [${path.map((v) => `'${v}'`).join(', ')}]`} />
    </div>
  );
}

export default function CascaderPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Cascader } from '@tenseigo/ui/inputs/Cascader';" />
      <Section title="예제">
        <Example
          description="칸을 누르면 고른 경로의 마지막 목록에 포커스가 갑니다. 목록에서 칸을 짚으면 그 자식이 바로 오른쪽에 보이고, 끝 칸을 누르면 고르고 닫힙니다. 앱은 넓은 화면(아이패드 · 맥)에서 칸에 붙는 팝오버로, 휴대폰에서 아래 시트로 엽니다."
          code={{
            web: `const [path, setPath] = useState<string[]>([]);
<Cascader
  label="장면"
  options={curriculum} // { value, label, children? }[]
  levels={['급', '단원', '장면']}
  value={path}
  onValueChange={setPath}
/>`,
            swift: `@State private var path: [String] = []

TCascader("장면", options: curriculum, levels: ["급", "단원", "장면"], path: $path)`,
            kotlin: `var path by remember { mutableStateOf(emptyList<String>()) }

TCascader(
  label = "장면",
  options = curriculum,
  levels = listOf("급", "단원", "장면"),
  path = path,
  onPathChange = { path = it },
)`,
          }}
        >
          <Pick />
        </Example>
        <Example
          title="모든 단계 검색"
          description="searchable 이면 창 맨 위에 검색칸이 생깁니다. 어느 단계의 이름이나 keywords 에 맞아도 그 아래 끝 칸들이 경로 한 줄씩 나옵니다(「학교」 → 단원 2 의 장면). ↓ 로 결과로, Enter 로 고릅니다."
          code={{
            web: `<Cascader label="장면" options={curriculum} levels={levels} searchable searchPlaceholder="장면 · 단원 검색" />`,
            swift: `TCascader("장면", options: curriculum, levels: levels, path: $path, searchable: true)`,
            kotlin: `TCascader(label = "장면", options = curriculum, levels = levels, path = path, onPathChange = { path = it }, searchable = true)`,
          }}
        >
          <div className="w-full max-w-sm">
            <Cascader label="장면" options={curriculum} levels={LEVELS} searchable searchPlaceholder="장면 · 단원 검색" />
          </div>
        </Example>
        <Example
          title="중간 단계도 고르기"
          description="changeOnSelect 면 단원처럼 끝이 아닌 칸도 값이 됩니다. 누르면 그 칸까지가 값이 되고 창은 열려 있어 더 들어갈 수 있습니다. 키보드는 Enter 가 고르기, → 가 펼치기입니다."
          code={{
            web: `<Cascader label="범위" options={curriculum} levels={levels} changeOnSelect />`,
            swift: `TCascader("범위", options: curriculum, levels: levels, path: $path, changeOnSelect: true)`,
            kotlin: `TCascader(label = "범위", options = curriculum, levels = levels, path = path, onPathChange = { path = it }, changeOnSelect = true)`,
          }}
        >
          <div className="w-full max-w-sm">
            <Cascader label="범위" options={curriculum} levels={LEVELS} changeOnSelect defaultValue={['n5', 'n5-2']} />
          </div>
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <Cascader className="w-full" label="장면" options={curriculum} help="안 골랐을 때" />
          </Variant>
          <Variant label="focused">
            <Cascader className="w-full" label="장면" options={curriculum} defaultValue={['n4', 'n4-1', 's5']} focusVisual help="포커스 고리" />
          </Variant>
          <Variant label="error">
            <Cascader className="w-full" label="장면" options={curriculum} status="error" help="장면을 선택해 주세요" />
          </Variant>
          <Variant label="disabled">
            <Cascader className="w-full" label="장면" options={curriculum} defaultValue={['n5', 'n5-1', 's1']} disabled help="배포된 문제는 바꿀 수 없어요" />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            'WAI-ARIA APG 에 계층 고르기 패턴이 따로 없어, 칸(button aria-haspopup=dialog)이 여는 비모달 대화상자 안에 단계마다 listbox 를 둡니다. 목록 안은 APG listbox, 목록 사이는 APG menu 의 하위 메뉴처럼 ←→ 로 오갑니다.',
            '목록 안 ↑↓ · Home · End · 글자로 찾기. → · Enter 는 자식 목록으로, ← 는 부모 목록으로. 끝 칸에서 Enter · Space 로 고릅니다.',
            '목록 하나가 Tab 한 자리이고, 짚은 칸은 aria-activedescendant 로 알립니다. 목록마다 levels 이름(「급」 · 「단원」 · 「장면」)으로 읽힙니다.',
            'Esc 는 창만 닫고 칸으로 포커스를 돌려줍니다. Tab 으로 창 밖으로 나가면 닫힙니다. 비활성 칸은 짚기와 검색에서 건너뜁니다.',
          ]}
        />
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
