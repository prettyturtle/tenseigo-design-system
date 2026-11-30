import { FileDropzone } from '@tenseigo/ui/backoffice/FileDropzone';
import type { FileListItem } from '@tenseigo/ui/backoffice/FileList';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'FileDropzone',
  category: 'backoffice',
  order: 8,
  description: '파일 올리기 — 끌어다 놓거나 버튼으로 고릅니다. 형식·크기를 거르고 이유를 알려 주며, 끌고 들어와도 크기는 그대로입니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'onFiles', type: '(files: File[]) => void', required: true, description: '형식·크기를 통과한 파일' },
  { name: 'accept', type: 'string[]', description: "확장자('.csv') 또는 MIME('audio/*')" },
  { name: 'multiple', type: 'boolean', default: 'false', description: '여러 개 받기' },
  { name: 'maxSize', type: 'number', description: '파일 하나 최대 바이트' },
  { name: 'onReject', type: "(rejections: { file, reason: 'type' | 'size' | 'count' }[]) => void", description: '걸러진 파일' },
  { name: 'title · hint · buttonLabel', type: 'string', description: '안내 글. hint 기본은 accept · maxSize 로 만든다' },
  { name: 'disabled', type: 'boolean', default: 'false', description: '받지 않음' },
  { name: 'fileList', type: 'FileListProps', description: '주면 놓는 곳 아래에 FileList 를 함께 그린다 ({ files, onRemove?, onRetry?, onRestore? }). className 은 둘을 감싼 칸에 붙는다' },
];

function Demo() {
  const [files, setFiles] = useState<FileListItem[]>([{ id: 'f0', name: 'S-1040_lines.csv', size: 4812, type: 'text/csv', status: 'done' }]);
  const [next, setNext] = useState(1);
  return (
    <FileDropzone
      accept={['.csv', '.tsv']}
      multiple
      maxSize={2 * 1024 * 1024}
      title="대사 CSV 를 여기에 끌어다 놓으세요"
      onFiles={(fs) => {
        setFiles((cur) => [...cur, ...fs.map((f, k) => ({ id: `f${next + k}`, name: f.name, size: f.size, type: f.type, status: 'done' as const }))]);
        setNext((n) => n + fs.length);
        toast.success(`${fs.length}개 파일을 업로드했어요`);
      }}
      fileList={{ files, onRemove: (id) => setFiles((cur) => cur.filter((f) => f.id !== id)) }}
      className="w-full"
    />
  );
}

export default function FileDropzonePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FileDropzone } from '@tenseigo/ui/backoffice/FileDropzone';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="CSV 파일을 끌어다 놓거나 「파일 선택」으로 선택해 보세요. 다른 형식이나 2MB 보다 큰 파일은 아래 줄에 이유가 뜹니다(그 줄의 자리는 처음부터 잡혀 있습니다)."
          code={`<FileDropzone
  accept={['.csv', '.tsv']}
  multiple
  maxSize={2 * 1024 * 1024}
  title="대사 CSV 를 여기에 끌어다 놓으세요"
  onFiles={(files) => upload(files)}
  fileList={{ files: uploaded, onRemove: remove }}   // 아래에 FileList 를 함께 (선택)
/>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="상태">
        <Example align="stretch" title="음성 파일 하나" code={`<FileDropzone accept={['audio/*']} maxSize={10 * 1024 * 1024} title="녹음한 음성을 놓으세요" onFiles={replace} />`}>
          <FileDropzone accept={['audio/*']} maxSize={10 * 1024 * 1024} title="녹음한 음성을 놓으세요" buttonLabel="음성 고르기" onFiles={(fs) => toast(`${fs[0]?.name} 을 받았어요`)} />
        </Example>
        <Example align="stretch" title="비활성" code={`<FileDropzone disabled onFiles={…} />`}>
          <FileDropzone disabled hint="배포된 장면은 대사를 올릴 수 없어요" onFiles={() => {}} />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '끌어다 놓기는 마우스 전용이라 같은 일을 「파일 선택」 버튼으로도 합니다 (Tab → Enter).',
            '버튼은 형식·크기 안내를 aria-describedby 로 함께 읽고, 거른 이유는 role="status" 로 읽어 줍니다.',
            '끌고 들어오면 점선 테두리 색과 바탕만 바뀝니다 — 테두리 두께는 늘 2px 이라 크기가 그대로입니다.',
          ]}
        />
      </Section>
    </>
  );
}
