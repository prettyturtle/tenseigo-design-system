import { AdminShell } from '@tenseigo/ui/backoffice/AdminShell';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { AdminSidebar } from '@tenseigo/ui/templates/backoffice/AdminLayout.tsx';
import layoutSource from '@tenseigo/ui/templates/backoffice/AdminLayout.tsx?raw';
import { DashboardScreen, SAMPLE_DASHBOARD } from '@tenseigo/ui/templates/backoffice/DashboardScreen.tsx';
import dashboardSource from '@tenseigo/ui/templates/backoffice/DashboardScreen.tsx?raw';
import { DetailScreen, SAMPLE_NOTICE } from '@tenseigo/ui/templates/backoffice/DetailScreen.tsx';
import detailSource from '@tenseigo/ui/templates/backoffice/DetailScreen.tsx?raw';
import { ListScreen, SAMPLE_NOTICES } from '@tenseigo/ui/templates/backoffice/ListScreen.tsx';
import listSource from '@tenseigo/ui/templates/backoffice/ListScreen.tsx?raw';
import { LoginScreen } from '@tenseigo/ui/templates/backoffice/LoginScreen.tsx';
import loginSource from '@tenseigo/ui/templates/backoffice/LoginScreen.tsx?raw';
import { useState, type ReactNode } from 'react';
import { CodeBlock, Example, PageHeader, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: '화면 본보기',
  category: 'backoffice',
  order: 0.3,
  description: '새 관리 화면을 시작할 때 복사하는 파일 다섯 개 — 틀(옆 메뉴) · 로그인 · 홈 · 목록 · 상세. 패키지에 실려 있고, 데이터 · 메뉴 · 입력칸만 바꿔 씁니다.',
  status: 'beta',
  isNew: true,
};

const FOLDER = 'node_modules/@tenseigo/ui/templates/backoffice/';

// 브라우저 틀은 높이를 주어도 내용 높이로 늘어나므로, 안쪽 칸에 같은 높이를 직접 준다 — 그래야 머리 막대는 남고 본문(main)만 굴러간다
// 미리보기는 화면 하나를 통째로 그려 사이트 본문 안에 <main> 이 겹친다 — 문서 미리보기만의 예외
const WIDE_HEIGHT = 600;
const LOGIN_HEIGHT = 560;

// 미리보기 안에서는 페이지를 옮기지 않고 주소 줄과 옆 메뉴만 바꾼다
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

/** 로그인 미리보기 — admin 이면 성공해 잠시 로딩을 보인 뒤(실제 앱은 화면이 바뀐다) 처음으로 돌아간다 */
function LoginPreview({ mainId }: { mainId: string }) {
  const [round, setRound] = useState(0);
  return (
    <LoginScreen
      key={round}
      mainId={mainId}
      onSubmit={async (id) => {
        await wait();
        if (id !== 'admin') return '아이디나 비밀번호가 맞지 않아요.';
        setTimeout(() => setRound((n) => n + 1), 1200);
        return null;
      }}
    />
  );
}

/** 옆 메뉴(AdminSidebar)를 붙인 미리보기 — 넓은 화면은 화면 안에서 옮긴 주소를 주소 줄에 보인다. phone 이면 좁은 화면(☰ 서랍) */
function AdminPreview({ start, phone = false, screen }: { start: string; phone?: boolean; screen: (navigate: (href: string) => void) => ReactNode }) {
  const [path, setPath] = useState(start);
  const shell = (
    <AdminShell contained sidebar={<AdminSidebar current={path} navigate={setPath} />}>
      {screen(setPath)}
    </AdminShell>
  );
  if (phone) {
    return (
      <DeviceFrame height={640} scroll="none">
        {shell}
      </DeviceFrame>
    );
  }
  return (
    <DeviceFrame device="browser" size="lg" url={`admin.tenseigo.app${path}`} height={WIDE_HEIGHT}>
      <div className="w-(--breakpoint-lg)" style={{ height: WIDE_HEIGHT }}>
        {shell}
      </div>
    </DeviceFrame>
  );
}

