import { Button } from '@tenseigo/ui/actions/Button';
import { LevelUp } from '@tenseigo/ui/learning/LevelUp';
import contract from '@tenseigo/ui/learning/LevelUp.contract.json';
import { RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'LevelUp',
  category: 'learning',
  order: 16,
  description: '레벨 업 축하 순간. 하나마루 도장이 찍히고, 숫자 띠가 이전 레벨에서 새 레벨로 굴러 올라가며(RollingNumber), 작은 조각이 한 번 흩날립니다. 축하는 반복하지 않습니다.',
  status: 'beta',
};

function LiveDemo() {
  const [round, setRound] = useState(0);
  const [note, setNote] = useState('');
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4">
      <LevelUp
        className="w-full"
        level={5}
        from={4}
        ja="レベルアップ！"
        subtitle="여름 학기 장면이 열렸어요"
        replay={round}
        action={
          <Button size="lg" block onClick={() => setNote('계속 — 앱에서는 여기서 다음 화면으로 넘어가요')}>
            계속
          </Button>
        }
      />
      <Button
        variant="secondary"
        size="sm"
        leadingIcon={RotateCcw}
        onClick={() => {
          setRound(round + 1);
          setNote('');
        }}
      >
        다시 축하
      </Button>
      <span aria-live="polite" className="min-h-5 text-caption text-text-muted">
        {note}
      </span>
    </div>
  );
}

export default function LevelUpPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { LevelUp } from '@tenseigo/ui/learning/LevelUp';" />

      <Section title="예제">
        <Example
          description="다시 축하를 누르면 처음부터 다시 찍힙니다 (replay). 축하 Dialog 나 레벨 화면 안에 내용으로 넣어 씁니다. 동작 줄이기에서는 조각 없이 다 그려진 모양이 페이드로 나타납니다."
          code={{
            web: `<LevelUp
  level={5} from={4}
  ja="レベルアップ！"
  subtitle="여름 학기 장면이 열렸어요"
  action={<Button size="lg" block>계속</Button>}
/>`,
            swift: `TLevelUp(
  level: 5, from: 4,
  ja: "レベルアップ！",
  subtitle: "여름 학기 장면이 열렸어요",
  action: { TButton("계속", size: .lg, block: true) { } }
)`,
            kotlin: `TLevelUp(
  level = 5, from = 4,
  ja = "レベルアップ！",
  subtitle = "여름 학기 장면이 열렸어요",
  action = { TButton(text = "계속", size = TButtonSize.Lg, block = true, onPress = { }) },
)`,
          }}
        >
          <LiveDemo />
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="조각은 네이티브에서 Canvas 로 같은 각도·거리 값을 그립니다.">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
