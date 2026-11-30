import { Timeline, type TimelineItem } from '@tenseigo/ui/data-display/Timeline';
import contract from '@tenseigo/ui/data-display/Timeline.contract.json';
import { BookOpen, PackageCheck, ShoppingBag, Stamp, Truck } from 'lucide-react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Timeline',
  category: 'data-display',
  order: 31,
  description: '세로 타임라인 — 시각 · 점 · 내용 세 칸을 점 사이 세로 줄로 잇습니다. 배송 · 주문 기록, 학습 기록, 백오피스 활동 기록(AuditLog)이 이 모양입니다.',
  status: 'beta',
  isNew: true,
};

// 시각 글자는 서버가 정해 넘긴다 — 부품이 기기 시각으로 다시 쓰지 않는다
const DELIVERY: TimelineItem[] = [
  { id: 'arrive', time: '14:20', dateTime: '2026-11-27T14:20:00+09:00', icon: PackageCheck, iconLabel: '배송 완료', tone: 'success', title: '배송을 마쳤어요', description: '문 앞에 두었어요' },
  { id: 'out', time: '09:05', dateTime: '2026-11-27T09:05:00+09:00', icon: Truck, iconLabel: '배송 중', tone: 'accent', title: '배송을 시작했어요', description: '서울 강남 배송 담당' },
  { id: 'order', time: '어제', dateTime: '2026-11-26T21:12:00+09:00', icon: ShoppingBag, iconLabel: '주문', title: '주문했어요', description: '주문 번호 20261126-0412' },
];
const STUDY: TimelineItem[] = [
  { id: 'd3', icon: Stamp, iconLabel: '도장', tone: 'accent', title: '하나마루 도장을 받았어요', description: '3일 연속 등교' },
  { id: 'd2', icon: BookOpen, iconLabel: '장면', title: '「방과 후 동아리」 장면을 마쳤어요' },
  { id: 'd1', tone: 'neutral', title: '처음 등교했어요' },
];

export default function TimelinePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Timeline } from '@tenseigo/ui/data-display/Timeline';" />

      <Section title="예제">
        <Example
          align="stretch"
          title="배송 기록"
          description="왼쪽에 시각, 가운데 점, 오른쪽에 내용을 둡니다. 점 색과 아이콘이 단계를 알리고, 아이콘 이름(iconLabel)을 읽어 주어 색만으로 알리지 않습니다. 마지막 항목 아래에는 줄이 없습니다."
          code={{
            web: `<Timeline
  label="배송 기록"
  items={[
    { id: 'arrive', time: '14:20', dateTime: '2026-11-27T14:20:00+09:00', icon: PackageCheck, iconLabel: '배송 완료', tone: 'success', title: '배송을 마쳤어요', description: '문 앞에 두었어요' },
    { id: 'out', time: '09:05', dateTime: '2026-11-27T09:05:00+09:00', icon: Truck, iconLabel: '배송 중', tone: 'accent', title: '배송을 시작했어요' },
    { id: 'order', time: '어제', icon: ShoppingBag, iconLabel: '주문', title: '주문했어요' },
  ]}
/>`,
            swift: `TTimeline(label: "배송 기록", items: [
  TTimelineItem(id: "arrive", time: "14:20", icon: TIcon.packageCheck, iconLabel: "배송 완료", tone: .success,
                title: "배송을 마쳤어요", description: "문 앞에 두었어요"),
  TTimelineItem(id: "out", time: "09:05", icon: TIcon.truck, iconLabel: "배송 중", tone: .accent, title: "배송을 시작했어요"),
  TTimelineItem(id: "order", time: "어제", icon: TIcon.shoppingBag, iconLabel: "주문", title: "주문했어요"),
])`,
            kotlin: `TTimeline(label = "배송 기록", items = listOf(
  TTimelineItem(id = "arrive", time = "14:20", icon = TIcons.PackageCheck, iconLabel = "배송 완료", tone = TTimelineTone.Success,
                title = "배송을 마쳤어요", description = "문 앞에 두었어요"),
  TTimelineItem(id = "out", time = "09:05", icon = TIcons.Truck, iconLabel = "배송 중", tone = TTimelineTone.Accent, title = "배송을 시작했어요"),
  TTimelineItem(id = "order", time = "어제", icon = TIcons.ShoppingBag, iconLabel = "주문", title = "주문했어요"),
))`,
          }}
        >
          <Timeline label="배송 기록" items={DELIVERY} className="w-full max-w-md" />
        </Example>
        <Example
          align="stretch"
          title="시각 없이"
          description="어느 항목에도 time 이 없으면 시각 칸 없이 점 · 내용 두 칸이 됩니다. 아이콘이 없는 항목은 작은 점으로 그립니다."
          code={{
            web: `<Timeline label="학습 기록" items={[
  { id: 'd3', icon: Stamp, iconLabel: '도장', tone: 'accent', title: '하나마루 도장을 받았어요', description: '3일 연속 등교' },
  { id: 'd2', icon: BookOpen, iconLabel: '장면', title: '「방과 후 동아리」 장면을 마쳤어요' },
  { id: 'd1', title: '처음 등교했어요' },
]} />`,
            swift: `TTimeline(label: "학습 기록", items: [
  TTimelineItem(id: "d3", icon: TIcon.stamp, iconLabel: "도장", tone: .accent, title: "하나마루 도장을 받았어요", description: "3일 연속 등교"),
  TTimelineItem(id: "d2", icon: TIcon.bookOpen, iconLabel: "장면", title: "「방과 후 동아리」 장면을 마쳤어요"),
  TTimelineItem(id: "d1", title: "처음 등교했어요"),
])`,
            kotlin: `TTimeline(label = "학습 기록", items = listOf(
  TTimelineItem(id = "d3", icon = TIcons.Stamp, iconLabel = "도장", tone = TTimelineTone.Accent, title = "하나마루 도장을 받았어요", description = "3일 연속 등교"),
  TTimelineItem(id = "d2", icon = TIcons.BookOpen, iconLabel = "장면", title = "「방과 후 동아리」 장면을 마쳤어요"),
  TTimelineItem(id = "d1", title = "처음 등교했어요"),
))`,
          }}
        >
          <Timeline label="학습 기록" items={STUDY} className="w-full max-w-md" />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '순서가 뜻이라 순서 있는 목록(ol)으로 읽고, label 이 목록 이름이 됩니다.',
            '점 아이콘이 뜻을 가지면 iconLabel 로 읽어 줍니다(예: 배송 완료). 장식이면 비워 숨깁니다. 세로 줄은 읽지 않습니다.',
            '시각 칸은 dateTime 을 주면 <time> 으로 감싸 기계가 읽는 시각을 함께 둡니다. 시각 글자는 서버가 정해 넘겨 서버 그림과 브라우저 첫 그림이 같습니다.',
            '백오피스 활동 기록(AuditLog)은 날짜 제목 아래에 이 부품을 그대로 씁니다.',
          ]}
        />
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Timeline.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
