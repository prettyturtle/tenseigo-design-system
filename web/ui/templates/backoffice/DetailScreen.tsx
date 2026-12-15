'use client';
// 관리 화면 상세 · 수정 — 화면 머리(상태 · 동작) + 입력 묶음 + 읽기 전용 정보 + 저장 막대. AdminLayout 안에 둔다.
// 놓는 곳: 앱의 부품 폴더(예: components/admin/DetailScreen.tsx). 아이콘은 lucide-react — 앱에 없으면 개발자에게 `pnpm add lucide-react` 를 부탁한다.
// Next App Router — app/admin/notices/[id]/page.tsx(서버에서 불러오기) + 같은 폴더 Client.tsx:
//   // page.tsx
//   import { Client } from './Client';
//   export default async function Page({ params }: { params: Promise<{ id: string }> }) {
//     const { id } = await params;
//     return <Client notice={await getNotice(id)} />; // getNotice = 앱의 불러오기
//   }
//   // Client.tsx
//   'use client';
//   import { useRouter } from 'next/navigation';
//   import { DetailScreen, type NoticeDetail } from '@/components/admin/DetailScreen';
//   export function Client({ notice }: { notice: NoticeDetail }) {
//     const router = useRouter();
//     return <DetailScreen key={notice.id} notice={notice} navigate={router.push} onSave={async (values) => { /* 저장 요청 */ }} />;
//   }
// 화면 안 이동(위치 · 미리보기)은 leave() 가 저장하지 않은 변경을 묻는다. 옆 메뉴 이동 · 브라우저 뒤로 가기는 묻지 않는다.
// 바꿀 곳: BASE · 입력칸 · 정보 항목. 데이터는 notice 로 받는다(SAMPLE_NOTICE 는 문서 미리보기용 견본)
import { Button } from '@tenseigo/ui/actions/Button';
import { ThemeToggle } from '@tenseigo/ui/actions/ThemeToggle';
import { AdminPage } from '@tenseigo/ui/backoffice/AdminShell';
import { FormSection } from '@tenseigo/ui/backoffice/FormSection';
import { PageHeader } from '@tenseigo/ui/backoffice/PageHeader';
import { SaveBar } from '@tenseigo/ui/backoffice/SaveBar';
import { StatusBadge, type ContentStatus } from '@tenseigo/ui/backoffice/StatusBadge';
import { Card } from '@tenseigo/ui/data-display/Card';
import { DescriptionList } from '@tenseigo/ui/data-display/DescriptionList';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { Breadcrumb, type BreadcrumbItem } from '@tenseigo/ui/navigation/Breadcrumb';
import { Dialog } from '@tenseigo/ui/overlays/Dialog';
import { Eye } from 'lucide-react';
import { useState } from 'react';

const BASE = '/admin/notices';

export interface NoticeValues {
  title: string;
  body: string;
}

export interface NoticeDetail {
  id: string;
  status: ContentStatus;
  author: string;
  /** 날짜는 서버가 만든 글자를 그대로 쓴다 */
  created: string;
  updated: string;
  values: NoticeValues;
}

/** 견본 — 문서 미리보기용. 앱에서는 주소의 id 로 불러온 공지를 notice 로 넘긴다 */
export const SAMPLE_NOTICE: NoticeDetail = {
  id: 'n-1042',
  status: 'ready',
  author: 'Mina Kim',
  created: '2026-12-12 14:20',
  updated: '2026-12-14 10:05',
  values: { title: '12월 정기 점검 안내', body: '12월 18일 오전 2시부터 4시까지 서비스 점검이 있어요. 점검 중에는 앱을 쓸 수 없어요.' },
};

export interface DetailScreenProps {
  /** 화면 옮기기 — Next 는 useRouter().push */
  navigate: (href: string) => void;
  /** 저장 요청 — 실패하면 던진다(입력한 값은 그대로 남고 오류를 알린다) */
  onSave: (values: NoticeValues) => Promise<void>;
  notice: NoticeDetail;
  /** 본문(main)의 id (기본 main) */
  mainId?: string;
}

export function DetailScreen({ navigate, onSave, notice, mainId }: DetailScreenProps) {
  const [saved, setSaved] = useState<NoticeValues>(notice.values);
  const [values, setValues] = useState<NoticeValues>(notice.values);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  // 저장하지 않은 채 옮기려던 주소 — 있으면 확인 창이 열린다
  const [leaving, setLeaving] = useState<string | null>(null);
  const dirty = values.title !== saved.title || values.body !== saved.body;
  const titleMissing = !values.title.trim();
  const set = (key: keyof NoticeValues) => (v: string) => setValues((prev) => ({ ...prev, [key]: v }));
  const crumbs: BreadcrumbItem[] = [{ label: '공지', href: BASE }, { label: saved.title }];

  /** 화면 안의 모든 이동 — 저장하지 않은 변경이 있으면 먼저 묻는다 */
  const leave = (href: string) => (dirty ? setLeaving(href) : navigate(href));

  const save = async () => {
    setSaving(true);
    setFailed(false);
    try {
      await onSave(values);
      setSaved(values);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage
      mainId={mainId}
      breadcrumb={
        <Breadcrumb
          items={crumbs}
          onNavigate={(i, e) => {
            const href = crumbs[i]?.href;
            // ⌘ · Ctrl · Shift 클릭은 브라우저에 맡겨 새 탭 · 새 창으로 연다
            if (!href || e.metaKey || e.ctrlKey || e.shiftKey) return;
            e.preventDefault();
            leave(href);
          }}
        />
      }
      actions={<ThemeToggle size="sm" />}
    >
      <PageHeader
        title={saved.title}
        status={<StatusBadge status={notice.status} fit />}
        actions={
          <Button variant="secondary" leadingIcon={Eye} onClick={() => leave(`${BASE}/${notice.id}/preview`)}>
            미리보기
          </Button>
        }
      />
      <InlineAlert tone="danger" open={failed} onDismiss={() => setFailed(false)}>
        저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.
      </InlineAlert>
      <FormSection title="내용" description="앱의 공지 목록과 알림에 보이는 글이에요.">
        <TextField label="제목" value={values.title} onValueChange={set('title')} required status={titleMissing ? 'error' : 'default'} help={titleMissing ? '제목을 입력해 주세요.' : undefined} />
        <TextField label="본문" variant="multiline" rows={5} maxRows={12} value={values.body} onValueChange={set('body')} />
      </FormSection>
      <Card title="정보" titleAs="h2">
        <DescriptionList
          density="compact"
          items={[
            { label: '공지 ID', value: notice.id },
            { label: '작성자', value: notice.author },
            { label: '만든 날', value: notice.created },
            { label: '수정일', value: notice.updated },
          ]}
        />
      </Card>
      <SaveBar dirty={dirty} saving={saving} saveDisabled={titleMissing} onSave={save} onCancel={() => setValues(saved)} guardUnload />
      <Dialog
        variant="danger"
        open={leaving !== null}
        title="저장하지 않고 나갈까요?"
        description="저장하지 않은 변경이 있어요. 나가면 고친 내용이 사라져요."
        actions={[
          { value: 'cancel', label: '취소', role: 'cancel' },
          { value: 'leave', label: '나가기', role: 'destructive' },
        ]}
        onRequestClose={(reason) => {
          if (reason === 'leave' && leaving) navigate(leaving);
          setLeaving(null);
        }}
      />
    </AdminPage>
  );
}
