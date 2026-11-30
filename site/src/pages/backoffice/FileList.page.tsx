import { Button } from '@tenseigo/ui/actions/Button';
import { FileList, type FileListItem } from '@tenseigo/ui/backoffice/FileList';
import { useEffect, useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'FileList',
  category: 'backoffice',
  order: 8.5,
  description: '올린 파일 목록 — 종류 아이콘 · 이름 · 크기와 업로드 중 · 업로드됨 · 실패 · 제거됨 상태를 한 행에 보입니다. 상태가 바뀌어도 행 높이는 그대로입니다.',
  status: 'beta',
};

// 문서용 작은 예시 — 실제 화면은 업로드 요청의 진행률(onprogress)과 결과로 status · progress 를 바꿔 넘긴다
const START: FileListItem[] = [
  { id: '1', name: 'S-1040_lines.csv', size: 4812, status: 'done' },
  { id: '2', name: 'S-1040_sakura_03.wav', size: 2.4 * 1024 * 1024, type: 'audio/wav', status: 'uploading', progress: 0.1 },
  { id: '3', name: 'classroom_bg.png', size: 812 * 1024, type: 'image/png', status: 'error' },
  { id: '4', name: 'S-1040_old.csv', size: 3990, status: 'removed' },
];

function Demo() {
  const [files, setFiles] = useState(START);
  const patch = (id: string, p: Partial<FileListItem>) => setFiles((fs) => fs.map((f) => (f.id === id ? { ...f, ...p } : f)));
  // 업로드 흉내 — 0.6초마다 15%씩
  useEffect(() => {
    const timer = setInterval(() => {
      setFiles((fs) => fs.map((f) => (f.status !== 'uploading' ? f : (f.progress ?? 0) >= 0.95 ? { ...f, status: 'done', progress: undefined } : { ...f, progress: (f.progress ?? 0) + 0.15 })));
    }, 600);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex w-full flex-col gap-3">
      {/* 업로드 흉내로 상태 글자가 계속 바뀌는 곳 — 스모크의 들썩임 검사에서 뺀다 */}
      <div data-smoke-dynamic>
        <FileList
          files={files}
          onRemove={(id) => patch(id, { status: 'removed', progress: undefined })}
          onRetry={(id) => patch(id, { status: 'uploading', progress: 0, error: undefined })}
          onRestore={(id) => patch(id, { status: 'done' })}
        />
      </div>
      <div>
        <Button size="sm" variant="secondary" onClick={() => setFiles(START)}>
          처음 상태로 되돌리기
        </Button>
      </div>
    </div>
  );
}

const props: PropRow[] = [
  { name: 'files', type: 'FileListItem[]', required: true, description: "{ id, name, size?, type?, status: 'uploading' | 'done' | 'error' | 'removed', progress?(0–1), error? } — 아이콘은 type(MIME) 또는 이름의 확장자로 고른다" },
  { name: 'onRemove', type: '(id) => void', description: '× — 업로드 중이면 업로드 취소, 아니면 목록에서 제거. 없으면 × 가 없다' },
  { name: 'onRetry', type: '(id) => void', description: '실패한 행의 「다시 시도」' },
  { name: 'onRestore', type: '(id) => void', description: '제거된 행의 「되돌리기」' },
  { name: 'label', type: 'string', default: "'올린 파일'", description: '목록의 읽어 주는 이름' },
];

export default function FileListPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FileList } from '@tenseigo/ui/backoffice/FileList';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="업로드 중인 행은 아래 가장자리에 진행 막대가 겹쳐 차오르고, 끝나면 「업로드됨」으로 바뀝니다. 실패한 행은 「다시 시도」, 제거한 행은 「되돌리기」를 눌러 보세요."
          code={`<FileList
  files={[
    { id: '1', name: 'S-1040_lines.csv', size: 4812, status: 'done' },
    { id: '2', name: 'S-1040_sakura_03.wav', size, type: 'audio/wav', status: 'uploading', progress: 0.42 },
    { id: '3', name: 'classroom_bg.png', size, type: 'image/png', status: 'error' },
  ]}
  onRemove={(id) => cancelOrRemove(id)}
  onRetry={(id) => upload(id)}
  onRestore={(id) => restore(id)}
/>`}
        >
          <Demo />
        </Example>
        <Example
          align="stretch"
          title="단추 없이 — 보기만"
          description="단추 함수를 주지 않으면 단추가 없습니다. 진행률을 모르면 progress 를 비워 둡니다 — 막대가 계속 흐릅니다."
          code={`<FileList files={[{ id: '1', name: 'voices.zip', size, status: 'uploading' }]} />`}
        >
          <FileList files={[{ id: '1', name: 'voices.zip', size: 48 * 1024 * 1024, status: 'uploading' }, { id: '2', name: 'S-1040.json', size: 1200, status: 'done' }]} />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={props} />
      </Section>

      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '목록은 ul(aria-label="올린 파일"), 행마다 파일 이름 · 크기 · 상태를 글자로 둡니다. 실패는 색만이 아니라 글자로도 알립니다.',
            '진행 막대는 role="progressbar" 이고 이름은 「{파일 이름} 업로드 진행」, 값은 백분율로 읽습니다.',
            '× 의 이름은 상태에 따라 「{파일 이름} 업로드 취소」 · 「{파일 이름} 제거」, 「다시 시도」 · 「되돌리기」 는 파일 이름을 설명(aria-describedby)으로 함께 읽습니다.',
            '진행 막대는 행 아래 가장자리에 겹쳐 그려서, 상태가 바뀌어도 행 높이 · 목록 높이가 그대로입니다.',
          ]}
        />
      </Section>
    </>
  );
}
