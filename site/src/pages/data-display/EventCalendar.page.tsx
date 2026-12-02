import { EventCalendar, type CalendarEvent } from '@tenseigo/ui/data-display/EventCalendar';
import contract from '@tenseigo/ui/data-display/EventCalendar.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'EventCalendar',
  category: 'data-display',
  order: 42,
  description: '월 · 주 · 일로 보는 일정 달력입니다. 여러 날 일정은 막대로 잇고, 시간표에서는 겹치는 일정을 나란히 둡니다. 시각 일정은 끌거나 키보드로 옮길 수 있습니다.',
  status: 'beta',
  isNew: true,
};

// 문서는 날짜를 고정해 늘 같은 그림 — 실제 앱은 today · now 를 서버가 넘기거나 비워 두면 화면이 뜬 뒤 채운다
const TODAY = '2026-11-27';
const NOW = '2026-11-27T10:40';

const EVENTS: CalendarEvent[] = [
  { id: 'term', title: '중1 2학기 공개', start: '2026-11-30', end: '2026-11-30', tone: 'success' },
  { id: 'festival', title: '문화제 장면 기간', start: '2026-11-25', end: '2026-12-02', tone: 'warning' },
  { id: 'review', title: '원어민 검수', start: '2026-11-27T10:00', end: '2026-11-27T11:30' },
  { id: 'voice', title: '음성 생성 확인', start: '2026-11-27T10:30', end: '2026-11-27T12:00', tone: 'neutral' },
  { id: 'meeting', title: '장면 기획 회의', start: '2026-11-27T14:00', end: '2026-11-27T15:00' },
  { id: 'deploy', title: '배포', start: '2026-11-26T16:00', end: '2026-11-26T16:30', tone: 'danger' },
  { id: 'night', title: '서버 점검', start: '2026-11-28T23:00', end: '2026-11-29T02:00', tone: 'neutral' },
  { id: 'a1', title: '어휘 정리', start: '2026-11-24T09:00', end: '2026-11-24T10:00' },
  { id: 'a2', title: '대사 다듬기', start: '2026-11-24T10:00', end: '2026-11-24T11:00' },
  { id: 'a3', title: '그림 확인', start: '2026-11-24T13:00', end: '2026-11-24T14:00', tone: 'success' },
  { id: 'a4', title: '번역 검토', start: '2026-11-24T15:00', end: '2026-11-24T16:00' },
  { id: 'xmas', title: '겨울 방학식', start: '2026-12-24', end: '2026-12-24', tone: 'success' },
];

function Demo() {
  const [events, setEvents] = useState(EVENTS);
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <EventCalendar
        label="12월 작업 일정"
        events={events}
        today={TODAY}
        now={NOW}
        onEventSelect={setPicked}
        onEventChange={(id, range) => setEvents((list) => list.map((e) => (e.id === id ? { ...e, ...range } : e)))}
      />
      <p className="text-caption text-text-muted" aria-live="polite">
        {picked ? `고른 일정: ${events.find((e) => e.id === picked)?.title ?? ''}` : '일정을 누르면 여기에 이름이 보여요.'}
      </p>
    </div>
  );
}

function WeekDemo() {
  const [events, setEvents] = useState(EVENTS);
  return (
    <div className="w-full min-w-0">
      <EventCalendar
        label="이번 주 일정"
        events={events}
        defaultView="week"
        today={TODAY}
        now={NOW}
        scrollToHour={9}
        onEventChange={(id, range) => setEvents((list) => list.map((e) => (e.id === id ? { ...e, ...range } : e)))}
      />
    </div>
  );
}

