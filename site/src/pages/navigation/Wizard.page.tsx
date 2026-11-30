import { toast } from '@tenseigo/ui/feedback/Toast';
import { DeviceFrame } from '@tenseigo/ui/data-display/DeviceFrame';
import { SegmentedControl } from '@tenseigo/ui/inputs/SegmentedControl';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { useWizardValidation, Wizard, type WizardStep } from '@tenseigo/ui/navigation/Wizard';
import contract from '@tenseigo/ui/navigation/Wizard.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Wizard',
  category: 'navigation',
  order: 11,
  description: '여러 단계로 나눈 입력 흐름. Steps + 지금 단계 내용 + 이전 · 다음(마지막은 완료). 다음은 그 단계의 검사(비동기 가능)를 통과해야 넘어가고, 단계가 바뀌면 포커스가 새 단계 제목으로 갑니다.',
  status: 'beta',
};

// 단계 내용이 자기 폼 상태를 가지고 검사를 건다 (useWizardValidation)
function NameStep({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [error, setError] = useState<string>();
  useWizardValidation(async () => {
    // 서버에 묻는 검사처럼 잠깐 기다린다
    await new Promise((r) => setTimeout(r, 600));
    const ok = value.trim().length >= 2;
    setError(ok ? undefined : '이름을 두 글자 이상 입력해 주세요');
    return ok;
  });
  return <TextField label="부를 이름" value={value} onValueChange={onChange} status={error ? 'error' : 'default'} help={error ?? '대화에서 인물이 이 이름으로 불러요'} />;
}

function useSignupSteps(): WizardStep[] {
  const [goal, setGoal] = useState('15');
  const [name, setName] = useState('');
  return [
    {
      id: 'goal',
      label: '하루 목표',
      description: '나중에 바꿀 수 있어요',
      content: (
        <SegmentedControl
          label="하루 목표"
          value={goal}
          onValueChange={setGoal}
          options={[
            { value: '5', label: '5분' },
            { value: '15', label: '15분' },
            { value: '30', label: '30분' },
          ]}
        />
      ),
    },
    { id: 'name', label: '이름', content: <NameStep value={name} onChange={setName} /> },
    {
      id: 'check',
      label: '확인',
      content: (
        <p className="text-body text-text-muted">
          하루 {goal}분, 「{name || '이름 없음'}」 으로 시작해요.
        </p>
      ),
    },
  ];
}

function InlineDemo() {
  const steps = useSignupSteps();
  const [current, setCurrent] = useState(0);
  return (
    <Wizard
      className="w-full max-w-lg"
      steps={steps}
      current={current}
      onCurrentChange={setCurrent}
      headingLevel={3}
      onFinish={async () => {
        await new Promise((r) => setTimeout(r, 600));
        toast.success('가입을 마쳤어요');
        setCurrent(0);
      }}
    />
  );
}

function MobileDemo() {
  const steps = useSignupSteps();
  return (
    <DeviceFrame height={576} scroll="none">
      <div data-scroll-region="y" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pt-6">
        <Wizard steps={steps} actions="bottom" headingLevel={3} onFinish={() => void toast.success('가입을 마쳤어요')} className="flex-1" />
      </div>
    </DeviceFrame>
  );
}

export default function WizardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Wizard, useWizardValidation } from '@tenseigo/ui/navigation/Wizard';" />

      <Section title="예제">
        <Example
          title="inline — 버튼 줄"
          description="이름 단계에서 비운 채 다음을 누르면 잠깐 검사(비동기)한 뒤 넘어가지 않고 칸에 오류가 납니다. 단계가 바뀌면 포커스가 새 단계 제목으로 가고 「3단계 중 2단계, 이름」을 읽어 줍니다. 끝낸 단계의 원을 누르면 돌아갑니다."
          align="stretch"
          code={{
            web: `function NameStep() {
  useWizardValidation(async () => {
    const ok = await checkName(name);   // 비동기 가능
    setError(ok ? undefined : '이름을 두 글자 이상 입력해 주세요');
    return ok;
  });
  return <TextField label="부를 이름" … />;
}

<Wizard
  steps={[
    { id: 'goal', label: '하루 목표', content: <GoalStep /> },
    { id: 'name', label: '이름', content: <NameStep /> },
    { id: 'check', label: '확인', content: <Summary /> },
  ]}
  guard={(from, to) => to > from || confirmLeave()}
  onFinish={submit}
/>`,
            swift: `TWizard(
  steps: [
    TWizardStep(id: "goal", label: "하루 목표") { GoalStep() },
    TWizardStep(id: "name", label: "이름", validate: { await checkName(name) }) { NameStep() },
    TWizardStep(id: "check", label: "확인") { Summary() },
  ],
  current: $current,
  onFinish: { await submit() }
)`,
            kotlin: `TWizard(
  steps = listOf(
    TWizardStep(id = "goal", label = "하루 목표") { GoalStep() },
    TWizardStep(id = "name", label = "이름", validate = { checkName(name) }) { NameStep() },
    TWizardStep(id = "check", label = "확인") { Summary() },
  ),
  current = current,
  onCurrentChange = { current = it },
  onFinish = { submit() },
)`,
          }}
        >
          <InlineDemo />
        </Example>

        <Example
          title="bottom — 모바일"
          description="actions='bottom' 이면 이전 · 다음이 화면 아래 BottomCTA 로 붙습니다. 첫 단계에서는 이전 버튼이 없습니다."
          code={{
            web: `<Wizard steps={steps} actions="bottom" onFinish={submit} />`,
            swift: `TWizard(steps: steps, current: $current, actions: .bottom, onFinish: { await submit() })`,
            kotlin: `TWizard(steps = steps, current = current, onCurrentChange = { current = it }, actions = WizardActions.Bottom, onFinish = { submit() })`,
          }}
        >
          <MobileDemo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '단계가 바뀌면 포커스가 새 단계 제목(tabindex=-1)으로 가서 다음 Tab 이 그 단계의 첫 칸입니다. 처음 그림에서는 포커스를 옮기지 않습니다.',
            '공용 알림 영역(announce)으로 「3단계 중 2단계, 이름」을 읽어 줍니다.',
            '검사가 실패하면 넘어가지 않습니다. 무엇이 틀렸는지는 단계 내용이 칸의 오류 · ErrorSummary 로 보여 줍니다.',
            '검사 · 완료가 끝날 때까지 다음 · 완료 버튼은 기다림 표시이고, 두 번 눌러도 한 번만 돕니다.',
            'guard 는 앞뒤 어느 쪽으로 옮기든 불립니다 — 저장하지 않은 내용을 확인할 때 씁니다.',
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
