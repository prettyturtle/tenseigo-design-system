import { Card } from '@tenseigo/ui/data-display/Card';
import { Checklist, type ChecklistItem } from '@tenseigo/ui/data-display/Checklist';
import contract from '@tenseigo/ui/data-display/Checklist.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Checklist',
  category: 'data-display',
  order: 21,
  description: '끝냄 상태가 있는 할 일 목록 — 오늘의 할 일 · 배포 전 확인. 사용자가 고르면 체크 상자, 시스템이 정하면 ✓ · ○ 표시만. 번호 · 설명 · 링크 · 「3/5」 진행 요약을 고를 수 있습니다.',
  status: 'beta',
};

const today: ChecklistItem[] = [
  { id: 'review', label: '오늘의 복습', description: '아침 조회 · 1~2분', done: true },
  { id: 'scene', label: '새 장면 1개', description: '수업 · 「첫 등교」', href: '#scene' },
  { id: 'words', label: '단어장 카드 넘기기', description: '방과 후', href: '#words' },
];

const prePublish: ChecklistItem[] = [
  { id: 'checks', label: '검사 통과', done: true },
  { id: 'native', label: '원어민 검수 승인', done: true },
  { id: 'voice', label: '모든 대사 음성 통과', description: '12개 중 11개 통과', href: '#audio', linkLabel: '음성 화면으로' },
  { id: 'release', label: '공개일 확인' },
];

function Mine() {
  const [items, setItems] = useState(today);
  return (
    <Card className="w-full max-w-md">
      <Checklist title="오늘의 할 일" showProgress items={items} onItemChange={(id, done) => setItems((all) => all.map((i) => (i.id === id ? { ...i, done } : i)))} />
    </Card>
  );
}

/** 변형 칸도 눌러 볼 수 있게 — 열린 줄은 켜고 끄고, 막은 줄은 그대로 */
function WithDisabled() {
  const [items, setItems] = useState<ChecklistItem[]>([
    { id: 'a', label: '열린 일' },
    { id: 'b', label: '막은 일', disabled: true },
  ]);
  return <Checklist className="w-full" items={items} onItemChange={(id, done) => setItems((all) => all.map((i) => (i.id === id ? { ...i, done } : i)))} />;
}

export default function ChecklistPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Checklist } from '@tenseigo/ui/data-display/Checklist';" />

      <Section title="예제">
        <Example
          title="오늘의 할 일 — 사용자가 고른다"
          description="onItemChange 를 주면 줄마다 체크 상자입니다. 끝낸 줄은 글자만 옅어지고 자리는 그대로라 목록이 들썩이지 않습니다. 링크는 그 일을 하러 가는 곳입니다."
          code={{
            web: `<Checklist
  title="오늘의 할 일"
  showProgress
  items={[
    { id: 'review', label: '오늘의 복습', description: '아침 조회 · 1~2분', done: true },
    { id: 'scene', label: '새 장면 1개', description: '수업 · 「첫 등교」', href: '/scene/0312' },
  ]}
  onItemChange={(id, done) => toggle(id, done)}
/>`,
            swift: `TChecklist(title: "오늘의 할 일", showProgress: true, items: items) { id, done in
  toggle(id, done)
}`,
            kotlin: `TChecklist(
  title = "오늘의 할 일",
  showProgress = true,
  items = items,
  onItemChange = { id, done -> toggle(id, done) },
)`,
          }}
        >
          <Mine />
        </Example>
        <Example
          title="배포 전 확인 — 시스템이 정한다"
          description="onItemChange 가 없으면 읽기 전용 표시입니다. ordered 면 끝내지 않은 줄에 번호가 보입니다. 실제 확인 결과는 서버(배포 직전 검사)가 줍니다."
          code={{
            web: `<Checklist title="배포 전 확인" ordered showProgress items={[
  { id: 'checks', label: '검사 통과', done: true },
  { id: 'voice', label: '모든 대사 음성 통과', description: '12개 중 11개 통과', href: '/admin/audio', linkLabel: '음성 화면으로' },
  { id: 'release', label: '공개일 확인' },
]} />`,
            swift: `TChecklist(title: "배포 전 확인", ordered: true, showProgress: true, items: [
  .init(id: "checks", label: "검사 통과", done: true),
  .init(id: "voice", label: "모든 대사 음성 통과", description: "12개 중 11개 통과", href: audioURL, linkLabel: "음성 화면으로"),
  .init(id: "release", label: "공개일 확인"),
])`,
            kotlin: `TChecklist(title = "배포 전 확인", ordered = true, showProgress = true, items = listOf(
  ChecklistItem("checks", "검사 통과", done = true),
  ChecklistItem("voice", "모든 대사 음성 통과", description = "12개 중 11개 통과", href = audioUrl, linkLabel = "음성 화면으로"),
  ChecklistItem("release", "공개일 확인"),
))`,
          }}
        >
          <Card className="w-full max-w-md">
            <Checklist title="배포 전 확인" ordered showProgress items={prePublish} />
          </Card>
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="읽기 전용 · 순서 없음" note="✓ 끝냄 · ○ 아직">
            <Checklist className="w-full" items={prePublish.slice(0, 3).map(({ href: _h, ...i }) => i)} />
          </Variant>
          <Variant label="ordered" note="○ 안 번호">
            <Checklist className="w-full" ordered items={prePublish.map(({ href: _h, ...i }) => i)} />
          </Variant>
          <Variant label="체크 상자 · disabled" note="막은 줄은 투명도 0.38">
            <WithDisabled />
          </Variant>
          <Variant label="showProgress (제목 없음)" note="「할 일」 로 읽음">
            <Checklist className="w-full" showProgress items={today.map(({ href: _h, ...i }) => i)} />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-[15px] leading-[24px] text-text-muted">
          <li>목록(ul · ordered 면 ol)의 이름은 제목입니다. 제목이 없으면 「할 일」 로 읽습니다.</li>
          <li>읽기 전용 줄은 「오늘의 복습 (끝냄)」 · 「새 장면 1개 (아직 안 함)」 처럼 상태를 글로 읽습니다. 아이콘은 장식입니다.</li>
          <li>진행 막대는 「3개 중 1개 끝냄」 으로 읽고, 눈에 보이는 「1/3」 은 읽지 않습니다(같은 말을 두 번 읽지 않게).</li>
          <li>링크 글이 줄마다 같으면(「바로 가기」) 그 줄 이름을 설명으로 함께 읽습니다.</li>
        </ul>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Checklist.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
