import { Button } from '@tenseigo/ui/actions/Button';
import { SaveBar } from '@tenseigo/ui/backoffice/SaveBar';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'SaveBar',
  category: 'backoffice',
  order: 13.6,
  description: '저장하지 않은 변경 막대 — 변경이 생기면 화면 아래에 붙어 「저장 · 취소」를 내밉니다. 남이 편집 중이면 같은 자리에 「○○ 님이 편집 중이에요 · 읽기 전용」 띠를 보입니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'dirty', type: 'boolean', required: true, description: '저장하지 않은 변경이 있는가 — true 인 동안만 막대가 보인다' },
  { name: 'onSave', type: '() => void', required: true, description: '「저장」' },
  { name: 'onCancel', type: '() => void', description: '변경 버리기 — 없으면 「취소」 버튼이 없다' },
  { name: 'saving', type: 'boolean', default: 'false', description: '저장 버튼에 로딩, 취소는 막는다' },
  { name: 'saveDisabled', type: 'boolean', default: 'false', description: '아직 저장할 수 없는 변경(검사에 걸린 칸 등) — 막대 · 취소 · guardUnload 는 그대로 두고 저장 버튼만 끈다. 까닭은 message 로 적는다(없으면 「아직 저장할 수 없어요. 오류가 있는 칸을 수정해 주세요.」)' },
  { name: 'message · saveLabel · cancelLabel', type: 'ReactNode · string · string', description: '막대 글 · 버튼 글 (기본은 사전)' },
  { name: 'guardUnload', type: 'boolean', default: 'false', description: '변경이 남은 채 탭을 닫거나 다른 사이트로 가면 브라우저가 한 번 묻는다(beforeunload). 앱 안 화면 이동은 부르는 쪽이 막는다' },
  { name: 'lockedBy', type: '{ name, src? } | null', description: '남이 편집 중이면 그 사람 — 저장 막대 대신 편집 잠금 띠(Banner + Avatar)' },
  { name: 'onReload', type: '() => void', description: '잠금 띠의 「새로고침」' },
  { name: 'edge', type: "'top' | 'bottom'", default: "'bottom'", description: '붙는 쪽 (sticky)' },
];

function FormDemo() {
  const saved = '첫 등교';
  const [title, setTitle] = useState(saved);
  const [base, setBase] = useState(saved);
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <TextField label="장면 제목" value={title} onValueChange={setTitle} help="글자를 바꾸면 아래에 막대가 나타나요." />
      <SaveBar
        dirty={title !== base}
        saving={saving}
        guardUnload
        onCancel={() => setTitle(base)}
        onSave={() => {
          setSaving(true);
          setTimeout(() => {
            setBase(title);
            setSaving(false);
            toast.success('저장했어요', { id: 'sb' });
          }, 700);
        }}
      />
    </div>
  );
}

function BlockedDemo() {
  const saved = '첫 등교';
  const [title, setTitle] = useState(saved);
  const [base, setBase] = useState(saved);
  const [saves, setSaves] = useState(0);
  const empty = title.trim() === '';
  return (
    <div className="flex w-full max-w-xl flex-col gap-4" data-smoke-saves={saves}>
      <TextField
        label="장면 제목"
        value={title}
        onValueChange={setTitle}
        status={empty ? 'error' : 'default'}
        help={empty ? '제목을 입력해 주세요.' : '제목을 모두 지우면 저장 버튼이 꺼져요.'}
      />
      <SaveBar
        dirty={title !== base}
        saveDisabled={empty}
        message={empty ? '제목이 비어 있어요. 제목을 입력하면 저장할 수 있어요.' : undefined}
        guardUnload
        onCancel={() => setTitle(base)}
        onSave={() => {
          setSaves((n) => n + 1);
          setBase(title);
          toast.success('저장했어요', { id: 'sb-blocked' });
        }}
      />
    </div>
  );
}

