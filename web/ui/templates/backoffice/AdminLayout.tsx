'use client';
// 관리 화면 틀 — 옆 메뉴(AdminSidebar) + 화면 틀(AdminShell). 화면마다의 머리 막대 · 본문은 각 화면의 AdminPage 가 그린다.
// 놓는 곳: 앱의 부품 폴더(예: components/admin/AdminLayout.tsx). 아이콘은 lucide-react — 앱에 없으면 개발자에게 `pnpm add lucide-react` 를 부탁한다.
// Next App Router — app/admin/layout.tsx:
//   'use client';
//   import { usePathname, useRouter } from 'next/navigation';
//   import type { ReactNode } from 'react';
//   import { AdminLayout } from '@/components/admin/AdminLayout';
//   export default function Layout({ children }: { children: ReactNode }) {
//     const router = useRouter();
//     return <AdminLayout current={usePathname()} navigate={router.push}>{children}</AdminLayout>;
//   }
// 관리 화면은 루트 layout 의 <main> 밖에 둔다 — 루트 layout 이 children 을 <main> 으로 감싸면 route group(app/(admin)/layout.tsx)으로 나눈다.
// 바꿀 곳: SECTIONS(메뉴 · 주소 · 개수), Brand 의 mark · brand, 아래 사용자 이름
import { AdminShell } from '@tenseigo/ui/backoffice/AdminShell';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { Brand } from '@tenseigo/ui/marketing/Brand';
import { Sidebar, type SidebarSection } from '@tenseigo/ui/navigation/Sidebar';
import { Flag, Home, Megaphone, MessageSquare, Settings, Users } from 'lucide-react';
import type { ReactNode } from 'react';

// 앱 데이터로 바꾼다 — 메뉴 이름은 그 화면의 제목과 같은 말로, count(옆 개수)도 서버에서 받은 값으로
const SECTIONS: SidebarSection[] = [
  { id: 'main', items: [{ id: 'home', label: '홈', icon: Home, href: '/admin' }] },
  { id: 'content', label: '콘텐츠', items: [{ id: 'notices', label: '공지', icon: Megaphone, href: '/admin/notices' }] },
  {
    id: 'ops',
    label: '운영',
    items: [
      { id: 'inquiries', label: '문의', icon: MessageSquare, href: '/admin/inquiries', count: 12 },
      { id: 'reports', label: '신고', icon: Flag, href: '/admin/reports', count: 3 },
      { id: 'users', label: '사용자', icon: Users, href: '/admin/users' },
    ],
  },
  { id: 'system', label: '시스템', items: [{ id: 'settings', label: '설정', icon: Settings, href: '/admin/settings' }] },
];

const ITEMS = SECTIONS.flatMap((s) => s.items);

/** 지금 주소에 맞는 메뉴 — 가장 길게 맞는 주소(/admin/inquiries/42 → 문의) */
function currentId(pathname: string) {
  const hits = ITEMS.filter((i) => i.href && (pathname === i.href || pathname.startsWith(`${i.href}/`)));
  return hits.sort((a, b) => b.href!.length - a.href!.length)[0]?.id;
}

export interface AdminSidebarProps {
  /** 지금 주소(pathname) */
  current: string;
  /** 주면 메뉴를 눌렀을 때 페이지를 새로 읽지 않고 옮긴다 — Next 는 useRouter().push */
  navigate?: (href: string) => void;
}

export function AdminSidebar({ current, navigate }: AdminSidebarProps) {
  return (
    <Sidebar
      className="h-full border-r border-border"
      sections={SECTIONS}
      value={currentId(current)}
      onChange={(id, e) => {
        const href = ITEMS.find((i) => i.id === id)?.href;
        // ⌘ · Ctrl · Shift 클릭은 브라우저에 맡겨 새 탭 · 새 창으로 연다
        if (!navigate || !href || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(href);
      }}
      header={<Brand size="sm" suffix="백오피스" />}
      footer={
        <div className="flex items-center gap-2 px-2 py-1">
          <Avatar name="Mina Kim" size="sm" tone="neutral" decorative />
          <span className="truncate text-label font-semibold">Mina Kim</span>
        </div>
      }
    />
  );
}

export interface AdminLayoutProps extends AdminSidebarProps {
  children: ReactNode;
}

export function AdminLayout({ current, navigate, children }: AdminLayoutProps) {
  return <AdminShell sidebar={<AdminSidebar current={current} navigate={navigate} />}>{children}</AdminShell>;
}
