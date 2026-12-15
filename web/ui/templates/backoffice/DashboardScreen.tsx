'use client';
// 관리 화면 홈 — 숫자 카드 · 그래프 · 할 일. AdminLayout 안에 둔다.
// 놓는 곳: 앱의 부품 폴더(예: components/admin/DashboardScreen.tsx). 아이콘은 lucide-react — 앱에 없으면 개발자에게 `pnpm add lucide-react` 를 부탁한다.
// Next App Router — app/admin/page.tsx(서버에서 불러오기) + 같은 폴더 Client.tsx:
//   // page.tsx
//   import { Client } from './Client';
//   export default async function Page() {
//     return <Client data={await getDashboard()} />; // getDashboard = 앱의 불러오기
//   }
//   // Client.tsx
//   'use client';
//   import { useRouter } from 'next/navigation';
//   import { DashboardScreen, type DashboardData } from '@/components/admin/DashboardScreen';
//   export function Client({ data }: { data: DashboardData }) {
//     const router = useRouter();
//     return <DashboardScreen data={data} navigate={router.push} />;
//   }
// 바꿀 곳: 숫자 카드 · 그래프 · 할 일의 이름. 데이터는 data 로 받는다(SAMPLE_DASHBOARD 는 문서 미리보기용 견본) — 격자 · 여백은 그대로 둔다
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { AdminPage } from '@tenseigo/ui/backoffice/AdminShell';
import { BarList, type BarListItem } from '@tenseigo/ui/backoffice/BarList';
import { LineChart } from '@tenseigo/ui/backoffice/LineChart';
import { PageHeader } from '@tenseigo/ui/backoffice/PageHeader';
import { StatCard, type StatCardProps } from '@tenseigo/ui/backoffice/StatCard';
import { Card } from '@tenseigo/ui/data-display/Card';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { EmptyState } from '@tenseigo/ui/feedback/EmptyState';
import { Breadcrumb } from '@tenseigo/ui/navigation/Breadcrumb';
import { CircleCheck } from 'lucide-react';

export interface DashboardData {
  /** 기준 시각 — 서버가 만든 글자를 그대로 쓴다(그리는 중에 지금 시각을 읽지 않는다) */
  updatedAt: string;
  stats: StatCardProps[];
  /** 그래프 가로축 이름과 값 — 같은 길이 */
  days: string[];
  active: number[];
  inquiryTypes: BarListItem[];
  todos: { id: string; title: string; count: number; href: string }[];
}

const DAYS = [...Array.from({ length: 15 }, (_, i) => `11-${16 + i}`), ...Array.from({ length: 15 }, (_, i) => `12-${String(i + 1).padStart(2, '0')}`)];

/** 견본 — 문서 미리보기용. 앱에서는 불러온 값을 data 로 넘긴다 */
export const SAMPLE_DASHBOARD: DashboardData = {
  updatedAt: '2026-12-15 09:00',
  stats: [
    { label: '오늘 가입한 사용자', value: 128, delta: 12.5, deltaLabel: '어제 대비' },
    { label: '활성 사용자', value: 3420, delta: 2.1, deltaLabel: '지난주 대비' },
    { label: '답변 대기 문의', value: 12, delta: -3, deltaUnit: '', deltaLabel: '어제 대비', invert: true },
    { label: '결제 실패 구독', value: 3, delta: 1, deltaUnit: '', deltaLabel: '어제 대비', invert: true },
  ],
  days: DAYS,
  active: DAYS.map((_, i) => 3000 + Math.round(180 * Math.sin(i / 2.5)) + i * 12),
  inquiryTypes: [
    { label: '결제', value: 42 },
    { label: '로그인', value: 31 },
    { label: '오류 신고', value: 18 },
    { label: '기능 제안', value: 9 },
    { label: '기타', value: 6 },
  ],
  todos: [
    { id: 'inquiries', title: '답변 대기 문의', count: 12, href: '/admin/inquiries' },
    { id: 'reports', title: '접수된 신고', count: 3, href: '/admin/reports' },
    { id: 'billing', title: '결제 실패 구독', count: 3, href: '/admin/users' },
  ],
};

export interface DashboardScreenProps {
  /** 화면 옮기기 — Next 는 useRouter().push */
  navigate: (href: string) => void;
  data: DashboardData;
  /** 본문(main)의 id (기본 main) */
  mainId?: string;
}

export function DashboardScreen({ navigate, data, mainId }: DashboardScreenProps) {
  return (
    <AdminPage mainId={mainId} breadcrumb={<Breadcrumb items={[{ label: '홈' }]} />} actions={<ThemeToggle size="sm" />}>
      <PageHeader title="홈" description={`${data.updatedAt} 기준`} />
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*45)),1fr))] gap-3">
        {data.stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,calc(var(--spacing)*80)),1fr))] gap-5">
        <Card title="활성 사용자" description="최근 30일" titleAs="h2">
          <LineChart label="최근 30일 활성 사용자" labels={data.days} series={[{ name: '활성 사용자', values: data.active }]} />
        </Card>
        <Card title="문의 유형" description="최근 30일" titleAs="h2">
          <BarList label="최근 30일 문의 유형" items={data.inquiryTypes} />
        </Card>
      </div>
      <Card title="할 일" titleAs="h2" divided>
        {data.todos.length ? (
          <List variant="plain">
            {data.todos.map((t) => (
              <ListItem
                key={t.id}
                title={t.title}
                trailing={`${t.count}건`}
                chevron
                href={t.href}
                onPress={(e) => {
                  // ⌘ · Ctrl · Shift 클릭은 브라우저에 맡겨 새 탭 · 새 창으로 연다
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  navigate(t.href);
                }}
              />
            ))}
          </List>
        ) : (
          <EmptyState size="sm" icon={CircleCheck} title="처리할 일이 없어요" />
        )}
      </Card>
    </AdminPage>
  );
}
