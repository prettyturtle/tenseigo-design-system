import { ScheduleTimeline, type ScheduleItem } from '@tenseigo/ui/backoffice/ScheduleTimeline';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ScheduleTimeline',
  category: 'backoffice',
  order: 46,
  description: '기간 일정표 — 가로 날짜 축 위에 학기 공개일 · 계절 장면이 열리는 기간 · 공지 기간을 줄마다 막대로 놓습니다. 월 · 주로 바꿔 보고, 오늘 선은 화면이 뜬 뒤에 긋습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름' },
  { name: 'items', type: '{ id, label, start, end, lane?, tone?, description?, progress? }[]', required: true, description: "기간. 날짜는 'YYYY-MM-DD', 끝일 포함. 같은 줄에서 겹치면 아랫줄로 내려간다" },
  { name: 'lanes', type: '{ id, label }[]', description: '줄. 없으면 한 줄, 줄이 없는 기간은 첫 줄' },
  { name: 'start · end', type: 'string', description: '보일 기간 — 없으면 기간들의 처음 달 1일 ~ 마지막 달 끝날' },
  { name: 'zoom · defaultZoom', type: "'month' | 'week'", default: "'month'", description: '월 보기(하루 4) · 주 보기(하루 24)' },
  { name: 'onZoomChange', type: '(zoom) => void', description: '보기 단위가 바뀜' },
  { name: 'showZoom', type: 'boolean', default: 'true', description: '위에 월 · 주 바꾸기 (SegmentedControl)' },
  { name: 'today', type: 'string', description: '오늘 (YYYY-MM-DD) — 서버가 알면 넘긴다. 없으면 화면이 뜬 뒤 timeZone 의 오늘로 선을 긋는다' },
  { name: 'timeZone', type: 'string', default: "'Asia/Seoul'", description: '오늘을 정하는 시간대' },
  { name: 'onItemSelect', type: '(id) => void', description: '주면 기간이 버튼이 된다 (누르기 · Enter)' },
  { name: 'items[].progress', type: 'number', description: '진행 0–1 — 막대 아래에 같은 색 줄로 채우고 「진행 40%」를 이름에 붙여 읽는다 (간트)' },
  { name: 'onItemChange', type: '(id, { start, end }) => void', description: '주면 막대 가운데를 끌어 옮기고 양 끝을 끌어 시작일 · 끝일을 바꾼다. 보이는 기간 밖으로 나가지 않는다. 놓을 때 한 번 부르므로 받은 기간으로 items 를 바꿔 다시 넘긴다' },
];

// 문서용 작은 샘플 — 실제 화면은 학기 공개 일정 · 계절 장면 · 공지 API 를 합쳐 넘깁니다
const items: ScheduleItem[] = [
  { id: 'm1-1', label: '중1 1학기 공개', start: '2027-03-02', end: '2027-03-02', lane: 'term', description: '예약 중' },
  { id: 'm1-2', label: '중1 2학기 공개', start: '2027-08-23', end: '2027-08-23', lane: 'term' },
  { id: 'hina', label: '히나마츠리', start: '2027-02-20', end: '2027-03-03', lane: 'season', tone: 'success' },
  { id: 'sakura', label: '벚꽃 구경', start: '2027-03-25', end: '2027-04-12', lane: 'season', tone: 'success' },
  { id: 'golden', label: '골든위크', start: '2027-04-29', end: '2027-05-05', lane: 'season', tone: 'success' },
  { id: 'tanabata', label: '칠석', start: '2027-07-01', end: '2027-07-07', lane: 'season', tone: 'success' },
  { id: 'terms', label: '약관 변경 알림', start: '2027-02-15', end: '2027-03-16', lane: 'notice', tone: 'warning' },
  { id: 'event', label: '봄 출석 이벤트', start: '2027-03-01', end: '2027-03-31', lane: 'notice', tone: 'warning' },
  { id: 'check', label: '정기 점검', start: '2027-06-10', end: '2027-06-10', lane: 'notice', tone: 'danger' },
];
const lanes = [
  { id: 'term', label: '학기 공개' },
  { id: 'season', label: '계절 장면' },
  { id: 'notice', label: '공지 · 점검' },
];

// 간트 — 일정 바꾸기 예제 (진행은 0–1)
const plan: ScheduleItem[] = [
  { id: 'script', label: '대본 쓰기', start: '2027-03-01', end: '2027-03-12', lane: 'make', progress: 1, tone: 'success' },
  { id: 'review', label: '원어민 검수', start: '2027-03-10', end: '2027-03-19', lane: 'make', progress: 0.6 },
  { id: 'voice', label: '음성 생성', start: '2027-03-18', end: '2027-03-26', lane: 'make', progress: 0.2 },
  { id: 'notice', label: '공개 공지', start: '2027-03-24', end: '2027-03-31', lane: 'open', tone: 'warning', progress: 0 },
  { id: 'open', label: '중1 1학기 공개', start: '2027-04-01', end: '2027-04-01', lane: 'open', tone: 'warning' },
];
const planLanes = [
  { id: 'make', label: '장면 제작' },
  { id: 'open', label: '공개' },
];

function Gantt() {
  const [rows, setRows] = useState(plan);
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <ScheduleTimeline
        label="중1 1학기 제작 일정"
        items={rows}
        lanes={planLanes}
        defaultZoom="week"
        start="2027-02-22"
        end="2027-04-11"
        today="2027-03-15"
        onItemChange={(id, range) => {
          setRows((rs) => rs.map((x) => (x.id === id ? { ...x, ...range } : x)));
          setLast(`${rows.find((x) => x.id === id)?.label}: ${range.start} ~ ${range.end}`);
        }}
      />
      <p className="text-caption text-text-muted">{last ? `바꾼 기간 — ${last}` : '막대 가운데를 끌면 옮기고, 양 끝을 끌면 시작일 · 끝일이 바뀝니다'}</p>
    </div>
  );
}