export default function ScreenTemplatesPage() {
  return (
    <>
      <PageHeader meta={meta} />
      <AdminNote />
      <Section title="쓰는 법">
        <A11yNotes
          items={[
            '새 관리 화면은 이 파일들을 앱으로 복사해서 시작합니다. 각 파일 맨 위 주석에 놓을 곳(Next App Router 경로)과 바꿀 곳이 적혀 있습니다.',
            '머리 막대와 굴러가는 본문은 AdminPage 가 그립니다. 손으로 다시 짜지 말고, 본보기의 여백 · 격자도 그대로 둔 채 데이터 · 메뉴 · 입력칸만 바꿉니다.',
            '아이콘은 lucide-react 를 씁니다. 앱에 없으면 pnpm add lucide-react 로 더합니다.',
            '모자란 화면이 있으면 가장 가까운 본보기에서 시작해 부품만 바꿔 끼웁니다.',
          ]}
        />
        <CodeBlock lang="sh" className="mt-5" code={`ls ${FOLDER}\n# AdminLayout.tsx  LoginScreen.tsx  DashboardScreen.tsx  ListScreen.tsx  DetailScreen.tsx`} />
      </Section>
      <Section title="본보기">
        <Example
          title="AdminLayout — 옆 메뉴 + 화면 틀"
          description="모든 관리 화면을 감싸는 틀입니다. 메뉴 항목 · 주소 · 로고 · 사용자 이름만 바꿉니다. navigate 를 주면 메뉴를 눌러도 페이지를 새로 읽지 않습니다. 휴대폰(390)에서는 머리 막대의 ☰ 로 옆 메뉴 서랍을 엽니다. 아래 다른 본보기의 옆 메뉴도 이 파일의 AdminSidebar 입니다."
          code={layoutSource}
        >
          <AdminPreview phone start="/admin" screen={(navigate) => <DashboardScreen data={SAMPLE_DASHBOARD} navigate={navigate} mainId="tpl-layout-main" />} />
        </Example>
        <Example
          title="LoginScreen — 로그인"
          description="AdminShell 밖, 화면 가운데 카드 하나입니다. onSubmit 이 오류 문구를 돌려주면 카드 위에 보이고, 빈 칸이 있으면 그 칸으로 초점이 갑니다. 성공하면 화면이 바뀔 때까지 버튼이 로딩 상태로 남습니다. 미리보기에서는 아이디 admin 이면 성공합니다."
          code={loginSource}
        >
          <DeviceFrame height={640}>
            <div className="h-full *:min-h-full!">
              <LoginPreview mainId="tpl-login-phone-main" />
            </div>
          </DeviceFrame>
          <DeviceFrame device="browser" size="md" url="admin.tenseigo.app/login" height={LOGIN_HEIGHT}>
            <div className="*:min-h-full!" style={{ height: LOGIN_HEIGHT }}>
              <LoginPreview mainId="tpl-login-wide-main" />
            </div>
          </DeviceFrame>
        </Example>
        <Example title="DashboardScreen — 홈" description="숫자 카드 · 최근 30일 그래프 · 할 일 목록입니다. 데이터는 data 로 받고, 문서의 미리보기는 파일 안 견본을 넘깁니다." align="stretch" code={dashboardSource}>
          <AdminPreview start="/admin" screen={(navigate) => <DashboardScreen data={SAMPLE_DASHBOARD} navigate={navigate} mainId="tpl-dashboard-main" />} />
        </Example>
        <Example
          title="ListScreen — 목록"
          description="화면 머리의 추가 버튼, 상태 필터 · 검색 막대, 표입니다. 행을 누르거나 Enter 를 누르면 상세 화면 주소로 옮깁니다."
          align="stretch"
          code={listSource}
        >
          <AdminPreview start="/admin/notices" screen={(navigate) => <ListScreen notices={SAMPLE_NOTICES} navigate={navigate} mainId="tpl-list-main" />} />
        </Example>
        <Example
          title="DetailScreen — 상세 · 수정"
          description="상태 배지 · 동작이 붙은 화면 머리, 입력 묶음, 읽기 전용 정보, 저장 막대입니다. 칸을 고치면 아래에 저장 막대가 나타나고, 저장하지 않은 채 위치 · 미리보기로 옮기려 하면 먼저 묻습니다. 옆 메뉴 · 브라우저 뒤로 가기는 묻지 않습니다."
          align="stretch"
          code={detailSource}
        >
          <AdminPreview start="/admin/notices/n-1042" screen={(navigate) => <DetailScreen notice={SAMPLE_NOTICE} navigate={navigate} onSave={wait} mainId="tpl-detail-main" />} />
        </Example>
      </Section>
    </>
  );
}
