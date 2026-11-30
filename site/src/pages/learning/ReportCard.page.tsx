import { Button } from '@tenseigo/ui/actions/Button';
import { ReportCard, type ReportRow } from '@tenseigo/ui/learning/ReportCard';
import contract from '@tenseigo/ui/learning/ReportCard.contract.json';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ReportCard',
  category: 'learning',
  order: 12,
  description: '통지표 5단계 성적. 칸이 왼쪽부터 차례로 차오르고, 채우기를 누르면 즉시 비운 뒤 처음부터 다시 채웁니다. 편집할 때는 칸을 눌러·끌어·화살표 키로 성적을 바꿉니다.',
  status: 'stable',
};

const ROWS: ReportRow[] = [
  { subject: '聞く', label: '듣기', grade: 4 },
  { subject: '話す', label: '말하기', grade: 3 },
  { subject: '読む', label: '읽기', grade: 4 },
  { subject: '書く', label: '쓰기', grade: 2 },
  { subject: '態度', label: '태도', grade: 5 },
];

function ReplayDemo() {
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ReportCard rows={ROWS} replay={round} data-testid="report-replay" />
      <div>
        <Button variant="secondary" size="sm" leadingIcon={RotateCcw} onClick={() => setRound(round + 1)}>
          채우기
        </Button>
      </div>
    </div>
  );
}

function EditDemo() {
  const [rows, setRows] = useState(ROWS.slice(0, 3));
  return (
    <div className="w-full max-w-md">
      <ReportCard rows={rows} legend={false} data-testid="report-edit" onGradeChange={(i, g) => setRows(rows.map((r, k) => (k === i ? { ...r, grade: g } : r)))} />
    </div>
  );
}

export default function ReportCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ReportCard } from '@tenseigo/ui/learning/ReportCard';" />

      <Section title="예제">
        <Example
          title="채우기 — 다시 보기"
          description="채우기를 누르면 칸이 전환 없이 즉시 비워진 뒤 처음부터 다시 차오릅니다 (replay 값을 바꾼다)."
          code={{
            web: `const [round, setRound] = useState(0);
<ReportCard rows={rows} replay={round} />
<Button onClick={() => setRound(round + 1)}>채우기</Button>`,
            swift: `@State private var round = 0
TReportCard(rows: rows, replay: round)
TButton("채우기") { round += 1 }`,
            kotlin: `var round by remember { mutableIntStateOf(0) }
TReportCard(rows = rows, replay = round)
TButton(text = "채우기", onPress = { round++ })`,
          }}
        >
          <ReplayDemo />
        </Example>
        <Example
          title="성적 바꾸기"
          description="칸을 누르거나 막대 위에서 끌면 그 칸까지 채워집니다. 막대에 포커스를 두고 ← → · Home · End 로도 바꿉니다. 성적 이름이 바뀌어도 폭이 같습니다."
          code={{
            web: `<ReportCard rows={rows} onGradeChange={(row, grade) => setRows(update(rows, row, grade))} />`,
            swift: `TReportCard(rows: rows, onGradeChange: { row, grade in rows[row].grade = grade })`,
            kotlin: `TReportCard(rows = rows, onGradeChange = { row, grade -> rows = update(rows, row, grade) })`,
          }}
        >
          <EditDemo />
        </Example>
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
