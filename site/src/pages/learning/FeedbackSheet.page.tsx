import { Button } from '@tenseigo/ui/actions/Button';
import { FeedbackSheet, type FeedbackResult } from '@tenseigo/ui/learning/FeedbackSheet';
import contract from '@tenseigo/ui/learning/FeedbackSheet.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { useSpeech } from './speech.ts';

export const meta: PageMeta = {
  title: 'FeedbackSheet',
  category: 'learning',
  order: 8,
  description: '채점 결과 시트 (overlays/Sheet 위). 정답은 ○ 도장 + 대사 다시 듣기, 부분 정답은 △ + 바른 답, 오답은 ✓ + 바른 답 + 이유 설명. 열리면 주요 버튼에 포커스가 갑니다.',
  status: 'stable',
};

function FramedDemo() {
  const [open, setOpen] = useState<FeedbackResult | null>(null);
  const [kind, setKind] = useState<FeedbackResult>('correct');
  const [, say] = useSpeech('お{疲|つか}れ{様|さま}です！');
  const show = (r: FeedbackResult) => {
    setKind(r);
    setOpen(r);
  };
  const close = () => setOpen(null);
  return (
    <div className="w-full max-w-sm">
      {/* 휴대폰 화면처럼 이 틀 안에서만 시트가 올라온다 (contained). 열리면 아래 버튼은 어두운 바깥에 덮인다 */}
      <div className="relative flex h-96 flex-col overflow-hidden rounded-xl bg-bg p-5 shadow-[inset_0_0_0_1px_var(--color-border)]">
        <p className="text-caption font-semibold text-text-subtle">문제 3 / 8</p>
        <p className="mt-1 text-headline">선배에게 알맞은 대답은?</p>
        <p className="mt-1 text-caption text-text-muted">시트는 gentle 스프링으로 올라오고, 이 틀 안에서만 바깥이 어두워집니다.</p>
        <div className="mt-auto grid grid-cols-3 gap-2">
          <Button variant="secondary" onClick={() => show('correct')}>
            정답 시트
          </Button>
          <Button variant="secondary" onClick={() => show('partial')}>
            △ 시트
          </Button>
          <Button variant="secondary" onClick={() => show('wrong')}>
            오답 시트
          </Button>
        </div>
        <FeedbackSheet
          contained
          open={open !== null}
          result={kind}
          onRequestClose={close}
          onContinue={close}
          onReplay={() => say('normal')}
          subtitle="선배에게 딱 맞는 인사"
          answer="お{疲|つか}れ{様|さま}です！"
          explanation={
            kind === 'correct'
              ? '선배에게는 です 까지 붙여 정중하게. 부활동이 끝나면 「お疲れ様です」가 기본 인사예요.'
              : kind === 'partial'
                ? '가나 한 글자만 달라요. 「つかれ」의 つ 를 확인해 보세요.'
                : '「ご苦労様です」는 윗사람이 아랫사람을 격려할 때 쓰는 말이라, 선배에게 쓰면 실례가 될 수 있어요.'
          }
        />
      </div>
    </div>
  );
}

function CompareDemo() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className="w-full max-w-sm">
      <div className="relative flex h-80 flex-col overflow-hidden rounded-xl bg-bg p-5 shadow-[inset_0_0_0_1px_var(--color-border)]">
        <p className="text-caption font-semibold text-text-subtle">직접 쓰기</p>
        <p className="mt-1 text-headline">「수고하셨습니다」를 일본어로</p>
        <div className="mt-auto">
          <Button variant="secondary" block onClick={() => setOpen(true)}>
            채점하기
          </Button>
        </div>
        <FeedbackSheet contained open={open} result="wrong" answer="お{疲|つか}れ{様|さま}です！" myAnswer="おつかれさまでした！" onRequestClose={close} onContinue={close} />
      </div>
    </div>
  );
}

export default function FeedbackSheetPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FeedbackSheet } from '@tenseigo/ui/learning/FeedbackSheet';" />

      <Section title="예제">
        <Example
          description="정답 · △ · 오답 시트를 눌러 보세요. △(부분 정답)는 정답과 같은 朱色 △ 도장에 바른 답을 함께 보여 줍니다. 도장은 시트가 자리 잡을 즈음 찍히고, 계속(또는 다시 풀기)에 포커스가 갑니다. Esc · 바깥 누름 · 손잡이로도 닫힙니다. 채점 뒤 버튼으로만 넘어가게 하려면 dismissible={false} — 손잡이가 없어지고 끌리지 않습니다."
          code={{
            web: `<FeedbackSheet
  open={open}
  result="wrong"
  answer="お{疲|つか}れ{様|さま}です！"
  explanation="「ご苦労様です」는 윗사람이 아랫사람을 격려할 때 쓰는 말이라…"
  onReplay={replayLine}
  onContinue={retry}
  onRequestClose={retry}
/>`,
            swift: `.tFeedbackSheet(
  isPresented: $open,
  result: .wrong,
  answer: "お{疲|つか}れ{様|さま}です！",
  explanation: "「ご苦労様です」는 윗사람이 아랫사람을 격려할 때 쓰는 말이라…",
  onRequestClose: { _ in retry() },
  onContinue: { retry() },
  onReplay: { replayLine() }
)`,
            kotlin: `TFeedbackSheet(
  open = open,
  onRequestClose = { retry() },
  result = TFeedbackSheetResult.Wrong,
  answer = "お{疲|つか}れ{様|さま}です！",
  explanation = "「ご苦労様です」는 윗사람이 아랫사람을 격려할 때 쓰는 말이라…",
  onContinue = { retry() },
  onReplay = { replayLine() },
)`,
          }}
        >
          <FramedDemo />
        </Example>
      </Section>

      <Section title="내 답 견주기">
        <Example
          description="myAnswer 에 학습자가 낸 답을 넘기면 「내 답」 · 「정답」 두 줄이 되고, 서로 다른 글자만 칠합니다 — 내 답은 틀리거나 남는 글자, 정답은 고칠 글자. 바탕색만 칠하므로 글자 대비는 그대로입니다. 안 넘기면 지금과 같은 한 줄입니다."
          code={{
            web: `<FeedbackSheet
  open={open}
  result="partial"
  answer="お{疲|つか}れ{様|さま}です！"
  myAnswer="おつかれさまです！"
  onContinue={next}
  onRequestClose={next}
/>`,
            swift: `.tFeedbackSheet(
  isPresented: $open,
  result: .partial,
  answer: "お{疲|つか}れ{様|さま}です！",
  myAnswer: "おつかれさまです！",
  onRequestClose: { _ in next() },
  onContinue: { next() }
)`,
            kotlin: `TFeedbackSheet(
  open = open,
  onRequestClose = { next() },
  result = TFeedbackSheetResult.Partial,
  answer = "お{疲|つか}れ{様|さま}です！",
  myAnswer = "おつかれさまです！",
  onContinue = { next() },
)`,
          }}
        >
          <CompareDemo />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="시트 자체(손잡이 · 끌어내리기 · 포커스 가둠)는 overlays/Sheet 의 계약을 따릅니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