export default function EventCalendarPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { EventCalendar } from '@tenseigo/ui/data-display/EventCalendar';" />

      <Section title="예제">
        <Example
          title="월 · 주 · 일"
          description="위 줄에서 이전 · 다음 · 오늘로 기간을 옮기고 보기 단위를 바꿉니다. 날짜 숫자나 「N개 더」를 누르면 그날의 일 보기로 갑니다. 여러 날 일정은 칸을 이어 한 막대로, 시각 일정은 색 점과 제목으로 보입니다."
          code={{
            web: `const [events, setEvents] = useState(initial);

<EventCalendar
  label="12월 작업 일정"
  events={events}            // { id, title, start, end, tone? }[] — 'YYYY-MM-DD' 또는 'YYYY-MM-DDTHH:mm'
  today="2026-11-27"         // 서버가 알면 넘긴다 (없으면 화면이 뜬 뒤 timeZone 의 오늘)
  timeZone="Asia/Seoul"
  onEventSelect={openEvent}
  onEventChange={(id, { start, end }) => update(id, start, end)}
/>`,
            swift: `@State private var events = initial

TEventCalendar(
  label: "12월 작업 일정",
  events: $events,           // TCalendarEvent(id:title:start:end:tone:)
  today: "2026-11-27",
  timeZone: "Asia/Seoul",
  onEventSelect: { id in openEvent(id) }
)`,
            kotlin: `var events by remember { mutableStateOf(initial) }

TEventCalendar(
  label = "12월 작업 일정",
  events = events,           // TCalendarEvent(id, title, start, end, tone)
  today = "2026-11-27",
  timeZone = "Asia/Seoul",
  onEventSelect = { openEvent(it) },
  onEventChange = { id, start, end -> events = events.update(id, start, end) },
)`,
          }}
        >
          <Demo />
        </Example>
        <Example
          title="주 보기 — 겹치는 일정 · 끌어 옮기기"
          description="시각 일정은 시작 · 끝 높이에 놓이고, 겹치면 칸을 나눠 나란히 섭니다. 일정 가운데를 끌면 15분 · 하루 단위로 옮겨지고, 아래 끝을 끌면 끝 시각이 바뀝니다. 키보드는 일정에 포커스 → Space 로 들고 ↑↓(시각) · ←→(날짜) · Shift+↑↓(끝 시각) → Space 로 놓습니다. 빨간 선은 지금입니다."
          code={{
            web: `<EventCalendar
  label="이번 주 일정"
  events={events}
  defaultView="week"
  today="2026-11-27"
  now="2026-11-27T10:40"     // 없으면 화면이 뜬 뒤 1분마다
  scrollToHour={9}
  snap={15}
  onEventChange={(id, range) => update(id, range)}
/>`,
            swift: `TEventCalendar(
  label: "이번 주 일정",
  events: $events,
  view: .week,
  today: "2026-11-27",
  scrollToHour: 9,
  snapMinutes: 15,           // 끌기 · 조절 동작이 이 눈금으로 옮긴다
  editable: true             // 기본은 꺼짐 — 켜야 끌어 옮긴다
)`,
            kotlin: `TEventCalendar(
  label = "이번 주 일정",
  events = events,
  view = TCalendarView.Week,
  today = "2026-11-27",
  scrollToHour = 9,
  snapMinutes = 15,
  onEventChange = { id, start, end -> events = events.update(id, start, end) },
)`,
          }}
        >
          <WeekDemo />
        </Example>
        <Example
          title="월요일 시작 · 칸마다 두 줄"
          description="weekStartsOn={1} 이면 월요일부터, maxEventsPerDay 로 한 칸에 보일 줄 수를 정합니다. 넘치는 날은 마지막 줄이 「N개 더」가 됩니다."
          code={{
            web: `<EventCalendar label="11월 일정" events={events} defaultDate="2026-11-01" today="2026-11-27" weekStartsOn={1} maxEventsPerDay={2} showToolbar={false} />`,
            swift: `TEventCalendar(label: "11월 일정", events: $events, date: "2026-11-01", today: "2026-11-27", weekStartsOn: .monday, maxEventsPerDay: 2, showsToolbar: false)`,
            kotlin: `TEventCalendar(label = "11월 일정", events = events, date = "2026-11-01", today = "2026-11-27", weekStartsOn = DayOfWeek.MONDAY, maxEventsPerDay = 2, showToolbar = false)`,
          }}
        >
          <div className="w-full min-w-0">
            <EventCalendar label="11월 일정" events={EVENTS} defaultDate="2026-11-01" today={TODAY} weekStartsOn={1} maxEventsPerDay={2} showToolbar={false} />
          </div>
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/EventCalendar.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
