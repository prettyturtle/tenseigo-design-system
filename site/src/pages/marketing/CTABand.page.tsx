import { Button } from '@tenseigo/ui/actions/Button';
import { TextField } from '@tenseigo/ui/inputs/TextField';
import { CTABand } from '@tenseigo/ui/marketing/CTABand';
import contract from '@tenseigo/ui/marketing/CTABand.contract.json';
import { seasonStamps } from '@tenseigo/ui/stamps/SeasonStamp';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'CTABand',
  category: 'marketing',
  order: 6,
  description: '페이지 끝 행동 띠 — 장식 도장 · 제목 · 설명 · 버튼. 넓으면 한 줄, 좁으면 쌓입니다 (자기 폭 기준).',
  status: 'beta',
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** 뉴스레터 구독 — actions 자리에 이메일 칸 + 구독 버튼 한 줄. 구독하면 칸 자리에 안내 한 줄 */
function NewsletterBand() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState(false);
  const [done, setDone] = useState(false);
  const submit = () => {
    if (!EMAIL.test(email.trim())) return setError(true);
    setDone(true);
  };
  return (
    <CTABand
      tone="surface"
      stamp={null}
      title="새 장면 소식 받기"
      description="한 달에 한 번, 새로 열린 장면과 계절 이벤트를 메일로 보내 드려요."
      actions={
        done ? (
          <p role="status" className="text-body text-text">
            구독했어요. 확인 메일을 보냈어요: {email.trim()}
          </p>
        ) : (
          <form
            noValidate
            className="flex w-full flex-wrap items-start gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <TextField
              label="이메일"
              hideLabel
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="이메일 주소"
              value={email}
              onValueChange={(v) => {
                setEmail(v);
                setError(false);
              }}
              status={error ? 'error' : undefined}
              help={error ? '이메일 주소를 확인해 주세요. 예: name@example.com' : undefined}
              reserveHelp={false}
              className="min-w-0 flex-1 basis-60"
            />
            <Button type="submit">구독</Button>
          </form>
        )
      }
    />
  );
}

export default function CTABandPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { CTABand } from '@tenseigo/ui/marketing/CTABand';" />

      <Section title="예제">
        <Example
          align="stretch"
          code={{
            web: `<CTABand
  title="오늘, 일본에서 다시 태어나 볼까요?"
  description="카드 등록 없이 첫 장면부터 바로 시작해요."
  actions={<Button size="lg">무료로 시작</Button>}
/>`,
            swift: `TCTABand(
  title: "오늘, 일본에서 다시 태어나 볼까요?",
  description: "카드 등록 없이 첫 장면부터 바로 시작해요.",
  actions: { TButton("무료로 시작", size: .lg) { start() } }
)`,
            kotlin: `TCTABand(
  title = "오늘, 일본에서 다시 태어나 볼까요?",
  description = "카드 등록 없이 첫 장면부터 바로 시작해요.",
  actions = { TButton(text = "무료로 시작", size = TButtonSize.Lg, onPress = { start() }) },
)`,
          }}
        >
          <CTABand
            title="오늘, 일본에서 다시 태어나 볼까요?"
            description="카드 등록 없이 첫 장면부터 바로 시작해요."
            actions={
              <>
                <Button size="lg">무료로 시작</Button>
                <Button size="lg" variant="ghost">
                  요금제 보기
                </Button>
              </>
            }
          />
        </Example>
      </Section>

      <Section title="만들어 쓰는 예">
        <Example
          title="뉴스레터 구독"
          align="stretch"
          description="actions 자리에 이메일 칸(TextField type=&quot;email&quot;)과 「구독」 버튼을 한 줄로 넣습니다. 칸은 이름을 숨겨도 화면 읽기가 「이메일」로 읽습니다. 형식이 틀리면 칸 아래에 고칠 방법을, 구독하면 칸 자리에 결과 한 줄을 보여 줍니다."
          code={{
            web: `<CTABand
  tone="surface"
  stamp={null}
  title="새 장면 소식 받기"
  description="한 달에 한 번, 새로 열린 장면과 계절 이벤트를 메일로 보내 드려요."
  actions={
    <form onSubmit={subscribe} noValidate className="flex w-full flex-wrap items-start gap-3">
      <TextField label="이메일" hideLabel type="email" inputMode="email" autoComplete="email" placeholder="이메일 주소"
        value={email} onValueChange={setEmail} status={error ? 'error' : undefined}
        help={error ? '이메일 주소를 확인해 주세요. 예: name@example.com' : undefined} reserveHelp={false} className="flex-1 basis-60" />
      <Button type="submit">구독</Button>
    </form>
  }
/>`,
            swift: `TCTABand(title: "새 장면 소식 받기", description: "한 달에 한 번, 새로 열린 장면과 계절 이벤트를 메일로 보내 드려요.", tone: .surface, stamp: nil) {
  TTextField("이메일", value: $email, placeholder: "이메일 주소", status: error ? .error : .default, hideLabel: true)
    .keyboardType(.emailAddress).textContentType(.emailAddress)
  TButton("구독") { subscribe() }
}`,
            kotlin: `TCTABand(title = "새 장면 소식 받기", description = "한 달에 한 번, 새로 열린 장면과 계절 이벤트를 메일로 보내 드려요.", tone = TCTABandTone.Surface, stamp = null) {
  TTextField(label = "이메일", value = email, onValueChange = { email = it }, hideLabel = true, placeholder = "이메일 주소",
    keyboardType = KeyboardType.Email, status = if (error) TFieldStatus.Error else null)
  TButton(text = "구독", onPress = ::subscribe)
}`,
          }}
        >
          <NewsletterBand />
        </Example>
      </Section>

      <Section title="변형">
        <VariantGrid columns={2}>
          <Variant label="tone surface · 계절 도장" note="흰 바탕, stamp={seasonStamps.sakura}">
            <CTABand className="w-full" tone="surface" stamp={seasonStamps.sakura} title="이번 달 계절 이벤트" description="お花見 장면이 열렸어요." actions={<Button>보러 가기</Button>} />
          </Variant>
          <Variant label="stamp null" note="도장 없이">
            <CTABand className="w-full" stamp={null} title="학교·기관이신가요?" actions={<Button variant="secondary">단체 문의</Button>} />
          </Variant>
        </VariantGrid>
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
