import { Button } from '@tenseigo/ui/actions/Button';
import { ProblemsPanel, type Problem } from '@tenseigo/ui/backoffice/ProblemsPanel';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ProblemsPanel',
  category: 'backoffice',
  order: 14.6,
  description: '검사 결과 묶음 — 머리에 오류 · 경고 · 안내 개수, 종류별로 나눈 목록, 줄마다 위치와 「이동」. 종류로 거를 수 있고 문제가 없으면 「문제 없어요」.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'problems', type: 'Problem[]', required: true, description: '{ id, severity: error | warning | info, message, location? } — 묶음 안은 넘긴 순서 그대로' },
  { name: 'onNavigate', type: '(problem) => void', description: '주면 줄마다 「이동」 — 그 칸으로 옮겨 가서 강조한다' },
  { name: 'title · titleAs', type: "string · 'h2' | 'h3'", default: "'검사 결과' · 'h3'", description: '머리 제목' },
  { name: 'description', type: 'ReactNode', description: '제목 아래 한 줄 (저장할 때마다 다시 검사해요)' },
  { name: 'actions', type: 'ReactNode', description: '머리 오른쪽 — 「다시 검사」 등' },
  { name: 'filter · defaultFilter · onFilterChange', type: "'all' | severity", default: "'all'", description: '종류 거르기 (두 종류 이상일 때만 보인다). 고른 종류가 사라지면 전체로 본다' },
  { name: 'emptyText', type: 'string', description: '문제가 없을 때 글 (기본: 문제 없어요)' },
];

const sample: Problem[] = [
  { id: 'p1', severity: 'error', message: '한국어 뜻이 비었어요', location: '대사 3' },
  { id: 'p2', severity: 'error', message: '정답 위치가 세 문제 연속 같아요', location: '문제 4' },
  { id: 'p3', severity: 'warning', message: '한 대사에 새 어휘가 2개예요 (1개까지)', location: '대사 5' },
  { id: 'p4', severity: 'info', message: '앞 학기 장면이 아직 없어 그 학기 어휘 12개를 아는 어휘로 셌어요' },
];

function Demo() {
  const [problems, setProblems] = useState(sample);
  return (
    <ProblemsPanel
      className="w-full max-w-2xl"
      problems={problems}
      description="저장할 때마다 다시 검사해요."
      onNavigate={(p) => toast(`${p.location ?? '장면'} 칸으로 이동해요`, { id: 'pp' })}
      actions={
        <Button size="sm" variant="ghost" leadingIcon={RefreshCw} onClick={() => setProblems((ps) => (ps.length ? ps.slice(1) : sample))}>
          다시 검사
        </Button>
      }
    />
  );
}

export default function ProblemsPanelPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ProblemsPanel } from '@tenseigo/ui/backoffice/ProblemsPanel';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="start"
          description="「다시 검사」를 누를 때마다 하나씩 고쳐집니다(예시). 다 고치면 「문제 없어요」가 되고, 한 번 더 누르면 처음으로 돌아갑니다."
          code={`<ProblemsPanel
  problems={checks.map((c) => ({ id: c.id, severity: c.level === 'fail' ? 'error' : 'warning', message: c.message, location: c.at && \`대사 \${c.at}\` }))}
  description="저장할 때마다 다시 검사해요."
  onNavigate={(p) => goTo(p.id)}
  actions={<Button size="sm" variant="ghost" leadingIcon={RefreshCw} onClick={recheck}>다시 검사</Button>}
/>`}
        >
          <Demo />
        </Example>
        <Example align="start" title="문제 없음" description="빈 칸은 EmptyState(작게)입니다." code={`<ProblemsPanel title="커리큘럼 검사" problems={[]} />`}>
          <ProblemsPanel className="w-full max-w-2xl" title="커리큘럼 검사" problems={[]} />
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '구역 이름은 머리 제목입니다. 종류마다 아이콘에 「오류 · 경고 · 안내」 이름이 있어 색 없이도 읽힙니다.',
            '「이동」은 위치가 있으면 「대사 3 위치로 이동」으로 읽습니다.',
            '종류 거르기는 SegmentedControl(라디오 묶음 — 방향키로 옮김)이고, 결과가 없는 종류는 꺼져 빈 목록에 갇히지 않습니다.',
          ]}
        />
      </Section>
    </>
  );
}
