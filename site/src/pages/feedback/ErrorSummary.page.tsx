import { Button } from '@tenseigo/ui/actions/Button';
import { ErrorSummary, type ErrorSummaryItem } from '@tenseigo/ui/feedback/ErrorSummary';
import contract from '@tenseigo/ui/feedback/ErrorSummary.contract.json';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'ErrorSummary',
  category: 'feedback',
  order: 13,
  description: '긴 폼 맨 위의 오류 모음. 제출이 막히면 나타나 스스로 포커스를 받고, 목록의 링크를 누르면 그 칸으로 포커스가 갑니다 (GOV.UK error summary).',
  status: 'beta',
};

function Demo() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<ErrorSummaryItem[]>([]);
  const [tries, setTries] = useState(0);
  const messageOf = (id: string) => errors.find((e) => e.id === id)?.message;
  const submit = () => {
    const next: ErrorSummaryItem[] = [];
    if (!name.trim()) next.push({ id: 'es-name', message: '이름을 입력해 주세요' });
    if (!/^\S+@\S+\.\S+$/.test(email)) next.push({ id: 'es-email', message: '이메일 주소를 example@mail.com 처럼 입력해 주세요' });
    setErrors(next);
    setTries((n) => n + 1);
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ErrorSummary errors={errors} focusKey={tries} headingLevel={3} />
      <TextField id="es-name" label="이름" value={name} onValueChange={setName} status={messageOf('es-name') ? 'error' : 'default'} help={messageOf('es-name')} />
      <TextField
        id="es-email"
        label="이메일"
        type="email"
        inputMode="email"
        value={email}
        onValueChange={setEmail}
        status={messageOf('es-email') ? 'error' : 'default'}
        help={messageOf('es-email')}
      />
      <Button onClick={submit}>저장</Button>
    </div>
  );
}

export default function ErrorSummaryPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ErrorSummary } from '@tenseigo/ui/feedback/ErrorSummary';" />

      <Section title="예제">
        <Example
          description="비운 채 저장을 누르면 위에 오류 모음이 나타나 포커스를 받습니다. 링크를 누르면 그 칸으로 포커스가 가고 라벨이 보이게 화면이 맞춰집니다. 다시 눌러도(focusKey) 포커스를 다시 받습니다."
          align="stretch"
          code={{
            web: `const [errors, setErrors] = useState<ErrorSummaryItem[]>([]);
const [tries, setTries] = useState(0);

<form onSubmit={(e) => { e.preventDefault(); setErrors(check(values)); setTries((n) => n + 1); }}>
  <ErrorSummary errors={errors} focusKey={tries} />
  <TextField id="name" label="이름" status={err('name') ? 'error' : 'default'} help={err('name')} … />
  <TextField id="email" label="이메일" … />
</form>`,
            swift: `@FocusState private var focused: Field?
@AccessibilityFocusState private var summaryFocused: Bool

TErrorSummary(errors: errors) { field in focused = field }   // 링크를 누르면 그 칸으로
  .accessibilityFocused($summaryFocused)
  .onChange(of: tries) { summaryFocused = !errors.isEmpty }`,
            kotlin: `val summary = remember { FocusRequester() }

TErrorSummary(
  errors = errors,
  onErrorPress = { field -> requesters[field]?.requestFocus() },
  modifier = Modifier.focusRequester(summary).focusable(),
)
LaunchedEffect(tries) { if (errors.isNotEmpty()) summary.requestFocus() }`,
          }}
        >
          <Demo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '나타나면 상자(tabindex=-1)로 포커스가 와서 제목과 목록이 읽히고, 다음 Tab 은 첫 링크입니다. 위험 InlineAlert 라 role=alert 도 함께 답니다 (GOV.UK 와 같음).',
            '링크는 칸의 id 로 갑니다 — TextField 의 id, FieldFrame 의 라벨이 가리키는 요소. 포커스를 못 받는 묶음이면 tabindex=-1 을 달아 받게 합니다.',
            '오류 문구는 칸 아래 도움말 줄과 같은 말을 씁니다. 글쓰기 가이드대로 무엇을 하면 되는지까지 씁니다.',
            '주소의 # 를 바꾸지 않습니다 — 앱 라우터를 건드리지 않게 (SkipLink 와 같음).',
            'Select · DatePicker 처럼 id 를 받지 않는 칸은 아직 링크로 갈 수 없습니다.',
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
