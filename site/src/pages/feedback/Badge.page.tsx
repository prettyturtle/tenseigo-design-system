import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { Badge } from '@tenseigo/ui/feedback/Badge';
import contract from '@tenseigo/ui/feedback/Badge.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Bell, Flame } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Badge',
  category: 'feedback',
  order: 8,
  description: '작은 상태 꼬리표. 글자 라벨, 숫자, 점 세 모양이고 누를 수 없습니다. 숫자가 바뀌면 톡 튀어 눈에 띕니다.',
  status: 'stable',
};

function CountDemo() {
  const [n, setN] = useState(3);
  return (
    <div className="flex flex-col items-center gap-4">
      <span className="relative inline-flex">
        <IconButton label={n ? `알림, 읽지 않음 ${n}개` : '알림'} icon={Bell} variant="outline" size="lg" onClick={() => toast('알림 목록을 열어요', { id: 'bell' })} />
        {/* 왼쪽 끝을 고정해 숫자가 늘어도 오른쪽으로만 자란다 */}
        {n > 0 && <Badge count={n} tone="danger" className="pointer-events-none absolute top-0 left-1/2 ml-1" />}
      </span>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={n >= 9} onClick={() => setN(n + 1)}>
          알림 +1
        </Button>
        <Button size="sm" variant="ghost" disabled={n === 0} onClick={() => setN(0)}>
          모두 읽음
        </Button>
      </div>
    </div>
  );
}

export default function BadgePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Badge } from '@tenseigo/ui/feedback/Badge';" />

      <Section title="예제">
        <Example
          description="알림 +1 을 누르면 숫자가 bouncy 스프링으로 톡 튑니다. 확대는 레이아웃 밖이라 옆이 움직이지 않습니다. 숫자는 아이콘 버튼의 읽어 주는 이름에도 넣습니다."
          code={{
            web: `<span className="relative">
  <IconButton label={\`알림, 읽지 않음 \${n}개\`} icon={Bell} />
  <Badge count={n} tone="danger" className="absolute top-0 left-1/2 ml-1" />
</span>`,
            swift: `TIconButton(label: "알림, 읽지 않음 \\(n)개", icon: TIcon.bell) { }
  .overlay(alignment: .topTrailing) {
    TBadge(count: n, tone: .danger)
  }`,
            kotlin: `Box {
  TIconButton(label = "알림, 읽지 않음 \${n}개", icon = TIcons.Bell, onPress = { })
  TBadge(count = n, tone = TBadgeTone.Danger, modifier = Modifier.align(Alignment.TopEnd))
}`,
          }}
        >
          <CountDemo />
        </Example>
      </Section>

      <Section title="변형">
        <VariantGrid columns={3}>
          <Variant label="tone" note="accent · soft · neutral">
            <Badge>오늘</Badge>
            <Badge tone="soft">계절 이벤트</Badge>
            <Badge tone="neutral">배구부</Badge>
          </Variant>
          <Variant label="tone" note="success · warning · danger">
            <Badge tone="success">완료</Badge>
            <Badge tone="warning">음성 없음</Badge>
            <Badge tone="danger">새로</Badge>
          </Variant>
          <Variant label="size · icon" note="sm 20 · md 24">
            <Badge tone="soft" icon={Flame}>
              5일
            </Badge>
            <Badge tone="soft" size="md" icon={Flame}>
              5일
            </Badge>
          </Variant>
          <Variant label="count" note="max 를 넘으면 99+">
            <Badge count={3} tone="danger" label="읽지 않음 3개" />
            <Badge count={42} tone="accent" label="42개" />
            <Badge count={120} tone="neutral" label="99개 넘음" />
          </Variant>
          <Variant label="dot" note="새 소식 있음">
            <Badge dot tone="danger" label="새 소식" />
            <Badge dot tone="accent" label="새 소식" />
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
