import { SaveStatus, type SaveState } from '@tenseigo/ui/backoffice/SaveStatus';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { NOW } from './demo.ts';

export const meta: PageMeta = {
  title: 'SaveStatus',
  category: 'backoffice',
  order: 13.5,
  description: '저장 상태 한 줄 — 저장 중 · 방금 저장했어요 · 저장 실패(다시 시도) · 다른 곳에서 바뀌었어요(새로고침). 자동 저장 편집기의 머리에 둡니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'state', type: "'idle' | 'dirty' | 'saving' | 'saved' | 'error' | 'conflict'", required: true, description: '지금 상태 — idle 은 아무것도 보이지 않음, dirty 는 저장 대기' },
  { name: 'savedAt', type: 'string | Date', description: '마지막 저장 때 — 주면 「방금 저장했어요 · 3분 전 저장했어요」(RelativeTime)' },
  { name: 'serverNow · timeZone', type: 'string · string', default: "— · 'Asia/Seoul'", description: 'RelativeTime 그대로 — 서버가 그리는 화면은 serverNow 를 넘기면 첫 그림부터 상대 시간' },
  { name: 'onRetry', type: '() => void', description: '주면 오류 줄에 「다시 시도」' },
  { name: 'onReload', type: '() => void', description: '주면 충돌 줄에 「새로고침」' },
  { name: 'errorText', type: 'string', description: '오류 줄의 글 (기본: 저장하지 못했어요. 다시 시도해 주세요.)' },
];

const savedAt = '2026-11-05T14:59:30+09:00';
const STATES: { value: SaveState; label: string }[] = [
  { value: 'dirty', label: '대기' },
  { value: 'saving', label: '저장 중' },
  { value: 'saved', label: '저장됨' },
  { value: 'error', label: '오류' },
  { value: 'conflict', label: '충돌' },
];

function Demo() {
  const [state, setState] = useState<SaveState>('saved');
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <SegmentedControl label="상태" options={STATES} value={state} onValueChange={(v) => setState(v as SaveState)} />
      <SaveStatus state={state} savedAt={savedAt} serverNow={NOW} onRetry={() => setState('saving')} onReload={() => toast('최신 버전을 다시 열어요', { id: 'ss' })} />
    </div>
  );
}

export default function SaveStatusPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SaveStatus } from '@tenseigo/ui/backoffice/SaveStatus';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="start"
          description="상태는 부르는 쪽이 정합니다. 저장했으면 savedAt 을 함께 넘겨 「방금 · 3분 전」을 붙입니다. 오류 · 충돌에는 다음 할 일 버튼이 붙습니다."
          code={`<SaveStatus
  state={save.kind}            // 'dirty' | 'saving' | 'saved' | 'error' | 'conflict'
  savedAt={save.at}
  serverNow={serverNow}
  onRetry={flush}
  onReload={reload}
/>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={2}>
          <Variant label="dirty" note="고친 뒤 저장 대기">
            <SaveStatus state="dirty" />
          </Variant>
          <Variant label="saving" note="작은 기다림 표시">
            <SaveStatus state="saving" />
          </Variant>
          <Variant label="saved" note="savedAt 이 있으면 언제인지">
            <SaveStatus state="saved" savedAt={savedAt} serverNow={NOW} />
          </Variant>
          <Variant label="saved (savedAt 없음)" note="저장했어요">
            <SaveStatus state="saved" />
          </Variant>
          <Variant label="error" note="다시 시도">
            <SaveStatus state="error" onRetry={() => {}} />
          </Variant>
          <Variant label="conflict" note="다른 곳에서 먼저 저장 — 새로고침">
            <SaveStatus state="conflict" onReload={() => {}} />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '숨은 상태 줄(role="status")이 상태가 바뀔 때만 「저장 중… · 저장했어요 · 저장하지 못했어요」를 읽습니다. 「3분 전」이 1분마다 바뀌어도 다시 읽지 않습니다.',
            '오류와 충돌은 아이콘 · 빨간 글자 · 문장으로 함께 알립니다. 색만으로 구분하지 않습니다.',
            '시각은 기기 시각을 읽지 않고 RelativeTime 으로 그립니다 — serverNow 가 없으면 첫 그림은 날짜, 화면이 뜬 뒤 상대 시간입니다.',
          ]}
        />
      </Section>
    </>
  );
}
