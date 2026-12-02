import { Button } from '@tenseigo/ui/actions/Button';
import { Link } from '@tenseigo/ui/actions/Link';
import { Avatar } from '@tenseigo/ui/data-display/Avatar';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { HoverCard } from '@tenseigo/ui/overlays/HoverCard';
import contract from '@tenseigo/ui/overlays/HoverCard.contract.json';
import type { MouseEvent } from 'react';
import { asset, ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'HoverCard',
  category: 'overlays',
  order: 5.5,
  description: '링크·이름에 마우스를 올리거나 키보드로 포커스하면 뜨는 미리보기 카드입니다. 터치에서는 누르면 열립니다. Tooltip 과 달리 안에 링크·버튼을 둘 수 있습니다.',
  status: 'beta',
};

// 문서 안이라 인물 화면으로 가는 대신 알림으로 보여 준다
const goProfile = (e: MouseEvent) => {
  e.preventDefault();
  toast('다이치 선배 인물 화면으로 가요', { id: 'hovercard-go' });
};

function ProfileDemo() {
  return (
    <p className="text-body">
      오늘의 대사는{' '}
      <HoverCard
        label="다이치 선배 미리보기"
        trigger={(p) => (
          <Link
            {...p}
            href="#daichi"
            onClick={(e) => {
              p.onClick(e);
              if (!e.defaultPrevented) goProfile(e);
            }}
          >
            다이치 선배
          </Link>
        )}
      >
        <div className="flex items-center gap-3">
          <Avatar name="다이치" src={asset('/characters/daichi.png')} size="md" decorative />
          <div className="min-w-0">
            <p className="text-label text-text">다이치 선배</p>
            <p className="text-caption text-text-muted">야구부 · 중학교 2학년</p>
          </div>
        </div>
        <p className="mt-3 text-caption text-text-muted">인연 2단계 — 반말로 바뀌기까지 대화 4번</p>
        <Button className="mt-3" size="sm" variant="secondary" href="#daichi" onClick={goProfile}>
          인물 보기
        </Button>
      </HoverCard>
      의 인사예요.
    </p>
  );
}

export default function HoverCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { HoverCard } from '@tenseigo/ui/overlays/HoverCard';" />

      <Section title="예제">
        <Example
          description="마우스를 올리고 0.5초(tooltip.delay) 뒤에 열립니다. 트리거에서 카드로 마우스를 옮겨도 닫히지 않아 안의 버튼을 누를 수 있습니다. 키보드로 포커스해도 열리고 Tab 으로 카드 안으로 들어갑니다. 터치에서는 처음 누르면 링크로 가지 않고 카드를 엽니다 — 카드 안 「인물 보기」로 갑니다."
          code={{
            web: `<HoverCard label="다이치 선배 미리보기"
  trigger={(p) => <Link {...p} href="/characters/daichi">다이치 선배</Link>}>
  <Avatar name="다이치" src={face} size="md" decorative />
  …
  <Button size="sm" variant="secondary" href="/characters/daichi">인물 보기</Button>
</HoverCard>`,
            swift: `// iOS 는 마우스 올림이 없다 — 누르면 같은 카드를 popover 로 (iPad 포인터는 .onHover)
TButton("다이치 선배", variant: .ghost, size: .sm) { showCard = true }
  .popover(isPresented: $showCard) {
    TCharacterPreview(character: daichi)
    TButton("인물 보기", variant: .secondary, size: .sm) { open(daichi) }
  }`,
            kotlin: `// Android 는 누르면 같은 카드를 띄운다 (마우스는 Modifier.hoverable + 지연)
THoverCard(label = "다이치 선배 미리보기",
  trigger = { TLink(text = "다이치 선배", onPress = it) }) {
  TCharacterPreview(character = daichi)
  TButton(text = "인물 보기", size = TButtonSize.Sm, variant = TButtonVariant.Secondary, onPress = { open(daichi) })
}`,
          }}
        >
          <ProfileDemo />
        </Example>
      </Section>

      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>트리거에는 aria-expanded 가 붙고, 카드는 이름(label)이 있는 group 입니다. 카드는 포커스를 빼앗지 않아 읽기 프로그램은 트리거 다음에 카드를 읽습니다.</li>
          <li>Esc 로 닫히고, 카드 안에 있었으면 트리거로 포커스가 돌아갑니다. 포커스가 트리거·카드 밖으로 나가면 닫힙니다.</li>
          <li>미리보기일 뿐입니다 — 같은 정보는 트리거가 가는 화면에도 있어야 합니다(터치에는 마우스 올림이 없습니다).</li>
        </ul>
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
