import { JsonViewer } from '@tenseigo/ui/data-display/JsonViewer';
import contract from '@tenseigo/ui/data-display/JsonViewer.contract.json';
import { ContractPanel, Example, PageHeader, PropsTable, Section } from '../../kit';
import type { PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'JsonViewer',
  category: 'data-display',
  order: 31,
  description: '접고 펼치는 JSON 나무 — 값의 종류마다 색이 다르고, 지금 줄의 경로와 값을 복사합니다. 큰 배열은 「N개 더 보기」로 나눠 그리고, 값은 글자로만 그립니다.',
  status: 'beta',
};

// 문서용 작은 샘플 — 실제로는 장면 원본 · API 응답 · 고급(JSON) 칸의 값을 넘깁니다
const scene = {
  id: 'sc-m1-001',
  title: '첫 인사',
  order: 1,
  published: true,
  voice: null,
  lines: [
    { id: 'l1', speaker: 'sakura', ja: '{初|はじ}めまして', ko: '처음 뵙겠습니다' },
    { id: 'l2', speaker: 'me', ja: 'よろしくね', ko: '잘 부탁해' },
  ],
  note: '<b>굵게</b> 는 태그가 아니라 글자로 보입니다',
};
const big = { words: Array.from({ length: 240 }, (_, i) => `word-${i + 1}`) };

export default function JsonViewerPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { JsonViewer } from '@tenseigo/ui/data-display/JsonViewer';" />
      <Section title="예제">
        <Example
          align="stretch"
          description="줄을 누르거나 Enter 로 묶음을 펼치고 접습니다. 위 줄에 지금 줄의 경로가 보이고, 경로 복사 · 값 복사 버튼이 그 줄을 복사합니다(글자 값은 따옴표 없이, 묶음은 들여 쓴 JSON). 값 안의 HTML 은 해석하지 않고 글자 그대로 보입니다."
          code={{
            web: `<JsonViewer label="장면 원본" value={scene} expandDepth={2} />`,
            swift: `TJsonViewer("장면 원본", value: scene, expandDepth: 2)`,
            kotlin: `TJsonViewer(label = "장면 원본", value = scene, expandDepth = 2)`,
          }}
        >
          <JsonViewer className="w-full" label="장면 원본" value={scene} expandDepth={2} />
        </Example>
        <Example
          align="stretch"
          title="큰 배열"
          description="묶음마다 처음 pageSize 칸(기본 100)만 그리고 나머지는 「N개 더 보기」 줄 하나로 둡니다. 누르면 다음 묶음을 이어 그리고 포커스가 새로 보인 첫 칸으로 갑니다."
          code={{
            web: `<JsonViewer label="어휘 목록" value={{ words }} expandDepth={2} pageSize={50} />`,
            swift: `TJsonViewer("어휘 목록", value: ["words": words], expandDepth: 2, pageSize: 50)`,
            kotlin: `TJsonViewer(label = "어휘 목록", value = mapOf("words" to words), expandDepth = 2, pageSize = 50)`,
          }}
        >
          <div className="max-h-(--sheet-max-width) w-full overflow-y-auto">
            <JsonViewer label="어휘 목록" value={big} expandDepth={2} pageSize={50} />
          </div>
        </Example>
        <Example
          title="모두 닫고 시작 · 복사 없이"
          description="expandDepth={0} 이면 맨 위 묶음도 닫혀 있습니다. copyable={false} 면 위 줄이 없습니다."
          code={{
            web: `<JsonViewer label="응답" value={response} expandDepth={0} copyable={false} />`,
            swift: `TJsonViewer("응답", value: response, expandDepth: 0, copyable: false)`,
            kotlin: `TJsonViewer(label = "응답", value = response, expandDepth = 0, copyable = false)`,
          }}
        >
          <JsonViewer className="w-full max-w-sm" label="응답" value={{ ok: true, count: 3, items: ['a', 'b', 'c'] }} expandDepth={0} copyable={false} />
        </Example>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            'WAI-ARIA APG tree 그대로입니다. 펼친 줄만 납작하게 그리고 줄마다 깊이 · 자리(aria-level · aria-setsize · aria-posinset) · 펼침을 알립니다.',
            '↓ ↑ 줄 이동, → 펼치기 또는 첫 자식, ← 접기 또는 부모, Home · End, 글자로 찾기(이름 첫 글자). Enter · Space 로 펼치기 · 접기와 더 보기.',
            '복사 버튼은 줄 안이 아니라 위 줄에 둡니다 — 줄 하나가 Tab 한 자리라서 나무 안에 버튼을 끼우지 않습니다.',
            '색만으로 종류를 알리지 않습니다 — 글자 값은 따옴표, 묶음은 { } · [ ] 와 「N개」가 함께 보입니다.',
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
