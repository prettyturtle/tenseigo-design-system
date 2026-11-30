import { CopyButton } from '@tenseigo/ui/actions/CopyButton';
import { applyGridPatches, EditableGrid, type EditableGridColumn, type EditableGridPatch } from '@tenseigo/ui/backoffice/EditableGrid';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { scenes, type SceneRow } from './demo.ts';

export const meta: PageMeta = {
  title: 'EditableGrid',
  category: 'backoffice',
  order: 1.6,
  description: '고치는 표 — 엑셀처럼 칸을 화살표로 옮기며 바로 수정하고, 엑셀 · 구글 시트에서 복사한 칸을 붙여 넣습니다. 열마다 값을 검사해 맞지 않는 칸은 표시해 둡니다.',
  status: 'beta',
  isNew: true,
};

const TERMS = [...new Set(scenes.map((s) => s.term))].map((t) => ({ value: t, label: t }));

const columns: EditableGridColumn<SceneRow>[] = [
  { key: 'id', header: 'ID', width: 88, readOnly: true },
  { key: 'ja', header: '일본어 제목', validate: (v) => (String(v ?? '').trim() === '' ? '제목을 입력해 주세요.' : undefined) },
  { key: 'term', header: '학기', width: 120, type: 'select', options: TERMS },
  {
    key: 'lines',
    header: '대사 수',
    width: 96,
    type: 'number',
    validate: (v) => (v === null || !Number.isInteger(v) || (v as number) < 1 || (v as number) > 50 ? '대사 수는 1부터 50 사이로 입력해 주세요.' : undefined),
  },
  { key: 'updated', header: '수정한 날', width: 150, type: 'date' },
];

// 엑셀에서 두 행 네 칸을 복사한 것과 같은 글 — 셋째 칸의 「열둘」은 숫자가 아니라 오류로 표시된다
const SAMPLE = '購買でパンを買う\t2학기\t14\t2026-11-20\n図書室で静かに\t3학기\t열둘\t2026. 11. 21.';

function Demo() {
  const [rows, setRows] = useState(() => scenes.slice(0, 8));
  const [last, setLast] = useState<EditableGridPatch[]>([]);
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <EditableGrid
        label="장면 목록"
        columns={columns}
        rows={rows}
        rowId={(r) => r.id}
        onChange={(patches) => {
          setRows((rs) => applyGridPatches(rs, patches, (r) => r.id));
          setLast(patches);
        }}
        maxHeight={320}
        minWidth={640}
      />
      <div className="flex flex-wrap items-center gap-3">
        <CopyButton appearance="button" variant="secondary" size="sm" text={SAMPLE} label="예시 칸 복사" />
        <span className="text-caption text-text-muted">{last.length ? `마지막 변경: ${last.map((p) => `${p.rowId} ${p.key} → ${p.value ?? '(빈 칸)'}`).join(', ')}` : '아직 바뀐 칸이 없어요.'}</span>
      </div>
    </div>
  );
}

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '표의 읽어 주는 이름' },
  {
    name: 'columns',
    type: 'EditableGridColumn<T>[]',
    required: true,
    description: "{ key, header, type?('text' | 'number' | 'select' | 'date'), options?, width?, align?, readOnly?, format?(value, row), validate?(value, row) } — 편집기와 붙여넣기 해석이 type 을 따른다",
  },
  { name: 'rows · rowId', type: 'T[] · (row) => string', required: true, description: '행과 행의 고유 id. 표는 행을 고치지 않고 onChange 로 알린다' },
  { name: 'onChange', type: '(patches: { rowId, key, value }[]) => void', required: true, description: '수정 · 붙여넣기 · 비우기로 바뀐 칸을 한 번에. applyGridPatches(rows, patches, rowId) 로 반영한다' },
  { name: 'getValue', type: '(row, key) => string | number | null', default: 'row[key]', description: '칸 값 읽기' },
  { name: 'rowHeader', type: '(row, index) => string', default: '1부터 번호', description: '왼쪽 행 머리 글자' },
  { name: 'maxHeight · minWidth', type: 'number', description: '넘으면 표 안에서 스크롤 — 열 머리와 행 머리는 붙어 있다' },
];

