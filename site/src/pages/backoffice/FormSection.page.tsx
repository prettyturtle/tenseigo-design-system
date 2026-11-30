import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { FormSection } from '@tenseigo/ui/backoffice/FormSection';
import { SortableList } from '@tenseigo/ui/backoffice/SortableList';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Select } from '@tenseigo/ui/inputs/Select';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'FormSection',
  category: 'backoffice',
  order: 7,
  description: '설정·편집 폼의 한 묶음 — 넓으면 왼쪽 제목·설명과 오른쪽 입력칸 카드, 좁으면 위아래로 쌓입니다. 폭 기준은 화면이 아니라 놓인 칸입니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'title', type: 'string', required: true, description: '묶음 제목 (section 의 이름이 된다)' },
  { name: 'description', type: 'ReactNode', description: '이 묶음이 무엇을 정하는지' },
  { name: 'columns', type: '1 | 2', default: '1', description: '2 면 넓을 때 입력칸을 두 줄로 나란히' },
  { name: 'footer', type: 'ReactNode', description: '아래 막대 (저장 · 취소)' },
  { name: 'children', type: 'ReactNode', required: true, description: '입력칸들' },
];

function Demo() {
  const [saving, setSaving] = useState(false);
  // 취소는 입력칸을 처음 값으로 — 처음 값만 준 입력칸이라 key 를 바꿔 다시 그린다
  const [round, setRound] = useState(0);
  return (
    <FormSection
      key={round}
      title="장면 정보"
      description="학습자 화면의 제목과 학기 시간표 위치를 정합니다. 배포 뒤에 바꾸면 다음 업데이트에 반영됩니다."
      columns={2}
      footer={
        <>
          <Button size="sm" variant="ghost" disabled={saving} onClick={() => setRound((n) => n + 1)}>
            취소
          </Button>
          <Button
            size="sm"
            loading={saving}
            onClick={() => {
              setSaving(true);
              setTimeout(() => {
                setSaving(false);
                toast.success('장면 정보를 저장했어요');
              }, 900);
            }}
          >
            저장
          </Button>
        </>
      }
    >
      <TextField label="제목 (일본어)" variant="ja" defaultValue="放課後の部活" />
      <TextField label="제목 (한국어)" defaultValue="방과 후 동아리" />
      <Select
        label="학기"
        defaultValue="t1"
        options={[
          { value: 't1', label: '1학기' },
          { value: 'summer', label: '여름방학' },
          { value: 't2', label: '2학기' },
          { value: 't3', label: '3학기' },
        ]}
      />
      <TextField label="순서" defaultValue="4" inputMode="numeric" help="같은 학기 안에서 몇 번째 장면인지" />
    </FormSection>
  );
}

/** 반복 입력 줄 — 줄마다 입력칸 · 빼기, 손잡이로 순서 바꾸기. 줄을 더하면 새 칸에, 빼면 바로 위 칸(없으면 추가 버튼)에 포커스 */
const MAX_ANSWERS = 5;
function Repeater() {
  const next = useRef(3);
  const fields = useRef(new Map<string, HTMLInputElement | HTMLTextAreaElement>());
  const addButton = useRef<HTMLButtonElement>(null);
  const [rows, setRows] = useState([
    { id: 'a1', label: '', value: '部活に行く' },
    { id: 'a2', label: '', value: 'クラブに行く' },
  ]);
  const focusLater = (id: string | null) => requestAnimationFrame(() => (id ? fields.current.get(id)?.focus() : addButton.current?.focus()));
  const add = () => {
    const id = `a${next.current++}`;
    setRows([...rows, { id, label: '', value: '' }]);
    focusLater(id);
  };
  const remove = (i: number) => {
    setRows(rows.filter((_, k) => k !== i));
    focusLater(rows[i - 1]?.id ?? rows[i + 1]?.id ?? null);
  };
  // SortableList 의 손잡이 이름 · 안내에 쓰는 이름 — 칸의 값(없으면 몇 번째)
  const named = rows.map((r, i) => ({ ...r, label: r.value || `다른 정답 ${i + 1}` }));
  return (
    <FormSection title="다른 정답" description="정답으로 인정할 다른 표현을 적습니다. 위에 있을수록 먼저 보여 줍니다.">
      <div className="flex flex-col gap-2">
        <SortableList
          label="다른 정답 순서"
          items={named}
          onReorder={(items) => setRows(items)}
          renderItem={(r, i) => (
            <span className="flex min-w-0 items-center gap-2">
              <TextField
                ref={(el) => {
                  if (el) fields.current.set(r.id, el);
                  else fields.current.delete(r.id);
                }}
                className="min-w-0 flex-1"
                label={`다른 정답 ${i + 1}`}
                hideLabel
                variant="ja"
                value={rows[i]!.value}
                onValueChange={(v) => setRows(rows.map((x) => (x.id === r.id ? { ...x, value: v } : x)))}
              />
              <IconButton size="sm" variant="ghost" icon={Trash2} label={`다른 정답 ${i + 1} 삭제`} onClick={() => remove(i)} />
            </span>
          )}
        />
        <div>
          <Button ref={addButton} size="sm" variant="secondary" leadingIcon={Plus} disabled={rows.length >= MAX_ANSWERS} onClick={add}>
            다른 정답 추가
          </Button>
          <span className="ml-3 text-caption text-text-subtle tabular-nums">{`${rows.length}/${MAX_ANSWERS}`}</span>
        </div>
      </div>
    </FormSection>
  );
}