function Picked() {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <ScheduleTimeline label="2027년 상반기 일정" items={items} lanes={lanes} today="2027-03-10" onItemSelect={setPicked} />
      <p className="text-caption text-text-muted">{picked ? `고른 기간: ${items.find((x) => x.id === picked)?.label}` : '기간을 누르면 onItemSelect 가 id 를 받습니다'}</p>
    </div>
  );
}

export default function ScheduleTimelinePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ScheduleTimeline } from '@tenseigo/ui/backoffice/ScheduleTimeline';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="줄마다 기간 막대를 놓고, 같은 줄에서 겹치는 기간(봄 출석 이벤트 · 약관 변경 알림)은 아랫줄로 내립니다. 막대를 가리키거나 포커스하면 기간 · 일 수가 말풍선으로 뜹니다. 이 예제는 today 를 넘겨 서버 그림에서도 오늘 선이 보입니다."
          code={`<ScheduleTimeline
  label="2027년 상반기 일정"
  lanes={[{ id: 'term', label: '학기 공개' }, { id: 'season', label: '계절 장면' }, { id: 'notice', label: '공지 · 점검' }]}
  items={[
    { id: 'm1-1', label: '중1 1학기 공개', start: '2027-03-02', end: '2027-03-02', lane: 'term' },
    { id: 'sakura', label: '벚꽃 구경', start: '2027-03-25', end: '2027-04-12', lane: 'season', tone: 'success' },
    …
  ]}
  today={todayFromServer}
  onItemSelect={openDetail}
/>`}
        >
          <Picked />
        </Example>
        <Example
          align="stretch"
          title="주 보기 · 오늘은 화면이 뜬 뒤"
          description="주 보기는 하루가 넓어 짧은 기간을 읽기 좋습니다. today 를 넘기지 않으면 서버 그림에는 오늘 선이 없고, 화면이 뜬 뒤 timeZone(기본 한국 시간)의 오늘로 긋습니다 — 서버와 브라우저 첫 그림이 같습니다."
          code={`<ScheduleTimeline label="봄 계절 장면" items={springItems} defaultZoom="week" start="2027-03-01" end="2027-04-30" />`}
        >
          <ScheduleTimeline label="봄 계절 장면" items={items.filter((x) => x.lane === 'season')} defaultZoom="week" start="2027-02-15" end="2027-05-10" />
        </Example>
        <Example
          align="stretch"
          title="끌어서 기간 바꾸기 · 진행 (간트)"
          description="onItemChange 를 주면 막대를 끌어 옮기고 양 끝을 끌어 늘이거나 줄입니다. 키보드는 막대에서 Space 로 들고 ←→ 로 하루씩 옮기며, Shift+←→ 는 끝일만 바꿉니다. 다시 Space(또는 Enter)로 놓고 Esc 로 취소합니다. progress 는 막대 아래 줄로 채웁니다."
          code={`<ScheduleTimeline
  label="중1 1학기 제작 일정"
  lanes={[{ id: 'make', label: '장면 제작' }, { id: 'open', label: '공개' }]}
  items={[
    { id: 'script', label: '대본 쓰기', start: '2027-03-01', end: '2027-03-12', lane: 'make', progress: 1, tone: 'success' },
    { id: 'review', label: '원어민 검수', start: '2027-03-10', end: '2027-03-19', lane: 'make', progress: 0.6 },
    …
  ]}
  defaultZoom="week"
  onItemChange={(id, { start, end }) => save(id, start, end)}
/>`}
        >
          {/* 끄는 것이 이 예제의 일이다 — 스모크의 들썩임 검사에서 뺀다 */}
          <div data-smoke-dynamic className="w-full">
            <Gantt />
          </div>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '줄마다 목록(role=list, 이름은 줄 이름)이고 기간마다 「벚꽃 구경, 2027년 3월 25일 ~ 2027년 4월 12일」로 읽습니다.',
            'Tab 자리는 일정표 전체에 하나입니다. ←→ 같은 줄의 앞 · 뒤 기간, ↑↓ 위 · 아래 줄에서 시작이 가장 가까운 기간, Home · End 처음 · 마지막. onItemSelect 가 있으면 Enter 로 고릅니다.',
            '날짜는 문자열로만 계산해 시간대 때문에 하루가 밀리지 않고, 오늘 선은 today 를 넘기거나 화면이 뜬 뒤에만 긋습니다.',
            'onItemChange 가 있으면 막대마다 키보드 안내(Space 로 들기 · ←→ 옮기기 · Shift+←→ 끝일 · Space 놓기 · Esc 취소)를 설명으로 읽고, 들 때 · 놓을 때 · 취소할 때 알림 영역으로 읽어 줍니다. 들고 있는 동안 ↑↓ 는 다른 기간으로 가지 않습니다.',
            '끄는 동안 막대는 원래 줄에 그대로 있고(겹침 내리기를 다시 하지 않아 다른 막대가 튀지 않습니다), 놓을 때 한 번만 onItemChange 를 부릅니다. 3px 보다 적게 움직이면 누르기(onItemSelect)로 봅니다.',
            '날짜 축이 넓으면 일정표 칸 안에서 옆으로 굴러가고, 줄 이름은 왼쪽에 붙어 있습니다.',
          ]}
        />
      </Section>
    </>
  );
}
