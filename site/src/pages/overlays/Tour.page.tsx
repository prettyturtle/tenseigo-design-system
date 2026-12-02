import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Tour, type TourCloseReason, type TourStep } from '@tenseigo/ui/overlays/Tour';
import contract from '@tenseigo/ui/overlays/Tour.contract.json';
import { BookOpen, Settings, Volume2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Tour',
  category: 'overlays',
  order: 20,
  description: '처음 쓰는 사람에게 화면의 요소를 하나씩 비춰 주는 안내(코치마크). 대상만 뚫린 막 위에 카드가 붙고, 이전 · 다음 · 건너뛰기로 단계를 옮깁니다. 열림과 단계는 부모가 정합니다.',
  status: 'beta',
};

const HOW: Record<TourCloseReason, string> = { done: '끝까지 봄', skip: '건너뜀', escape: 'Esc로 닫음' };

function TourDemo() {
  const listen = useRef<HTMLButtonElement>(null);
  const words = useRef<HTMLButtonElement>(null);
  const settings = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState('—');
  const steps: TourStep[] = [
    { target: listen, title: '대사 듣기', body: '누르면 지금 대사를 다시 들려줘요. 길게 누르면 천천히 들려줘요.' },
    { target: words, title: '단어장', body: '모르는 말을 모아 두는 곳이에요.' },
    { target: settings, title: '설정', body: '듣기 빠르기와 글자 크기를 바꿀 수 있어요.', placement: 'top' },
    { title: '준비 끝', body: '이제 첫 장면을 시작해 볼까요?' },
  ];
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex items-center gap-3 rounded-lg bg-surface p-3 shadow-[inset_0_0_0_1px_var(--color-border)]">
        <IconButton ref={listen} label="대사 듣기" icon={Volume2} variant="tonal" onClick={() => toast('대사를 다시 들려줘요', { id: 'tour-target' })} />
        <IconButton ref={words} label="단어장" icon={BookOpen} variant="outline" onClick={() => toast('단어장을 열어요', { id: 'tour-target' })} />
        <IconButton ref={settings} label="설정" icon={Settings} variant="outline" onClick={() => toast('설정을 열어요', { id: 'tour-target' })} />
      </div>
      <Button
        onClick={() => {
          setStep(0);
          setOpen(true);
        }}
      >
        안내 시작
      </Button>
      <p aria-live="polite" className="text-caption text-text-muted">
        결과: {result}
      </p>
      <Tour
        open={open}
        step={step}
        steps={steps}
        onStepChange={setStep}
        onClose={(r) => {
          setResult(HOW[r]);
          setOpen(false);
        }}
      />
    </div>
  );
}

export default function TourPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Tour } from '@tenseigo/ui/overlays/Tour';" />

      <Section title="예제">
        <Example
          description="대상은 ref 나 CSS 선택자로 줍니다. 대상이 없는 단계는 카드만 화면 가운데에 뜹니다. 대상이 화면 밖이면 가운데로 굴려 오고, 굴리거나 창 크기가 바뀌면 따라 움직입니다."
          code={{
            web: `<Tour
  open={open}
  step={step}
  onStepChange={setStep}
  onClose={() => setOpen(false)}
  steps={[
    { target: listenRef, title: '대사 듣기', body: '누르면 지금 대사를 다시 들려줘요.' },
    { target: '#words', title: '단어장', body: '모르는 말을 모아 두는 곳이에요.' },
    { title: '준비 끝', body: '이제 첫 장면을 시작해 볼까요?' },
  ]}
/>`,
            swift: `extension TTourTarget { static let listen = TTourTarget("listen"); static let words = TTourTarget("words") }

SceneScreen()   // 대상: TIconButton(…).tourAnchor(.listen)
  .tTour(isPresented: $open, step: $step, steps: [
    .init(target: .listen, title: "대사 듣기", body: "누르면 지금 대사를 다시 들려줘요."),
    .init(target: .words, title: "단어장", body: "모르는 말을 모아 두는 곳이에요."),
    .init(title: "준비 끝", body: "이제 첫 장면을 시작해 볼까요?"),
  ]) { reason in open = false }`,
            kotlin: `TTour(
  open = open,
  step = step,
  onStepChange = { step = it },
  onClose = { open = false },
  steps = listOf(
    TTourStep(target = listenAnchor, title = "대사 듣기", body = "누르면 지금 대사를 다시 들려줘요."),
    TTourStep(target = wordsAnchor, title = "단어장", body = "모르는 말을 모아 두는 곳이에요."),
    TTourStep(title = "준비 끝", body = "이제 첫 장면을 시작해 볼까요?"),
  ),
)
// 대상: Modifier.tourAnchor(listenAnchor)`,
          }}
        >
          <TourDemo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '카드는 role="dialog" 이고 이름은 제목 + 「4단계 중 1단계」, 설명은 aria-describedby 입니다. 단계마다 카드를 새로 그려 새 제목부터 읽어 줍니다.',
            '열리거나 단계가 바뀌면 「다음」(마지막은 「확인」) 버튼으로 포커스가 옮겨 갑니다. Tab 은 카드 안을 돌고, Esc 는 건너뛰기입니다. 닫히면 연 버튼으로 포커스가 돌아갑니다.',
            '막은 뒤 화면 누름을 막습니다. 비춘 대상도 누를 수 없고 보여 주기만 합니다. 굴림은 막지 않습니다.',
            '동작 줄이기에서는 비춘 자리가 미끄러지지 않고 바로 옮겨 가며, 카드는 투명도로만 나타납니다.',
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
