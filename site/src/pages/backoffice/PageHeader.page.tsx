import { Button } from '@tenseigo/ui/actions/Button';
import { SplitButton } from '@tenseigo/ui/actions/SplitButton';
import { PageHeader } from '@tenseigo/ui/backoffice/PageHeader';
import { StatusBadge } from '@tenseigo/ui/backoffice/StatusBadge';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Breadcrumb } from '@tenseigo/ui/navigation/Breadcrumb';
import { Tabs } from '@tenseigo/ui/navigation/Tabs';
import { HelpTip } from '@tenseigo/ui/overlays/HelpTip';
import { Download, History } from 'lucide-react';
import { Example, PageHeader as DocHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'PageHeader',
  category: 'backoffice',
  order: 0.5,
  description: '백오피스 화면 머리 — 위치 · 제목 · 도움말 · 상태 · 설명 · 동작 · 탭을 한 틀에 놓습니다. 좁으면 동작이 제목 아래 줄로 내려갑니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'title', type: 'ReactNode', required: true, description: '화면 제목 — h1 (화면마다 하나)' },
  { name: 'help', type: 'ReactNode', description: '제목 옆 「?」 — HelpTip' },
  { name: 'breadcrumb', type: 'ReactNode', description: '제목 위 위치 — Breadcrumb' },
  { name: 'description', type: 'ReactNode', description: '제목 아래 한두 줄 설명' },
  { name: 'status', type: 'ReactNode', description: '제목 옆 상태 — StatusBadge fit' },
  { name: 'actions', type: 'ReactNode', description: '오른쪽 동작 — 보조 버튼을 먼저, 주요 버튼(Button · SplitButton)을 맨 끝에' },
  { name: 'tabs', type: 'ReactNode', description: '머리 아래 탭 줄 — Tabs' },
];

const crumb = [{ label: '학기 · 장면', href: '#' }, { label: '중1 1학기', href: '#' }, { label: '첫 등교' }];

export default function PageHeaderPage() {
  return (
    <>
      <DocHeader meta={meta} importLine="import { PageHeader } from '@tenseigo/ui/backoffice/PageHeader';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="start"
          title="목록 화면"
          description="제목 · 도움말 · 설명 · 보조 동작. 버튼이 많으면 줄을 바꿔 쌓이고 제목을 밀어내지 않습니다."
          code={`<PageHeader
  title="어휘 목록"
  help={<HelpTip label="어휘 목록 도움말">…</HelpTip>}
  description="단어·문형·인사 표현 1,204개. 대사에 쓰는 어휘는 여기서 고릅니다."
  actions={<>
    <Button variant="secondary" leadingIcon={Download}>엑셀로 내려받기</Button>
    <Button>어휘 추가</Button>
  </>}
/>`}
        >
          <PageHeader
            className="w-full"
            title="어휘 목록"
            help={<HelpTip label="어휘 목록 도움말">가르칠 단어 · 문형 · 인사 표현 목록이에요.</HelpTip>}
            description="단어·문형·인사 표현 1,204개. 대사에 쓰는 어휘는 여기서 고릅니다."
            actions={
              <>
                <Button variant="secondary" leadingIcon={Download} onClick={() => toast('어휘 목록을 엑셀로 내려받아요', { id: 'ph' })}>
                  엑셀로 내려받기
                </Button>
                <Button onClick={() => toast('어휘 추가 창을 열어요', { id: 'ph' })}>어휘 추가</Button>
              </>
            }
          />
        </Example>
        <Example
          align="start"
          title="상세 화면 — 위치 · 상태 · 나눔 버튼 · 탭"
          description="상태는 제목 옆에, 주요 동작은 오른쪽 끝에 SplitButton 으로. 탭은 머리 아래에 붙습니다."
          code={`<PageHeader
  breadcrumb={<Breadcrumb items={[{ label: '학기 · 장면', href: '/admin/terms' }, { label: '중1 1학기', href: '…' }, { label: '첫 등교' }]} />}
  title="첫 등교"
  status={<StatusBadge status="polishing" fit />}
  description="scene-0312 · v3 작업 버전"
  actions={<>
    <Button size="sm" variant="ghost" leadingIcon={History}>변경 기록</Button>
    <SplitButton items={[{ value: 'excel', label: '이 장면 엑셀로 내려받기' }]} onSelect={run}>원어민 검수 요청</SplitButton>
  </>}
  tabs={<Tabs label="장면 편집기" items={[{ id: 'edit', label: '편집' }, { id: 'checks', label: '검사', count: 2 }]} />}
/>`}
        >
          <PageHeader
            className="w-full"
            breadcrumb={<Breadcrumb items={crumb} onNavigate={(_, e) => e.preventDefault()} />}
            title="첫 등교"
            status={<StatusBadge status="polishing" fit />}
            description="scene-0312 · v3 작업 버전"
            actions={
              <>
                <Button size="sm" variant="ghost" leadingIcon={History} onClick={() => toast('변경 기록을 열어요', { id: 'ph' })}>
                  변경 기록
                </Button>
                <SplitButton
                  items={[{ value: 'excel', label: '이 장면 엑셀로 내려받기' }]}
                  onClick={() => toast('원어민 검수를 요청했어요', { id: 'ph' })}
                  onSelect={() => toast('이 장면을 엑셀로 내려받아요', { id: 'ph' })}
                  menuLabel="다른 동작"
                >
                  원어민 검수 요청
                </SplitButton>
              </>
            }
            tabs={
              <Tabs
                label="장면 편집기"
                items={[
                  { id: 'edit', label: '편집' },
                  { id: 'checks', label: '검사', count: 2 },
                  { id: 'review', label: '원어민 검수 의견' },
                ]}
              />
            }
          />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '제목은 h1 입니다. 한 화면에 PageHeader 는 하나만 둡니다.',
            '읽는 순서는 위치 → 제목 · 상태 → 설명 → 동작 → 탭으로 보이는 순서와 같습니다. 좁아져 줄이 바뀌어도 순서는 그대로입니다.',
            '훅을 쓰지 않아 서버 부품 안에서도 그립니다(넘긴 버튼 · 탭은 각자 브라우저 부품).',
          ]}
        />
      </Section>
    </>
  );
}
