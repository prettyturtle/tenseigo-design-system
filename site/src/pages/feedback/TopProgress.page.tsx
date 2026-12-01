import { Button } from '@tenseigo/ui/actions/Button';
import { TopProgress } from '@tenseigo/ui/feedback/TopProgress';
import contract from '@tenseigo/ui/feedback/TopProgress.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'TopProgress',
  category: 'feedback',
  order: 11,
  description: '화면 이동 중 맨 위에 붙는 가는 막대. 조금씩 차오르다 끝나면 끝까지 채우고 사라집니다. 앱 루트에 하나만 두고 라우터의 이동 시작 · 끝에 맞춰 켭니다.',
  status: 'beta',
};

function Demo() {
  const [on, setOn] = useState(false);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      {/* 미리보기용으로 상자 안에 가둔다 — 실제로는 화면 맨 위(fixed)에 붙는다 */}
      <div className="relative h-24 overflow-hidden rounded-md bg-surface shadow-[inset_0_0_0_1px_var(--color-border)]">
        <TopProgress active={on} announceAfter={3000} className="absolute!" />
        <div className="grid h-full place-items-center text-caption text-text-muted">{on ? '다음 화면을 불러오는 중' : '화면'}</div>
      </div>
      <div className="flex justify-center gap-2">
        <Button variant="secondary" disabled={on} onClick={() => setOn(true)}>
          이동 시작
        </Button>
        <Button disabled={!on} onClick={() => setOn(false)}>
          이동 끝
        </Button>
      </div>
    </div>
  );
}

export default function TopProgressPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { TopProgress, topProgress } from '@tenseigo/ui/feedback/TopProgress';" />

      <Section title="예제">
        <Example
          description="이동 시작을 누르면 막대가 조금씩 차오르다 90% 근처에서 기다립니다. 이동 끝을 누르면 끝까지 채우고 사라집니다. 3초가 지나도 끝나지 않으면 「불러오는 중」을 한 번 읽어 줍니다(announceAfter)."
          code={{
            web: `// 앱 루트에 하나
<TopProgress announceAfter={3000} />

// 라우터의 이동 시작 · 끝에서 (예: TanStack Router)
router.subscribe('onBeforeNavigate', () => topProgress.start());
router.subscribe('onResolved', () => topProgress.done());

// 또는 직접 제어
<TopProgress active={isNavigating} />`,
            swift: `// 앱에는 웹 같은 주소 이동이 없어 쓰지 않는다.
// 화면 안에서 기다릴 때는 ProgressView · TSkeleton 을 쓴다
ProgressView()
  .progressViewStyle(.linear)
  .tint(ts.colors.accentStrong)`,
            kotlin: `// 앱에는 웹 같은 주소 이동이 없어 쓰지 않는다.
// 화면 안에서 기다릴 때는 LinearProgressIndicator · TSkeleton 을 쓴다
LinearProgressIndicator(
  color = Tenseigo.colors.accentStrong,
  trackColor = Color.Transparent,
)`,
          }}
        >
          <Demo />
        </Example>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '막대는 장식이라 읽기 프로그램에서 숨깁니다(aria-hidden). 화면 이동은 새 화면의 제목 · 포커스로 알립니다.',
            '오래 걸릴 때만 announceAfter 로 「불러오는 중」을 한 번 읽어 줍니다 (공용 알림 영역 announce).',
            '동작 줄이기에서는 차오르지 않는 꽉 찬 막대가 투명도로만 나타났다 사라집니다.',
            '서버 그림과 첫 그림은 늘 숨은 빈 막대입니다. 켜짐은 화면이 뜬 뒤에 반영하므로 하이드레이션 차이가 없습니다.',
            '겹친 이동은 짝으로 셉니다 — start 를 두 번 부르면 done 도 두 번 불러야 끝납니다.',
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
