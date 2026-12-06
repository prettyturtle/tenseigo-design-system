import { UptimeBars, type UptimeDay } from '@tenseigo/ui/backoffice/UptimeBars';
import { Card } from '@tenseigo/ui/data-display/Card';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'UptimeBars',
  category: 'backoffice',
  order: 5.5,
  description: '가동 막대 — 날마다 가는 막대 하나로 서비스 상태(정상 · 성능 저하 · 장애)를 늘어놓고, 위에 전체 가동률을 보입니다.',
  status: 'beta',
  isNew: true,
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '서비스 이름 — 위 제목 · 요약 문장 · 숨은 표 제목이 된다' },
  { name: 'days', type: '{ date, status, uptime?, note? }[]', required: true, description: "오래된 날부터. status: 'ok' · 'degraded' · 'down' · 'none'(기록 없음). uptime(0–1)을 주면 전체 가동률을 셈한다" },
];

// 문서용 90일 — 날짜는 고정 문자열로 만든다 (렌더 중 오늘을 읽지 않는다)
const start = Date.UTC(2026, 7, 30);
const DAYS: UptimeDay[] = Array.from({ length: 90 }, (_, i) => {
  const date = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
  if (i === 23) return { date, status: 'down', uptime: 0.962, note: '음성 생성 업체 응답 없음 (55분)' };
  if (i === 61 || i === 62) return { date, status: 'degraded', uptime: 0.994, note: '학습 기록 저장 지연' };
  if (i < 4) return { date, status: 'none' };
  return { date, status: 'ok', uptime: 1 };
});

export default function UptimeBarsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { UptimeBars } from '@tenseigo/ui/backoffice/UptimeBars';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="막대를 가리키거나, Tab 으로 들어와 ←→ 키로 고르면 그날 상태 · 가동률 · 메모가 뜹니다. 색(정상 success · 성능 저하 warning · 장애 danger)과 함께 상태 이름을 말풍선 · 표에 적어 색만으로 알리지 않습니다. 기록이 없는 날은 옅은 막대입니다."
          code={`<UptimeBars
  label="예약 앱"
  days={[
    { date: '2026-08-30', status: 'none' },
    { date: '2026-09-22', status: 'down', uptime: 0.962, note: '음성 생성 업체 응답 없음 (55분)' },
    { date: '2026-11-27', status: 'ok', uptime: 1 },
    …
  ]}
/>`}
        >
          <UptimeBars label="예약 앱" days={DAYS} />
          <UptimeBars label="백오피스" days={DAYS.map((d, i) => (i === 23 ? { ...d, status: 'ok', uptime: 1, note: undefined } : d))} />
        </Example>
        <Example
          title="카드 맨 아래에 둘 때"
          align="stretch"
          description="말풍선은 화면 맨 위 층에 떠서, 모서리를 둥글게 자르는 카드 안 맨 아래에 두어도 잘리지 않습니다. 카드에 overflow 를 따로 풀지 않아도 됩니다. 화면 아래 끝에 닿으면 막대 위로 올라갑니다."
          code={`<Card title="서비스 상태">
  <UptimeBars label="예약 앱" days={days} />
</Card>`}
        >
          <Card title="서비스 상태">
            <UptimeBars label="예약 앱" days={DAYS} />
          </Card>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '그림 이름이 요약입니다 — 「예약 앱, 최근 90일 — 정상 83일, 성능 저하 2일, 장애 1일, 가동률 99.94%」처럼 읽습니다.',
            'Tab 으로 들어와 ←→ · Home · End 로 날을 옮기고 Esc 로 말풍선을 닫습니다.',
            '날마다 날짜와 상태(메모 포함)를 담은 숨은 표가 있습니다.',
          ]}
        />
      </Section>
    </>
  );
}
