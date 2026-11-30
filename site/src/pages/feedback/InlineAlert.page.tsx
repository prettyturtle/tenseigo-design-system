import { Button } from '@tenseigo/ui/actions/Button';
import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';
import contract from '@tenseigo/ui/feedback/InlineAlert.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'InlineAlert',
  category: 'feedback',
  order: 2,
  description: '지역 알림. 카드·시트·폼 안에서 그 자리 내용에 대해 말하고, 스스로 사라지지 않습니다. 화면 전체에 대한 잠깐의 알림은 Toast 를 씁니다.',
  status: 'stable',
};

function DismissDemo() {
  const [open, setOpen] = useState(true);
  return (
    <div className="w-full max-w-[420px] rounded-xl border border-border bg-bg p-4">
      <p className="text-[15px] font-semibold">3화 · 放課後の部活</p>
      <p className="mt-0.5 text-[13px] text-text-muted">대사 12줄 · 듣기 8문항</p>
      <InlineAlert
        open={open}
        tone="warning"
        title="음성이 아직 없어요"
        onDismiss={() => setOpen(false)}
        action={
          <Button size="sm" variant="secondary" onClick={() => toast('음성을 다시 만들어요', { id: 'inline-alert-regen' })}>
            다시 생성
          </Button>
        }
        className="mt-3"
      >
        대사 2줄의 음성이 만들어지지 않았어요. 생성하면 이 카드에 바로 붙습니다.
      </InlineAlert>
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="ghost" disabled={open} onClick={() => setOpen(true)}>
          알림 다시 보기
        </Button>
      </div>
    </div>
  );
}

function CheckDemo() {
  const [result, setResult] = useState<'none' | 'danger' | 'success'>('none');
  const [tries, setTries] = useState(0);
  return (
    <div className="w-full max-w-[420px] rounded-xl border border-border bg-bg p-4">
      <p className="text-[15px] font-semibold">S-0412 · 선배에게 인사하기</p>
      <p className="mt-0.5 text-[13px] text-text-muted">배포 전 검사 — 같은 결과가 다시 나오면 아이콘이 한 번 더 주의를 끕니다</p>
      <InlineAlert open={result === 'danger'} pulseKey={tries} tone="danger" title="배포할 수 없어요" className="mt-3">
        정답 위치가 한쪽에 몰려 있어요 (4문항 중 4개가 1번).
      </InlineAlert>
      <InlineAlert open={result === 'success'} tone="success" title="배포할 수 있어요" className="mt-3">
        검사 12개를 모두 통과했어요.
      </InlineAlert>
      <div className="mt-3 flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => { setResult('danger'); setTries((n) => n + 1); }}>
          검사 (실패)
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setResult('success')}>
          검사 (통과)
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setResult('none')}>
          지우기
        </Button>
      </div>
    </div>
  );
}

