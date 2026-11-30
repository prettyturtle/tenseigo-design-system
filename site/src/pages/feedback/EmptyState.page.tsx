import { Button } from '@tenseigo/ui/actions/Button';
import { EmptyState } from '@tenseigo/ui/feedback/EmptyState';
import contract from '@tenseigo/ui/feedback/EmptyState.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { BookOpen, CircleAlert, CircleCheck, Lock, NotebookPen, SearchX } from 'lucide-react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'EmptyState',
  category: 'feedback',
  order: 7,
  description: '비어 있을 때 무엇이 비었는지, 왜인지, 다음에 무엇을 하면 되는지를 한자리에서 말합니다. 버튼으로 다음 행동을 바로 잇습니다.',
  status: 'stable',
};

export default function EmptyStatePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { EmptyState } from '@tenseigo/ui/feedback/EmptyState';" />

      <Section title="예제">
        <Example
          description="'데이터 없음' 대신 사람 말로, 그리고 다음 할 일을 버튼 하나로."
          code={{
            web: `<EmptyState
  icon={BookOpen}
  title="아직 모은 단어가 없어요"
  description="대사에서 모르는 단어를 누르면 여기에 모여요."
  action={<Button>오늘 장면 보러 가기</Button>}
/>`,
            swift: `TEmptyState(
  icon: TIcon.bookOpen,
  title: "아직 모은 단어가 없어요",
  description: "대사에서 모르는 단어를 누르면 여기에 모여요.",
  action: { TButton("오늘 장면 보러 가기") { } }
)`,
            kotlin: `TEmptyState(
  icon = TIcons.BookOpen,
  title = "아직 모은 단어가 없어요",
  description = "대사에서 모르는 단어를 누르면 여기에 모여요.",
  action = { TButton(text = "오늘 장면 보러 가기", onPress = { }) },
)`,
          }}
        >
          <EmptyState
            icon={BookOpen}
            title="아직 모은 단어가 없어요"
            description="대사에서 모르는 단어를 누르면 여기에 모여요."
            action={<Button onClick={() => toast('오늘 장면으로 가요')}>오늘 장면 보러 가기</Button>}
          />
        </Example>
      </Section>

      <Section title="크기">
        <VariantGrid columns={2}>
          <Variant label="md" note="화면 한가운데">
            <EmptyState icon={NotebookPen} title="첫 일기를 써 볼까요?" description="오늘 배운 표현 하나로 충분해요." />
          </Variant>
          <Variant label="sm" note="카드·목록 안">
            <EmptyState size="sm" icon={SearchX} title="「せんぱ」와 맞는 단어가 없어요" description="히라가나로 끝까지 써 보세요." />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="동그라미 색 (tone)" description="기본은 계절색입니다. 끝냈다 · 실패 · 볼 수 없음처럼 결과를 말할 때만 색을 바꿉니다 — 결과 화면은 Result 가 종류에 맞게 골라 줍니다.">
        <Example
          description="headingLevel 을 주면 제목이 그 단계의 제목으로 읽힙니다(모양은 그대로). 화면 한가운데 하나뿐이면 2, 카드 안이면 3처럼 화면 구조에 맞춥니다."
          code={{
            web: `<EmptyState tone="success" icon={CircleCheck} title="오늘 복습을 모두 끝냈어요" headingLevel={2} />
<EmptyState tone="neutral" icon={Lock} title="이 노트는 볼 수 없어요" size="sm" />`,
            swift: `TEmptyState(icon: TIcon.circleCheck, title: "오늘 복습을 모두 끝냈어요", tone: .success, headingLevel: 2)
TEmptyState(icon: TIcon.lock, title: "이 노트는 볼 수 없어요", size: .sm, tone: .neutral)`,
            kotlin: `TEmptyState(icon = TIcons.CircleCheck, title = "오늘 복습을 모두 끝냈어요", tone = TEmptyStateTone.Success, headingLevel = 2)
TEmptyState(icon = TIcons.Lock, title = "이 노트는 볼 수 없어요", size = TEmptyStateSize.Sm, tone = TEmptyStateTone.Neutral)`,
          }}
        >
          <VariantGrid columns={2}>
            {(
              [
                ['accent', BookOpen, '아직 모은 단어가 없어요'],
                ['success', CircleCheck, '오늘 복습을 모두 끝냈어요'],
                ['danger', CircleAlert, '단어장을 불러오지 못했어요'],
                ['neutral', Lock, '이 노트는 볼 수 없어요'],
              ] as const
            ).map(([tone, icon, title]) => (
              <Variant key={tone} label={tone}>
                <EmptyState size="sm" tone={tone} icon={icon} title={title} />
              </Variant>
            ))}
          </VariantGrid>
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
