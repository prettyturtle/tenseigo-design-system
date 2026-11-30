import { SortableList } from '@tenseigo/ui/backoffice/SortableList';
import { StatusBadge } from '@tenseigo/ui/backoffice/StatusBadge';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'SortableList',
  category: 'backoffice',
  order: 41,
  description: '손잡이를 끌어 장면·문제 순서를 바꾸는 목록입니다. 끄는 동안 다른 줄이 비켜 주고, 키보드로도 들고 옮기고 놓을 수 있습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'items', type: '{ id: string; label: string }[]', required: true, description: '항목. label 은 손잡이 이름과 화면 읽기 안내에 쓴다' },
  { name: 'onReorder', type: '(items) => void', required: true, description: '놓았을 때 새 순서 — 부모가 items 를 바꿔야 순서가 바뀐다' },
  { name: 'renderItem', type: '(item, index) => ReactNode', required: true, description: '한 줄 내용 (손잡이 오른쪽)' },
  { name: 'label', type: 'string', required: true, description: '목록의 읽어 주는 이름' },
  { name: 'autoScroll', type: 'boolean', default: 'true', description: '끌어서 목록 끝에 닿으면 굴린다' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '순서를 바꿀 수 없음' },
];

interface Scene {
  id: string;
  label: string;
  status: 'draft' | 'review' | 'published';
}

const SCENES: Scene[] = [
  { id: 's1', label: '입학식', status: 'published' },
  { id: 's2', label: '첫 수업', status: 'published' },
  { id: 's3', label: '급식 시간', status: 'review' },
  { id: 's4', label: '방과 후 배구부', status: 'draft' },
  { id: 's5', label: '비 오는 하굣길', status: 'draft' },
];

function Demo() {
  const [items, setItems] = useState(SCENES);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SortableList
        label="1학기 장면 순서"
        items={items}
        onReorder={setItems}
        renderItem={(it, i) => (
          <span className="flex min-w-0 items-center gap-3">
            <span className="w-5 text-caption text-text-subtle tabular-nums">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-body">{it.label}</span>
            <StatusBadge status={it.status} />
          </span>
        )}
      />
      <p className="text-caption text-text-muted">지금 순서: {items.map((s) => s.label).join(' → ')}</p>
    </div>
  );
}

export default function SortableListPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SortableList } from '@tenseigo/ui/backoffice/SortableList';" />
      <AdminNote />
      <Section title="예제">
        <Example
          description="왼쪽 손잡이를 끌어 보세요. 키보드로는 손잡이에 Tab → Space 로 들고 ↑↓ 로 옮긴 뒤 Space 로 놓습니다(Esc 는 취소)."
          code={`const [scenes, setScenes] = useState(initial);

<SortableList
  label="1학기 장면 순서"
  items={scenes}               // { id, label, … }[]
  onReorder={setScenes}        // 놓았을 때 새 순서
  renderItem={(s, i) => <SceneRow index={i} scene={s} />}
/>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="상태">
        <Example title="비활성" code={`<SortableList disabled label="배포된 학기" items={scenes} onReorder={…} renderItem={…} />`}>
          <div className="w-full max-w-md">
            <SortableList disabled label="배포된 학기" items={SCENES.slice(0, 3)} onReorder={() => {}} renderItem={(it) => <span className="text-body">{it.label}</span>} />
          </div>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '손잡이는 「{항목} 순서 변경」 단추입니다. Space(또는 Enter)로 들고, ↑↓ · Home · End 로 옮기고, Space 로 놓습니다. Esc 나 다른 곳으로 Tab 하면 취소됩니다.',
            '들 때 · 옮길 때 · 놓을 때 「3번째에서 5번째로 옮겼어요」처럼 앱 공용 알림 영역(announce, 바로 읽기)으로 읽어 줍니다. 손잡이 설명(aria-describedby)이 이 사용법을 알려 줍니다.',
            '끌기는 손잡이에서만 시작합니다 — 줄 안의 링크 · 단추는 그대로 눌립니다. 끄는 줄이 목록 끝에 닿으면 목록(또는 화면)이 굴러갑니다.',
            '놓을 자리에 점선 칸이 미리 보이고, 비켜 주는 줄만 base · standard 로 움직입니다(백오피스라 스프링 없음).',
          ]}
        />
      </Section>
    </>
  );
}
