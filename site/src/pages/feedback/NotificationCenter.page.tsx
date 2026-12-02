import { Button } from '@tenseigo/ui/actions/Button';
import { NotificationCenter, type NotificationItem } from '@tenseigo/ui/feedback/NotificationCenter';
import contract from '@tenseigo/ui/feedback/NotificationCenter.contract.json';
import { CalendarCheck, Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'NotificationCenter',
  category: 'feedback',
  order: 41,
  description: '종 버튼과 읽지 않은 수 배지. 누르면 버튼 옆 패널에 알림 목록이 열리고, 하나씩 또는 모두 읽음으로 표시합니다. 빈 목록 안내와 더 불러오기 자리가 있습니다.',
  status: 'beta',
};

// 예시 시각은 고정 — 서버가 아는 지금 시각(serverNow)을 함께 넘겨 첫 그림부터 「n시간 전」으로 그린다
const NOW = '2026-11-27T06:00:00Z';
const SAMPLE: NotificationItem[] = [
  { id: 'n1', title: '새 장면이 열렸어요', body: '「편의점에서 주문하기」를 지금 할 수 있어요.', date: '2026-11-27T05:40:00Z', icon: Sparkles },
  { id: 'n2', title: '사쿠라가 연락했어요', body: '「오늘 수업 어땠어? 내일도 같이 하자!」', date: '2026-11-27T02:10:00Z', icon: Heart },
  { id: 'n3', title: '연속 등교 7일', body: '보건실 쉬는 날 1장을 받았어요.', date: '2026-11-26T09:00:00Z', icon: CalendarCheck, read: true },
];
const MORE: NotificationItem[] = [{ id: 'n4', title: '통지표가 나왔어요', body: '중학교 1학년 1학기 통지표를 확인해 보세요.', date: '2026-11-20T09:00:00Z', read: true }];

function Demo() {
  const [items, setItems] = useState(SAMPLE);
  const [loaded, setLoaded] = useState(false);
  const read = (id: string) => setItems((list) => list.map((i) => (i.id === id ? { ...i, read: true } : i)));
  return (
    <NotificationCenter
      items={items}
      serverNow={NOW}
      onMarkRead={read}
      onMarkAllRead={() => setItems((list) => list.map((i) => ({ ...i, read: true })))}
      loadMore={
        !loaded && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setItems((list) => [...list, ...MORE]);
              setLoaded(true);
            }}
          >
            더 보기
          </Button>
        )
      }
    />
  );
}

export default function NotificationCenterPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { NotificationCenter } from '@tenseigo/ui/feedback/NotificationCenter';" />

      <Section title="예제">
        <Example
          title="알림 목록"
          description="알림을 누르면 onSelect 와 (읽지 않았으면) onMarkRead 가 불립니다. 목록 아래 자리(loadMore)에는 「더 보기」 버튼이나 불러오는 중 표시를 둡니다. 앱은 휴대폰에서 아래 시트로, 아이패드처럼 넓은 화면에서는 이 패널처럼 종 아래에 엽니다."
          code={{
            web: `<NotificationCenter
  items={items}
  serverNow={now}
  onSelect={(item) => router.push(item.href)}
  onMarkRead={(id) => markRead(id)}
  onMarkAllRead={markAllRead}
  loadMore={hasMore && <Button variant="ghost" size="sm" onClick={loadNext}>더 보기</Button>}
/>`,
            swift: `TNotificationCenter(items: items, onSelect: open, onMarkRead: markRead, onMarkAllRead: markAllRead) {
  if hasMore { TButton("더 보기", variant: .ghost, size: .sm, action: loadNext) }
}`,
            kotlin: `TNotificationCenter(items = items, onSelect = ::open, onMarkRead = ::markRead, onMarkAllRead = ::markAllRead,
  loadMore = { if (hasMore) TButton("더 보기", variant = TButtonVariant.Ghost, size = TButtonSize.Sm, onClick = ::loadNext) })`,
          }}
        >
          <Demo />
        </Example>

        <Example
          title="빈 목록"
          description="알림이 없으면 패널에 빈 화면 안내(EmptyState)를 보이고, 종에는 배지가 없습니다."
          code={{
            web: `<NotificationCenter items={[]} />`,
            swift: `TNotificationCenter(items: [])`,
            kotlin: `TNotificationCenter(items = emptyList())`,
          }}
        >
          <NotificationCenter items={[]} />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '종 버튼 이름에 읽지 않은 수가 들어 있습니다(「알림, 읽지 않은 알림 2개」). 0 이면 「알림」입니다.',
            '패널은 Popover 그대로 — 열리면 패널 안으로 포커스가 가고, Esc 나 바깥 누름으로 닫히면 종 버튼으로 돌아갑니다.',
            '알림 제목이 줄 전체를 덮는 버튼(또는 링크)이라 줄 어디를 눌러도 열립니다. 읽음 버튼은 그 위에 따로 있어 Tab 으로 갈 수 있습니다.',
            '읽지 않음 점은 「읽지 않음」으로 읽힙니다. 휴대폰에서 아래 시트로 여는 모양은 아직 없습니다.',
          ]}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
