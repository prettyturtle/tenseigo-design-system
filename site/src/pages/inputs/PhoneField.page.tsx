import { isValidKrPhone, PhoneField } from '@tenseigo/ui/inputs/PhoneField';
import contract from '@tenseigo/ui/inputs/PhoneField.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit';

export const meta: PageMeta = {
  title: 'PhoneField',
  category: 'inputs',
  order: 23,
  description: '전화번호 칸 — 치는 대로 한국 번호 모양(010-1234-5678 · 02-123-4567)으로 하이픈을 넣습니다. 값은 숫자만 주고받습니다.',
  status: 'beta',
};

function SignupDemo() {
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const bad = touched && phone.length > 0 && !isValidKrPhone(phone, { mobileOnly: true });
  return (
    <div className="w-full max-w-sm" onBlur={() => setTouched(true)}>
      <PhoneField
        label="휴대폰 번호"
        placeholder="010-1234-5678"
        value={phone}
        onValueChange={(d) => setPhone(d)}
        clearable
        status={bad ? 'error' : 'default'}
        help={bad ? '휴대폰 번호를 다시 확인해 주세요' : phone ? `저장되는 값: ${phone}` : '보호자 동의 문자를 받을 번호예요'}
      />
    </div>
  );
}

export default function PhoneFieldPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { PhoneField, isValidKrPhone } from '@tenseigo/ui/inputs/PhoneField';" />
      <Section title="예제">
        <Example
          title="휴대폰 번호 + 검사"
          description="칸을 떠날 때 isValidKrPhone(값, { mobileOnly: true }) 로 검사해 status 로 알립니다. 가운데를 고쳐도 커서가 그 자리에 남습니다. 앱의 전화 숫자판에는 반환 키가 없어 키보드 위 막대가 「완료」이고, onNext 를 주면 「다음」이 됩니다."
          code={{
            web: `const [phone, setPhone] = useState('');
const bad = phone.length > 0 && !isValidKrPhone(phone, { mobileOnly: true });
<PhoneField label="휴대폰 번호" value={phone} onValueChange={(digits) => setPhone(digits)} status={bad ? 'error' : 'default'} />`,
            swift: `@State private var phone = ""

TPhoneField("휴대폰 번호", digits: $phone, status: phone.isEmpty || TPhoneField.isValid(phone, mobileOnly: true) ? .default : .error)`,
            kotlin: `var phone by remember { mutableStateOf("") }

TPhoneField(label = "휴대폰 번호", digits = phone, onDigitsChange = { phone = it }, status = if (phone.isEmpty() || isValidKrPhone(phone, mobileOnly = true)) FieldStatus.Default else FieldStatus.Error)`,
          }}
        >
          <SignupDemo />
        </Example>
      </Section>
      <Section title="모양" description="앞자리에 따라 끊는 자리가 다릅니다. 숫자 11자리(050 은 12자리)를 넘으면 더 받지 않습니다.">
        <VariantGrid columns={3}>
          <Variant label="휴대폰">
            <PhoneField className="w-full" label="전화번호" defaultValue="01012345678" />
          </Variant>
          <Variant label="서울">
            <PhoneField className="w-full" label="전화번호" defaultValue="021234567" />
          </Variant>
          <Variant label="지역 번호">
            <PhoneField className="w-full" label="전화번호" defaultValue="03112345678" />
          </Variant>
          <Variant label="대표 번호">
            <PhoneField className="w-full" label="전화번호" defaultValue="15881234" />
          </Variant>
          <Variant label="error">
            <PhoneField className="w-full" label="전화번호" defaultValue="0101234" status="error" help="번호를 끝까지 입력해 주세요" />
          </Variant>
          <Variant label="disabled">
            <PhoneField className="w-full" label="전화번호" defaultValue="01012345678" disabled />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>
      <Section title="접근성 · 키보드">
        <A11yNotes
          items={[
            '숫자 키패드(inputMode=tel)가 뜨고, 기기 자동 채우기(tel-national)가 번호를 넣어 줍니다. +82 로 시작하는 값은 0 으로 바꿉니다.',
            '하이픈 뒤에서 Backspace 는 앞 숫자를, 하이픈 앞에서 Delete 는 뒤 숫자를 지웁니다 — 하이픈에 갇히지 않습니다.',
            '오류 문구는 도움말 줄(aria-describedby)로 읽힙니다. 검사 결과는 부모가 status · help 로 넘깁니다.',
          ]}
        />
      </Section>
      <Section title="플랫폼 계약">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