export default function FormSectionPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FormSection } from '@tenseigo/ui/backoffice/FormSection';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="입력칸은 inputs 의 TextField · Select 를 그대로 씁니다. 저장을 누르면 버튼 폭이 그대로인 채 로딩이 겹치고, 취소를 누르면 입력칸이 처음 값으로 돌아갑니다."
          code={`<FormSection
  title="장면 정보"
  description="학습자 화면의 제목과 학기 시간표 위치를 정합니다."
  columns={2}
  footer={<><Button size="sm" variant="ghost">취소</Button><Button size="sm">저장</Button></>}
>
  <TextField label="제목 (일본어)" variant="ja" />
  <TextField label="제목 (한국어)" />
  <Select label="학기" options={terms} />
  <TextField label="순서" inputMode="numeric" />
</FormSection>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="좁은 칸에서" description="사이드 패널처럼 좁은 곳에 놓으면 제목이 위로, 입력칸이 한 줄로 쌓입니다. 화면 폭이 아니라 이 칸의 폭을 봅니다(container query).">
        <Example code={`<div className="w-80"><FormSection title="음성" description="…">…</FormSection></div>`}>
          <div className="w-full max-w-80">
            <FormSection title="음성" description="이 장면 대사에 쓸 목소리." columns={2}>
              <Select
                label="목소리"
                defaultValue="mio"
                options={[
                  { value: 'mio', label: '미오 (ElevenLabs)' },
                  { value: 'haruto', label: '하루토 (ElevenLabs)' },
                ]}
              />
              <TextField label="검수 기준" defaultValue="85" unit="%" />
            </FormSection>
          </div>
        </Example>
      </Section>
      <Section title="만들어 쓰는 예" description="새 부품 없이 FormSection 안에 SortableList · TextField · IconButton · Button 을 조합합니다.">
        <Example
          align="stretch"
          title="반복 입력 줄 — 더하기 · 빼기 · 순서"
          description="줄마다 입력칸과 삭제 버튼을 두고, 손잡이로 순서를 바꿉니다(Space 로 들고 ↑↓). 줄을 더하면 새 칸으로, 빼면 바로 위 칸으로 포커스가 갑니다. 다 채우면 추가 버튼이 꺼지고 옆에 개수를 보입니다."
          code={`<FormSection title="다른 정답" description="정답으로 인정할 다른 표현을 적습니다.">
  <SortableList
    label="다른 정답 순서"
    items={rows.map((r, i) => ({ ...r, label: r.value || \`다른 정답 \${i + 1}\` }))}
    onReorder={setRows}
    renderItem={(r, i) => (
      <span className="flex min-w-0 items-center gap-2">
        <TextField label={\`다른 정답 \${i + 1}\`} hideLabel variant="ja" value={r.value} onValueChange={(v) => update(r.id, v)} className="min-w-0 flex-1" />
        <IconButton size="sm" variant="ghost" icon={Trash2} label={\`다른 정답 \${i + 1} 삭제\`} onClick={() => remove(i)} />
      </span>
    )}
  />
  <Button size="sm" variant="secondary" leadingIcon={Plus} disabled={rows.length >= 5} onClick={add}>다른 정답 추가</Button>
</FormSection>`}
        >
          <div data-smoke-dynamic className="w-full">
            <Repeater />
          </div>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes items={['section 에 제목이 이름으로 붙어 읽기 프로그램의 구역 목록에 나옵니다.', '입력칸의 접근성(라벨·도움말·입력기 처리)은 TextField · Select 가 맡습니다.']} />
      </Section>
    </>
  );
}