function LockDemo() {
  const [locked, setLocked] = useState(true);
  return (
    <div className="flex w-full flex-col gap-3">
      <SaveBar dirty={false} onSave={() => {}} edge="top" lockedBy={locked ? { name: '미오' } : null} onReload={() => setLocked(false)} />
      {!locked && (
        <Button size="sm" variant="secondary" className="self-start" onClick={() => setLocked(true)}>
          다시 잠그기
        </Button>
      )}
    </div>
  );
}

export default function SaveBarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SaveBar } from '@tenseigo/ui/backoffice/SaveBar';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="start"
          title="저장하지 않은 변경"
          description="저장 버튼이 있는 폼 화면에 씁니다. 고친 뒤 잠깐 멈추면 저절로 저장되는 화면(장면 편집기)은 이 막대 대신 SaveStatus 만 둡니다."
          code={`<SaveBar
  dirty={form.dirty}
  saving={saving}
  guardUnload
  onCancel={form.reset}
  onSave={save}
/>`}
        >
          <FormDemo />
        </Example>
        <Example
          align="start"
          title="아직 저장할 수 없는 변경"
          description="고친 값이 검사에 걸리면 saveDisabled 로 저장 버튼만 끄고, 무엇을 고치면 되는지 message 에 적습니다. message 를 주지 않으면 「아직 저장할 수 없어요. 오류가 있는 칸을 수정해 주세요.」를 보입니다. 막대와 「취소」는 그대로라 변경을 되돌릴 수 있고, guardUnload 도 그대로 묻습니다. 저장을 누른 뒤 검사에서 오류가 나 saveDisabled 를 켜면 꺼진 저장 버튼은 포커스를 잃으므로, 포커스를 고칠 칸으로 옮깁니다."
          code={`<SaveBar
  dirty={form.dirty}
  saveDisabled={!form.valid}
  message={form.valid ? undefined : '제목이 비어 있어요. 제목을 입력하면 저장할 수 있어요.'}
  guardUnload
  onCancel={form.reset}
  onSave={save}
/>`}
        >
          <BlockedDemo />
        </Example>
        <Example
          align="start"
          title="편집 잠금"
          description="다른 사람이 같은 장면을 편집 중이면 읽기 전용으로 열고 이 띠를 보입니다. 잠금이 풀린 뒤 「새로고침」으로 다시 엽니다."
          code={`<SaveBar dirty={false} onSave={save} edge="top" lockedBy={{ name: '미오' }} onReload={reload} />`}
        >
          <LockDemo />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '막대는 「저장하지 않은 변경」 이라는 이름의 구역(role="region")입니다. 버튼 순서는 확인 창과 같이 취소 왼쪽, 저장 오른쪽입니다.',
            'saveDisabled 면 저장 버튼은 다른 꺼진 버튼처럼 disabled 라 눌러도, Enter · Space 로도 저장하지 않고 Tab 순서에서 빠집니다. 화면 읽기는 버튼의 설명(aria-describedby)으로 막대 글을 읽으므로, 막대 글(message)에 무엇을 고치면 되는지 적습니다. 고칠 칸 자체에도 오류 표시와 도움말을 둡니다.',
            '저장을 누른 뒤 검사에서 오류가 나 saveDisabled 를 켜면 꺼진 저장 버튼은 포커스를 잃으므로, 포커스를 고칠 칸으로 옮깁니다.',
            '나타나고 사라질 때 8pt 올라오며 흐려집니다(base · enter). 동작 줄이기에서는 투명도만 바뀝니다.',
            '편집 잠금 띠는 Banner(경고, role="status")라 열릴 때 한 번 읽습니다. 얼굴은 장식이고 이름은 글로 읽습니다.',
            'guardUnload 는 브라우저의 「사이트에서 나갈까요?」 창을 띄울 뿐이라 문구는 브라우저가 정합니다.',
          ]}
        />
      </Section>
    </>
  );
}