export default function EditableGridPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { EditableGrid, applyGridPatches } from '@tenseigo/ui/backoffice/EditableGrid';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="칸을 누르고 화살표로 옮겨 보세요. Enter · F2 를 누르거나 바로 글자를 치면 수정이 시작되고, Enter 는 저장 후 아래 칸, Tab 은 저장 후 오른쪽 칸, Esc 는 취소입니다. 「예시 칸 복사」를 누른 뒤 제목 칸을 골라 Ctrl+V(⌘V) 로 붙여 넣으면, 숫자가 아닌 「열둘」만 오류 칸으로 남고 나머지는 열마다 값으로 바뀝니다(「2026. 11. 21.」 → 2026-11-21)."
          code={`const [rows, setRows] = useState(scenes);

<EditableGrid
  label="장면 목록"
  columns={[
    { key: 'id', header: 'ID', width: 88, readOnly: true },
    { key: 'ja', header: '일본어 제목', validate: (v) => (v ? undefined : '제목을 입력해 주세요.') },
    { key: 'term', header: '학기', width: 120, type: 'select', options: TERMS },
    { key: 'lines', header: '대사 수', width: 96, type: 'number' },
    { key: 'updated', header: '수정한 날', width: 150, type: 'date' },
  ]}
  rows={rows}
  rowId={(r) => r.id}
  onChange={(patches) => setRows((rs) => applyGridPatches(rs, patches, (r) => r.id))}
  maxHeight={320}
/>`}
        >
          <div data-smoke-dynamic className="w-full">
            <Demo />
          </div>
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={props} />
      </Section>

      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            'table 에 role="grid" · aria-multiselectable, 칸마다 role="gridcell" · aria-selected, 보기만 하는 칸은 aria-readonly, 값이 맞지 않는 칸은 aria-invalid 와 숨은 오류 문구가 붙습니다 (WAI-ARIA APG Grid).',
            'Tab 자리는 하나입니다. ↑↓←→ 한 칸, Home · End 행의 처음 · 끝, PageUp · PageDown 10행, Ctrl(⌘)+화살표 그 방향 끝, Ctrl+Home · End 표의 처음 · 끝. Shift 를 함께 누르면 선택을 넓힙니다. 마우스로 끌거나 Shift+누름으로도 넓힙니다.',
            'Enter · F2 · 글자 입력으로 수정을 시작합니다. 글자 · 숫자 열은 입력칸(TextField), 목록 열은 Select, 날짜 열은 DatePicker 가 칸 위에 열립니다. Enter 저장 후 아래(Shift+Enter 위), Tab 저장 후 오른쪽(Shift+Tab 왼쪽), Esc 취소, 칸 밖을 누르면 저장입니다.',
            '값이 맞지 않게 Enter 를 누르면 입력칸에 오류를 보이고 읽어 줍니다. 붙여넣기 · 칸 밖 누름으로 들어온 맞지 않는 값은 글자를 남긴 채 오류 칸이 되고, 지금 칸의 오류는 표 아래 줄에 보입니다.',
            'Ctrl+C 는 선택한 칸을 탭으로 나눈 글로 복사하고(= + - @ 로 시작하는 글 칸은 다른 표 프로그램에서 수식으로 돌지 않게 앞에 \' 를 붙이고, 이 표에 붙일 때는 뗍니다), Ctrl+V 는 선택의 왼쪽 위부터 채웁니다(한 칸을 넓은 선택에 붙이면 선택 전체). 보기만 하는 칸과 표 밖은 건너뛰고, 결과는 화면 읽기 프로그램에 알립니다. Delete · Backspace 는 선택한 칸을 비웁니다.',
            '한글처럼 입력기로 조합하는 글자는 칸에서 바로 치면 첫 글자를 받지 못합니다 — Enter 나 F2 로 수정을 연 뒤 입력합니다. 수식 · 행 추가는 없습니다.',
          ]}
        />
      </Section>
    </>
  );
}
