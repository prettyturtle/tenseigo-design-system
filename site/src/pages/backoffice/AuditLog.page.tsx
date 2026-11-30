import { AuditLog } from '@tenseigo/ui/backoffice/AuditLog';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';
import { auditEntries, NOW, olderAudit } from './demo.ts';

export const meta: PageMeta = {
  title: 'AuditLog',
  category: 'backoffice',
  order: 12,
  description: '변경 기록 — 날짜별 세로 타임라인. 사람이 한 일과 자동 작업(음성 생성 · 음성 인식 확인)을 한 줄에 함께 보여 줍니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'entries', type: 'AuditEntry[]', required: true, description: '{ id, at, actor, system?, kind, action, target?, detail? } — 새것부터' },
  { name: 'now', type: 'string', description: '「오늘 · 3분 전」 기준 시각 (ISO). 서버에서 그리는 앱은 넘긴다. 없으면 첫 그림은 날짜·시각만, 하이드레이션 뒤 기기 시각으로 상대 시간' },
  { name: 'timeZone', type: 'string', default: "'Asia/Seoul'", description: '날짜 묶기·시각 표시의 시간대 — 기기 시간대를 쓰지 않아 서버와 브라우저의 글자가 같다' },
  { name: 'hasMore · loadingMore · onLoadMore', type: 'boolean · boolean · () => void', description: '「더 보기」 — 아래에 덧붙이기만 한다' },
  { name: 'label', type: 'string', default: "'변경 기록'", description: '구역 이름' },
];

function Demo() {
  const [entries, setEntries] = useState(auditEntries);
  const [loading, setLoading] = useState(false);
  return (
    <AuditLog
      entries={entries}
      now={NOW}
      hasMore={entries.length === auditEntries.length}
      loadingMore={loading}
      onLoadMore={() => {
        setLoading(true);
        setTimeout(() => {
          setEntries((e) => [...e, ...olderAudit]);
          setLoading(false);
        }, 700);
      }}
      className="w-full max-w-2xl"
    />
  );
}

export default function AuditLogPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { AuditLog } from '@tenseigo/ui/backoffice/AuditLog';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="start"
          description="종류마다 아이콘과 색이 다릅니다 — 배포 초록, 검수 노랑, 음성 강조색, 실패·삭제 빨강. 자동 작업에는 「자동」 표시가 붙습니다."
          code={`<AuditLog
  entries={[
    { id: 'a1', at: '2026-11-05T14:52', actor: '김지은', kind: 'publish', action: '배포했어요', target: 'S-1040 放課後の部活' },
    { id: 'a2', at: '2026-11-05T14:31', actor: '음성 인식', system: true, kind: 'review', action: '음성 12개를 검사했어요', detail: '11개 통과 · 1개 기준 미달' },
    …
  ]}
  hasMore
  onLoadMore={loadMore}
/>`}
        >
          <Demo />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '날짜 묶음은 제목(h4), 기록은 순서 목록(ol) 입니다. 시각은 <time dateTime> 이고 전체 날짜·시각을 title 로도 줍니다.',
            '종류 아이콘에는 「배포 · 검수 · 음성 …」 이름이 있어 색 없이도 읽힙니다.',
            '「더 보기」는 LoadMore(manual) 입니다. 아래에 덧붙이기만 해서 보던 줄이 움직이지 않고, 버튼은 불러오는 동안 폭을 지킨 채 로딩이 겹치며, 새로 들어온 개수를 조용히 읽어 줍니다.',
          ]}
        />
      </Section>
    </>
  );
}