export default function InlineAlertPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { InlineAlert } from '@tenseigo/ui/feedback/InlineAlert';" />

      <Section title="예제">
        <Example align="stretch" code={{
            web: `<InlineAlert tone="info" title="오늘은 듣기만">이 장면은 말하기 문제가 없어요.</InlineAlert>
<InlineAlert tone="success" title="저장됨">마지막 저장 3분 전</InlineAlert>
<InlineAlert tone="warning" title="음성이 아직 없어요">대사 2줄의 음성이 만들어지지 않았어요.</InlineAlert>
<InlineAlert tone="danger" title="배포할 수 없어요">정답 위치가 한쪽에 몰려 있어요 (4문항 중 4개가 1번).</InlineAlert>`,
            swift: `TInlineAlert(tone: .info, title: "오늘은 듣기만", body: "이 장면은 말하기 문제가 없어요.")
TInlineAlert(tone: .success, title: "저장됨", body: "마지막 저장 3분 전")
TInlineAlert(tone: .warning, title: "음성이 아직 없어요", body: "대사 2줄의 음성이 만들어지지 않았어요.")
TInlineAlert(tone: .danger, title: "배포할 수 없어요", body: "정답 위치가 한쪽에 몰려 있어요 (4문항 중 4개가 1번).")`,
            kotlin: `TInlineAlert(tone = TInlineAlertTone.Info, title = "오늘은 듣기만", body = "이 장면은 말하기 문제가 없어요.")
TInlineAlert(tone = TInlineAlertTone.Success, title = "저장됨", body = "마지막 저장 3분 전")
TInlineAlert(tone = TInlineAlertTone.Warning, title = "음성이 아직 없어요", body = "대사 2줄의 음성이 만들어지지 않았어요.")
TInlineAlert(tone = TInlineAlertTone.Danger, title = "배포할 수 없어요", body = "정답 위치가 한쪽에 몰려 있어요 (4문항 중 4개가 1번).")`,
          }}>
          <InlineAlert tone="info" title="오늘은 듣기만">
            이 장면은 말하기 문제가 없어요.
          </InlineAlert>
          <InlineAlert tone="success" title="저장됨">
            마지막 저장 3분 전
          </InlineAlert>
          <InlineAlert tone="warning" title="음성이 아직 없어요">
            대사 2줄의 음성이 만들어지지 않았어요.
          </InlineAlert>
          <InlineAlert tone="danger" title="배포할 수 없어요">
            정답 위치가 한쪽에 몰려 있어요 (4문항 중 4개가 1번).
          </InlineAlert>
        </Example>

        <Example
          title="제목 없이 설명만"
          description="제목·행동·닫기 없이 설명 글만 있으면 아이콘이 설명 첫 줄의 가운데에 맞습니다. 여러 줄이어도 첫 줄에 맞춥니다."
          align="stretch"
          code={{
            web: `<InlineAlert tone="info">원래 값을 볼 때마다 누가, 언제, 왜 봤는지 조회 기록이 남아요.</InlineAlert>
<InlineAlert tone="warning">
  대사 2줄의 음성이 아직 없어요. 음성 제작으로 넘기기 전에 만들어 두면 검수자가 소리를 들으며 확인할 수 있어요.
</InlineAlert>`,
            swift: `TInlineAlert(tone: .info, body: "원래 값을 볼 때마다 누가, 언제, 왜 봤는지 조회 기록이 남아요.")
TInlineAlert(tone: .warning, body: "대사 2줄의 음성이 아직 없어요. 음성 제작으로 넘기기 전에 만들어 두면 검수자가 소리를 들으며 확인할 수 있어요.")`,
            kotlin: `TInlineAlert(tone = TInlineAlertTone.Info, body = "원래 값을 볼 때마다 누가, 언제, 왜 봤는지 조회 기록이 남아요.")
TInlineAlert(tone = TInlineAlertTone.Warning, body = "대사 2줄의 음성이 아직 없어요. 음성 제작으로 넘기기 전에 만들어 두면 검수자가 소리를 들으며 확인할 수 있어요.")`,
          }}
        >
          <InlineAlert tone="info">원래 값을 볼 때마다 누가, 언제, 왜 봤는지 조회 기록이 남아요.</InlineAlert>
          <InlineAlert tone="warning" className="max-w-[420px]">
            대사 2줄의 음성이 아직 없어요. 음성 제작으로 넘기기 전에 만들어 두면 검수자가 소리를 들으며 확인할 수 있어요.
          </InlineAlert>
        </Example>

        <Example
          title="나타날 때 — 성격마다 다른 주의"
          description="알림은 스르륵이 아니라 툭 나옵니다: 자리는 빠르게 열리고, 상자는 튕기며 앉고, 아이콘이 성격대로 한 번 주의를 끕니다(위험은 흔들림 + 진동, 경고는 기울임, 성공은 튀어오름). 열린 채로 같은 결과가 또 나오면 pulseKey 로 다시 주의를 줍니다. 페이지를 열 때 이미 있던 알림은 조용합니다."
          code={{
            web: `const [tries, setTries] = useState(0);
<InlineAlert open={failed} pulseKey={tries} tone="danger" title="배포할 수 없어요">
  정답 위치가 한쪽에 몰려 있어요.
</InlineAlert>
<Button onClick={() => { runCheck(); setTries((n) => n + 1); }}>검사</Button>`,
            swift: `@State private var tries = 0

TInlineAlert(open: failed, pulseKey: String(tries), tone: .danger, title: "배포할 수 없어요",
             body: "정답 위치가 한쪽에 몰려 있어요.")
TButton("검사") { runCheck(); tries += 1 }`,
            kotlin: `var tries by remember { mutableStateOf(0) }

TInlineAlert(open = failed, pulseKey = tries.toString(), tone = TInlineAlertTone.Danger, title = "배포할 수 없어요",
  body = "정답 위치가 한쪽에 몰려 있어요.")
TButton(text = "검사", onPress = { runCheck(); tries += 1 })`,
          }}
        >
          <CheckDemo />
        </Example>

        <Example
          title="카드 안에서 — 닫기와 행동"
          description="닫으면 높이째 빠르게 접히고, 다시 열면 툭 나옵니다. 아래 내용은 순간 이동하지 않고 같이 따라 움직입니다. 사라지는 움직임까지 보이려면 조건부 렌더링({open && …}) 대신 open 속성을 쓰세요. 동작 줄이기에서는 투명도만 바뀝니다."
          code={{
            web: `const [open, setOpen] = useState(true);
<InlineAlert open={open} tone="warning" title="음성이 아직 없어요"
  onDismiss={() => setOpen(false)}
  action={<Button size="sm" variant="secondary">다시 생성</Button>}>
  대사 2줄의 음성이 만들어지지 않았어요.
</InlineAlert>`,
            swift: `@State private var open = true

TInlineAlert(open: open, tone: .warning, title: "음성이 아직 없어요",
             body: "대사 2줄의 음성이 만들어지지 않았어요.",
             onDismiss: { open = false },
             action: { TButton("다시 생성", variant: .secondary, size: .sm) { } })`,
            kotlin: `var open by remember { mutableStateOf(true) }

TInlineAlert(open = open, tone = TInlineAlertTone.Warning, title = "음성이 아직 없어요",
  body = "대사 2줄의 음성이 만들어지지 않았어요.",
  onDismiss = { open = false },
  action = { TButton(text = "다시 생성", variant = TButtonVariant.Secondary, size = TButtonSize.Sm, onPress = { }) })`,
          }}
        >
          <DismissDemo />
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
