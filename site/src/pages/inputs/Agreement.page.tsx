import { Button } from '@tenseigo/ui/actions/Button';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Agreement, allRequiredAgreed, type AgreementItem } from '@tenseigo/ui/inputs/Agreement';
import contract from '@tenseigo/ui/inputs/Agreement.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Agreement',
  category: 'inputs',
  order: 30,
  description: '가입할 때 약관 동의입니다. 「전체 동의」와 항목마다 (필수)/(선택), 「보기」가 있고, 필수를 모두 동의했는지 검사하는 함수를 함께 씁니다.',
  status: 'beta',
};

const ITEMS: AgreementItem[] = [
  { id: 'age', label: '만 14세 이상이에요', required: true },
  { id: 'terms', label: '이용약관', required: true, detail: <p>Tenseigo 이용약관 본문이 여기에 들어가요.</p> },
  { id: 'privacy', label: '개인정보 수집 및 이용', required: true, detail: <p>수집하는 항목 · 목적 · 보관 기간이 여기에 들어가요.</p> },
  { id: 'marketing', label: '이벤트 · 혜택 알림 받기', detail: <p>새 학기 · 계절 이벤트 소식을 보내 드려요.</p> },
];

function Demo() {
  const [value, setValue] = useState<string[]>([]);
  const [tried, setTried] = useState(false);
  const ok = allRequiredAgreed(ITEMS, value);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Agreement items={ITEMS} value={value} onValueChange={setValue} invalid={tried && !ok} allDescription="선택 항목에 동의하지 않아도 가입할 수 있어요." />
      <Button
        block
        onClick={() => {
          setTried(true);
          if (ok) toast.success('가입했어요');
        }}
      >
        동의하고 가입하기
      </Button>
    </div>
  );
}

export default function AgreementPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Agreement, allRequiredAgreed } from '@tenseigo/ui/inputs/Agreement';" />
      <Section title="예제">
        <Example
          description="필수 항목을 빼고 「동의하고 가입하기」를 누르면 빠진 필수 항목에만 오류 테두리가 생깁니다. 「보기」는 약관 내용을 아래 시트로 엽니다."
          code={{
            web: `const [agreed, setAgreed] = useState<string[]>([]);
const ok = allRequiredAgreed(items, agreed);

<Agreement items={items} value={agreed} onValueChange={setAgreed} invalid={tried && !ok} />
<Button block disabled={…} onClick={signUp}>동의하고 가입하기</Button>`,
            swift: `TAgreement(items: items, value: $agreed, invalid: tried && !ok)
TButton("동의하고 가입하기", block: true) { signUp() }
// ok = TAgreement.allRequiredAgreed(items, agreed)`,
            kotlin: `TAgreement(items = items, value = agreed, onValueChange = { agreed = it }, invalid = tried && !ok)
TButton("동의하고 가입하기", block = true, onClick = ::signUp)
// val ok = allRequiredAgreed(items, agreed)`,
          }}
        >
          <Demo />
        </Example>
        <Example
          title="항목 설명 · 「보기」 숨기기 · 제자리 펼침 (expand=&quot;inline&quot;)"
          description="항목에 description 을 주면 약관 이름 아래에 한 줄 설명이 붙습니다. viewable: false 인 항목은 「보기」가 없습니다. expand=&quot;inline&quot; 이면 detail 을 시트 대신 항목 바로 아래에 펼치고 「보기」가 「접기」로 바뀝니다(Accordion 과 같은 움직임). detail 이 없는 항목의 「보기」는 그대로 onView 로 넘깁니다."
          code={{
            web: `<Agreement
  expand="inline"
  items={[
    { id: 'age', label: '만 14세 이상이에요', required: true, viewable: false },
    { id: 'terms', label: '이용약관', required: true, detail: <TermsText /> },
    { id: 'marketing', label: '이벤트 · 혜택 알림 받기', description: '언제든 설정에서 끌 수 있어요', detail: <MarketingText /> },
  ]}
  value={agreed}
  onValueChange={setAgreed}
/>`,
            swift: `TAgreement(items: items, value: $agreed, expand: .inline)   // 항목 바로 아래에 펼친다`,
            kotlin: `TAgreement(items = items, value = agreed, onValueChange = { agreed = it }, expand = TAgreementExpand.Inline)   // AnimatedVisibility(expandVertically)`,
          }}
        >
          <div className="w-full max-w-sm">
            <Agreement
              expand="inline"
              items={[
                { id: 'age', label: '만 14세 이상이에요', required: true, viewable: false },
                { id: 'terms', label: '이용약관', required: true, detail: <p>Tenseigo 이용약관 본문이 여기에 들어가요.</p> },
                { id: 'marketing', label: '이벤트 · 혜택 알림 받기', description: '언제든 설정에서 끌 수 있어요', detail: <p>새 학기 · 계절 이벤트 소식을 보내 드려요.</p> },
              ]}
            />
          </div>
        </Example>
      </Section>
      <Section title="「보기」를 페이지로">
        <Example
          title="onView — 내용이 없는 항목의 「보기」는 부르는 쪽이 처리"
          code={{
            web: `<Agreement items={[{ id: 'terms', label: '이용약관', required: true }]} onView={(id) => router.push(\`/terms/\${id}\`)} />`,
            swift: `TAgreement(items: items, value: $agreed, onView: { id in openURL(termsURL(id)) })`,
            kotlin: `TAgreement(items = items, value = agreed, onValueChange = { agreed = it }, onView = { id -> openTerms(id) })`,
          }}
        >
          <div className="w-full max-w-sm">
            <Agreement items={[{ id: 'terms', label: '이용약관', required: true }, { id: 'privacy', label: '개인정보 처리방침', required: true }]} onView={(id) => toast(`${id} 페이지로 옮겨요`)} />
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
