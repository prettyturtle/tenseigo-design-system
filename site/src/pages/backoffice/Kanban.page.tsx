import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { Tag } from '@tenseigo/ui/data-display/Tag';
import { Kanban, type KanbanColumn, type KanbanMove } from '@tenseigo/ui/backoffice/Kanban';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Kanban',
  category: 'backoffice',
  order: 47,
  description: '열(상태)마다 카드를 쌓고, 손잡이를 끌어 열 안 순서와 열을 바꾸는 칸반 보드입니다. 키보드로도 들고 옮기고 놓을 수 있습니다.',
  status: 'beta',
  isNew: true,
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '보드의 읽어 주는 이름' },
  { name: 'columns', type: '{ id: string; title: string; limit?: number }[]', required: true, description: '열. limit 을 주면 머리에 「카드 수/최대」가 보이고, 넘으면 경고 색이 된다(옮기기는 막지 않는다)' },
  { name: 'items', type: '{ id: string; label: string; column: string }[]', required: true, description: '카드. 열 안 순서는 배열 순서, label 은 손잡이 이름과 화면 읽기 안내에 쓴다' },
  { name: 'onMove', type: '(items, move) => void', required: true, description: '놓았을 때 새 items 와 { id, from, to } — 부모가 items 를 바꿔야 카드가 옮겨진다' },
  { name: 'renderItem', type: '(item) => ReactNode', description: '카드 내용 (손잡이 오른쪽). 없으면 label 한 줄' },
  { name: 'onAdd', type: '(columnId) => void', description: '주면 열 아래에 「카드 추가」 버튼' },
  { name: 'renderAdd', type: '(column) => ReactNode', description: '열 아래 칸을 직접 채운다 (onAdd 버튼 대신)' },
  { name: 'emptyText', type: 'string', default: "'카드가 없어요'", description: '빈 열 안내' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '옮길 수 없음' },
];

const COLUMNS: KanbanColumn[] = [
  { id: 'todo', title: '할 일' },
  { id: 'doing', title: '편집 중', limit: 3 },
  { id: 'review', title: '원어민 검수' },
  { id: 'done', title: '배포 대기' },
];

interface Scene {
  id: string;
  label: string;
  column: string;
  term: string;
  owner: string;
}

const SCENES: Scene[] = [
  { id: 's1', label: '입학식', column: 'done', term: '중1 1학기', owner: '김하늘' },
  { id: 's2', label: '첫 수업', column: 'review', term: '중1 1학기', owner: '이도윤' },
  { id: 's3', label: '급식 시간', column: 'doing', term: '중1 1학기', owner: '김하늘' },
  { id: 's4', label: '방과 후 배구부', column: 'doing', term: '중1 1학기', owner: '박서연' },
  { id: 's5', label: '비 오는 하굣길', column: 'todo', term: '중1 1학기', owner: '이도윤' },
  { id: 's6', label: '벚꽃 장면', column: 'todo', term: '계절 장면', owner: '박서연' },
];

function SceneCard({ scene }: { scene: Scene }) {
  return (
    <span className="flex min-w-0 flex-col gap-2">
      <span className="truncate text-body font-semibold">{scene.label}</span>
      <span className="flex items-center gap-2">
        <Tag size="sm">{scene.term}</Tag>
        <Avatar name={scene.owner} size="sm" className="ml-auto" />
      </span>
    </span>
  );
}

function Demo() {
  const [items, setItems] = useState(SCENES);
  const [last, setLast] = useState<KanbanMove | null>(null);
  const title = (id: string) => COLUMNS.find((c) => c.id === id)?.title ?? id;
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <Kanban
        label="1학기 장면 작업"
        columns={COLUMNS}
        items={items}
        onMove={(next, move) => {
          setItems(next);
          setLast(move);
        }}
        renderItem={(s) => <SceneCard scene={s} />}
        onAdd={(column) => setItems((list) => [...list, { id: `n${list.length + 1}`, label: `새 장면 ${list.length + 1}`, column, term: '중1 1학기', owner: '김하늘' }])}
      />
      <p className="text-caption text-text-muted" aria-live="polite">
        {last ? `${items.find((s) => s.id === last.id)?.label ?? ''}: ${title(last.from.column)} ${last.from.index + 1}번째 → ${title(last.to.column)} ${last.to.index + 1}번째` : '카드를 옮기면 여기에 옮긴 내용이 보여요.'}
      </p>
    </div>
  );
}

export default function KanbanPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Kanban } from '@tenseigo/ui/backoffice/Kanban';" />
      <AdminNote />
      <Section title="예제">
        <Example
          description="카드 왼쪽 손잡이를 끌어 같은 열 안이나 다른 열로 옮겨 보세요. 「편집 중」은 최대 3개라 넘으면 수 표시가 경고 색이 됩니다. 키보드로는 손잡이에 Tab → Space 로 들고 ←→ 로 다른 열, ↑↓ 로 순서를 옮긴 뒤 Space 로 놓습니다(Esc 는 취소). 좁은 화면에서는 보드가 옆으로 굴러갑니다."
          code={`const [scenes, setScenes] = useState(initial);

<Kanban
  label="1학기 장면 작업"
  columns={[
    { id: 'todo', title: '할 일' },
    { id: 'doing', title: '편집 중', limit: 3 },
    { id: 'review', title: '원어민 검수' },
    { id: 'done', title: '배포 대기' },
  ]}
  items={scenes}                        // { id, label, column, … }[] — 열 안 순서는 배열 순서
  onMove={(next, move) => setScenes(next)} // move = { id, from: { column, index }, to: { column, index } }
  renderItem={(s) => <SceneCard scene={s} />}
  onAdd={(column) => openNewScene(column)}
/>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="상태">
        <Example title="빈 열 · 비활성" code={`<Kanban disabled label="배포된 학기" columns={columns} items={[]} onMove={…} />`}>
          <div className="w-full min-w-0">
            <Kanban disabled label="배포된 학기" columns={COLUMNS.slice(0, 2)} items={[]} onMove={() => {}} />
          </div>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '손잡이는 「{카드} 이동」 단추입니다. Space(또는 Enter)로 들고, ←→ 로 옆 열, ↑↓ · Home · End 로 열 안 자리를 옮기고, Space 로 놓습니다. Esc 나 다른 곳으로 Tab 하면 취소됩니다.',
            '들 때 · 옮길 때 · 놓을 때 「원어민 검수 2번째로 옮겼어요」처럼 앱 공용 알림 영역(announce, 바로 읽기)으로 읽어 줍니다. 손잡이 설명(aria-describedby)이 이 사용법을 알려 줍니다.',
            '열마다 묶음 이름은 열 제목이고, 목록 이름에 카드 수가 들어 있습니다. 최대를 넘으면 「카드 4개, 최대 3개를 넘었어요」로 읽어 줍니다 — 색만으로 알리지 않습니다.',
            '끌기는 손잡이에서만 시작합니다 — 카드 안의 링크 · 단추는 그대로 눌립니다. 끄는 카드가 보드 좌우 끝에 닿으면 보드가 옆으로 굴러갑니다.',
            '놓을 자리에 점선 칸이 미리 보이고, 백오피스라 튕김 없이 자리만 바뀝니다.',
          ]}
        />
      </Section>
    </>
  );
}
