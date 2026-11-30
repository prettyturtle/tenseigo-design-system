import { VersionHistory, type VersionEntry } from '@tenseigo/ui/backoffice/VersionHistory';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { NOW } from './demo.ts';

export const meta: PageMeta = {
  title: 'VersionHistory',
  category: 'backoffice',
  order: 12.5,
  description: '버전 목록 — 줄마다 v3 · 상태 · 누가 · 언제 · 메모와 현재 버전 표시. 미리보기 · 현재 버전과 비교 · 되돌리기(확인 창)를 줄에서 바로 합니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'versions', type: 'VersionEntry[]', required: true, description: '{ id, version, status?, statusLabel?, author?, at, note?, lines? } — 새것부터. lines 는 비교에 쓸 본문(ContentDiff 의 SceneLine[])' },
  { name: 'currentId', type: 'string', description: '현재 버전 — 「현재 버전」 표시, 비교의 기준, 되돌리기 없음' },
  { name: 'onPreview · previewId', type: '(version) => void · string', description: '주면 줄마다 「미리보기」, 미리보는 줄은 강조' },
  { name: 'previewLabel', type: 'string', default: "'미리보기'", description: '「미리보기」 버튼 글 — 옆 칸에 바로 앞 버전과의 비교를 띄우는 화면은 「비교하기」' },
  { name: 'onRestore', type: '(version) => void | Promise', description: '주면 줄마다 되돌리기 → 확인 창. Promise 면 끝날 때까지 확인 버튼에 로딩' },
  { name: 'restoreLabel', type: 'string', default: "'이 버전으로 되돌리기'", description: '장면은 「이 버전으로 초안 만들기」(용어집 3장)' },
  { name: 'canRestore', type: '(version) => boolean', description: '줄마다 되돌리기를 보일지 (기본: 현재 버전만 뺀다). 장면은 작업 중인 버전에는 초안 만들기를 보이지 않는다' },
  { name: 'restoreConfirmLabel', type: 'string', default: "'되돌리기'", description: '확인 창의 확인 버튼 글 — 장면은 「초안 만들기」' },
  { name: 'restoreTitle · restoreDescription', type: '(version) => string · (version) => ReactNode', description: '확인 창 제목(기본: v3 버전으로 되돌릴까요?) · 되돌리면 무엇이 되는지 한 문장' },
  { name: 'serverNow · timeZone', type: 'string · string', description: 'RelativeTime 그대로' },
  { name: 'label', type: 'string', default: "'버전 목록'", description: '목록의 읽어 주는 이름' },
];

const body = (greet: string, reply: string) => [
  { speaker: '하루', ja: greet, ko: '안녕, 나는 하루야.' },
  { speaker: '미오', ja: reply, ko: '잘 부탁해.' },
];

const versions: VersionEntry[] = [
  { id: 'v4', version: 4, status: 'polishing', author: '미오', at: '2026-11-05T14:52:00+09:00', note: '인사를 반말로', lines: body('やあ、ぼくはハル。', 'よろしくね。') },
  { id: 'v3', version: 3, status: 'published', author: '김지은', at: '2026-11-03T10:20:00+09:00', lines: body('こんにちは、ぼくはハルです。', 'よろしくお願いします。') },
  { id: 'v2', version: 2, status: 'superseded', author: '에이전트 · 정리', at: '2026-11-01T09:00:00+09:00', note: '가져오기', lines: body('こんにちは。ハルです。', 'よろしくお願いします。') },
  { id: 'v1', version: 1, status: 'discarded', author: '김지은', at: '2026-10-28T18:30:00+09:00' },
];

function Demo() {
  const [preview, setPreview] = useState<string>();
  return (
    <VersionHistory
      className="w-full max-w-3xl"
      versions={versions}
      currentId="v4"
      previewId={preview}
      serverNow={NOW}
      onPreview={(v) => setPreview(v.id)}
      restoreLabel="이 버전으로 초안 만들기"
      restoreTitle={(v) => `v${v.version} 본문으로 초안을 만들까요?`}
      restoreDescription={() => '작업 중인 초안의 본문을 덮어써요. 덮어쓰기 전 본문은 변경 기록에 남아요.'}
      onRestore={(v) =>
        new Promise<void>((done) =>
          setTimeout(() => {
            toast.success(`v${v.version} 본문으로 초안을 만들었어요`, { id: 'vh' });
            done();
          }, 700),
        )
      }
    />
  );
}

export default function VersionHistoryPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { VersionHistory } from '@tenseigo/ui/backoffice/VersionHistory';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="start"
          description="장면 버전 목록. 「비교하기」는 그 버전과 현재 버전을 아래에 나란히 놓고, 되돌리기는 확인 창을 거칩니다. 날짜별 활동 타임라인은 AuditLog 입니다."
          code={`<VersionHistory
  versions={versions}            // 새것부터 — { id, version, status, author, at, note, lines }
  currentId={working.id}
  onPreview={(v) => setPreview(v.id)}
  previewId={preview}
  restoreLabel="이 버전으로 초안 만들기"
  restoreDescription={() => '작업 중인 초안의 본문을 덮어써요. 덮어쓰기 전 본문은 변경 기록에 남아요.'}
  onRestore={(v) => restoreAction(v.id)}
/>`}
        >
          <Demo />
        </Example>
        <Example
          align="start"
          title="캐릭터 파일 — 상태 이름 바꾸기"
          description="상태 배지 이름은 statusLabel 로 바꿉니다(배포 중 · 업로드됨). 기본 되돌리기 글은 「이 버전으로 되돌리기」 입니다."
          code={`<VersionHistory versions={[{ id: 'f3', version: 3, status: 'published', statusLabel: '배포 중', … }]} currentId="f3" onRestore={republish} />`}
        >
          <VersionHistory
            className="w-full max-w-3xl"
            serverNow={NOW}
            currentId="f3"
            onRestore={(v) => {
              toast.success(`v${v.version} 버전을 다시 배포했어요`, { id: 'vh' });
            }}
            versions={[
              { id: 'f3', version: 3, status: 'published', statusLabel: '배포 중', author: '김지은', at: '2026-11-04T11:00:00+09:00', note: 'Sakura · 2.5D 입 모양 수정' },
              { id: 'f2', version: 2, status: 'superseded', author: '김지은', at: '2026-10-30T16:00:00+09:00' },
            ]}
          />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '버전은 순서 목록(ol)이고 현재 버전 줄에 aria-current 가 붙습니다. 상태는 배지 글자로, 현재 버전은 「현재 버전」 표시로 함께 알립니다.',
            '줄은 ListItem 이고 버튼들은 줄 뒤 칸(trailingAction)에 따로 놓여, 미리보는 줄의 강조 바탕이 버튼 칸까지 함께 깔립니다.',
            '「미리보기」는 눌림 상태(aria-pressed), 「비교하기」는 펼침 상태(aria-expanded)를 알리고 비교 칸을 가리킵니다.',
            '되돌리기 확인 창은 Dialog(확인)입니다 — Esc 는 취소, 진행 중에는 닫히지 않습니다.',
          ]}
        />
      </Section>
    </>
  );
}
