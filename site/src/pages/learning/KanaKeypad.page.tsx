import { TextField } from '@tenseigo/ui/inputs/TextField';
import { KanaKeypad } from '@tenseigo/ui/learning/KanaKeypad';
import contract from '@tenseigo/ui/learning/KanaKeypad.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'KanaKeypad',
  category: 'learning',
  order: 42,
  description: '화면 가나 자판. 50음 표 그대로 행마다 다섯 칸에 히라가나·가타카나 전환, 한 글자 지우기, ん · ー · ゛ · ゜ · 小 키가 있습니다. 친 글자는 값으로 내보냅니다.',
  status: 'beta',
};

function KeypadDemo() {
  const [value, setValue] = useState('');
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <TextField variant="ja" label="친 글자" value={value} onValueChange={setValue} readOnly reserveHelp={false} />
      <KanaKeypad value={value} onValueChange={setValue} />
    </div>
  );
}

export default function KanaKeypadPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { KanaKeypad } from '@tenseigo/ui/learning/KanaKeypad';" />

      <Section title="예제">
        <Example
          title="자판으로 치기"
          description="가나를 누르면 뒤에 붙습니다. ゛ ゜ 小 는 마지막 글자에 표시를 달고(다시 누르면 뗍니다), 달 수 없는 글자 뒤에서는 흐려집니다. 키보드로는 Tab 으로 자판에 들어가 방향키로 옮기고 Space · Enter 로 누릅니다."
          code={{
            web: `<TextField variant="ja" label="친 글자" value={value} onValueChange={setValue} readOnly />
<KanaKeypad value={value} onValueChange={setValue} />`,
            swift: `TTextField("친 글자", variant: .ja, value: $value, readOnly: true)
TKanaKeypad(value: $value)`,
            kotlin: `TTextField(label = "친 글자", variant = TTextFieldVariant.Ja, value = value, onValueChange = { value = it }, readOnly = true)
TKanaKeypad(value = value, onValueChange = { value = it })`,
          }}
        >
          <KeypadDemo />
        </Example>
        <Example
          title="가타카나로 시작"
          description="defaultScript 로 처음 가나 종류를 정합니다. 위 전환으로 언제든 바꿀 수 있습니다."
          code={{
            web: `<KanaKeypad defaultScript="katakana" value={value} onValueChange={setValue} />`,
            swift: `TKanaKeypad(value: $value, defaultScript: .katakana)`,
            kotlin: `TKanaKeypad(value = value, onValueChange = { value = it }, defaultScript = KanaScript.Katakana)`,
          }}
        >
          <div className="w-full max-w-sm">
            <KanaKeypad defaultScript="katakana" />
          </div>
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
