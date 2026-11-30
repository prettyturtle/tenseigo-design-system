import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { Indicator } from '@tenseigo/ui/feedback/Indicator';
import contract from '@tenseigo/ui/feedback/Indicator.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Bell, Mail } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Indicator',
  category: 'feedback',
  order: 9,
  description: '모서리 배지. 아바타 · 아이콘 버튼의 모서리에 점이나 숫자 배지(Badge)를 얹습니다. 둥근 것은 원 가장자리에, 네모는 모서리에 붙습니다.',
  status: 'beta',
};

function CountDemo() {
  const [n, setN] = useState(3);
  return (
    <div className="flex flex-col items-center gap-4">
      <Indicator label={`읽지 않은 알림 ${n}개`} count={n} tone="danger" shape="square">
        <IconButton label={n ? `알림, 읽지 않음 ${n}개` : '알림'} icon={Bell} variant="outline" size="lg" onClick={() => toast('알림 목록을 열어요', { id: 'bell' })} />
      </Indicator>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" onClick={() => setN(n + 1)}>
          알림 +1
        </Button>
        <Button size="sm" variant="ghost" disabled={n === 0} onClick={() => setN(0)}>
          모두 읽음
        </Button>
      </div>
    </div>
  );
}

export default function IndicatorPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Indicator } from '@tenseigo/ui/feedback/Indicator';" />
      <Section title="예제">
        <Example
          description="수가 0 이 되면 배지가 사라지고, 수가 바뀌면 Badge 처럼 톡 튑니다. 배지는 버튼 밖이라 버튼 이름에도 수를 넣습니다."
          code={{
            web: `<Indicator label={\`읽지 않은 알림 \${n}개\`} count={n} tone="danger" shape="square">
  <IconButton label={\`알림, 읽지 않음 \${n}개\`} icon={Bell} />
</Indicator>`,
            swift: `TIconButton(label: "알림, 읽지 않음 \\(n)개", icon: TIcon.bell) { }
  .tIndicator(count: n, tone: .danger, shape: .square, label: "읽지 않은 알림 \\(n)개")`,
            kotlin: `TIndicator(count = n, tone = TBadgeTone.Danger, shape = TIndicatorShape.Square, label = "읽지 않은 알림 \${n}개") {
  TIconButton(label = "알림, 읽지 않음 \${n}개", icon = TIcons.Bell, onPress = { })
}`,
          }}
        >
          <CountDemo />
        </Example>
      </Section>
      <Section title="자리와 모양" description="둥근 것(아바타)은 원의 45° 가장자리에, 네모(아이콘 버튼)는 모서리에 배지 가운데를 맞춥니다. 배지 둘레의 바탕색 고리가 감싼 것과 떼어 보이게 합니다.">
        <VariantGrid columns={4}>
          <Variant label="round · top-end" note="새 소식 점">
            <Indicator label="새 소식">
              <Avatar name="사쿠라" />
            </Indicator>
          </Variant>
          <Variant label="round · bottom-end" note="접속 상태">
            <Indicator label="접속 중" tone="success" placement="bottom-end">
              <Avatar name="하루토" size="lg" />
            </Indicator>
          </Variant>
          <Variant label="round · count">
            <Indicator label="새 메시지 12개" count={12}>
              <Avatar name="유이" size="lg" />
            </Indicator>
          </Variant>
          <Variant label="square · max" note="99+">
            <Indicator label="읽지 않은 편지 120개" count={120} shape="square">
              <IconButton label="편지함, 읽지 않음 120개" icon={Mail} variant="outline" onClick={() => toast('편지함을 열어요', { id: 'mail' })} />
            </Indicator>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <A11yNotes
          items={[
            'label 은 꼭 줍니다 — 배지가 그 이름으로 읽힙니다. 숫자 배지면 수를 넣어 씁니다(「읽지 않은 알림 3개」).',
            '아이콘 버튼을 감쌀 때 배지는 버튼 밖이라 버튼 이름에 섞이지 않습니다. 버튼 label 에도 수를 넣습니다.',
            '배지는 누름을 받지 않습니다 — 누르면 감싼 것이 눌립니다.',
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
