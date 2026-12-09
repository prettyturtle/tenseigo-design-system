import { hanamaru, Stamp } from '@tenseigo/ui/learning/Stamp';
import { Result } from '@tenseigo/ui/feedback/Result';
import contract from '@tenseigo/ui/feedback/Result.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'Result',
  category: 'feedback',
  order: 10,
  description: '결과 화면 · 구역. 끝냈다 · 불러오지 못했다 · 없는 페이지 · 볼 수 없다 · 모두 끝냈다를 그림 · 제목 · 설명 · 다음 할 일 버튼으로 말합니다. 모양은 EmptyState 와 같습니다.',
  status: 'beta',
};

const go = (m: string) => () => toast(m, { id: 'result-action' });

export default function ResultPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Result } from '@tenseigo/ui/feedback/Result';" />

      <Section title="예제">
        <Example
          description="그림 자리에 도장을 넣은 학습 끝 화면. 주요 버튼이 위, 보조 버튼이 아래입니다."
          code={{
            web: `<Result
  variant="success"
  art={<Stamp stamp={hanamaru} size={96} decorative />}
  title="오늘 장면을 모두 풀었어요"
  description="내일 아침 조회에서 오늘 배운 말을 다시 만나요."
  headingLevel={1}
  primaryAction={{ label: '통지표 보기', onClick: openReport }}
  secondaryAction={{ label: '시간표로 돌아가기', href: '/timeline' }}
/>`,
            swift: `TResult(
  variant: .success,
  art: { TStamp(stamp: .hanamaru, size: 96) },
  title: "오늘 장면을 모두 풀었어요",
  description: "내일 아침 조회에서 오늘 배운 말을 다시 만나요.",
  primary: .init("통지표 보기") { openReport() },
  secondary: .init("시간표로 돌아가기") { goTimeline() }
)`,
            kotlin: `TResult(
  variant = ResultVariant.Success,
  art = { TStamp(Stamps.Hanamaru, size = 96.dp) },
  title = "오늘 장면을 모두 풀었어요",
  description = "내일 아침 조회에서 오늘 배운 말을 다시 만나요.",
  primary = ResultAction("통지표 보기", ::openReport),
  secondary = ResultAction("시간표로 돌아가기", ::goTimeline),
)`,
          }}
        >
          <Result
            variant="success"
            art={<Stamp stamp={hanamaru} size={96} decorative />}
            title="오늘 장면을 모두 풀었어요"
            description="내일 아침 조회에서 오늘 배운 말을 다시 만나요."
            primaryAction={{ label: '통지표 보기', onClick: go('통지표로 가요') }}
            secondaryAction={{ label: '시간표로 돌아가기', onClick: go('시간표로 가요') }}
          />
        </Example>
      </Section>

      <Section title="종류" description="제목을 주지 않으면 종류별 기본 제목과 설명이 나옵니다. 제목을 직접 주면 기본 설명은 붙지 않으니 설명도 함께 줍니다.">
        <VariantGrid columns={2}>
          <Variant label="success" note="끝냄">
            <Result variant="success" title="결제했어요" description="영수증은 메일로 보냈어요." primaryAction={{ label: '확인', onClick: go('확인') }} />
          </Variant>
          <Variant label="error" note="불러오지 못함">
            <Result variant="error" primaryAction={{ label: '새로고침', onClick: go('다시 불러와요') }} />
          </Variant>
          <Variant label="not-found" note="404">
            <Result variant="not-found" primaryAction={{ label: '홈으로', onClick: go('홈으로 가요') }} />
          </Variant>
          <Variant label="forbidden" note="403">
            <Result variant="forbidden" primaryAction={{ label: '로그인', onClick: go('로그인 화면으로 가요') }} secondaryAction={{ label: '돌아가기', onClick: go('돌아가요') }} />
          </Variant>
          <Variant label="empty-done" note="할 일을 모두 끝냄">
            <Result variant="empty-done" description="새 의견이 오면 여기에 보여요." />
          </Variant>
          <Variant label="size sm" note="카드 · 구역 안">
            <Result size="sm" variant="not-found" title="장면을 찾을 수 없어요" description="삭제됐거나 아직 공개 전이에요." />
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="접근성">
        <A11yNotes
          items={[
            '제목은 headingLevel 단계의 제목으로 읽힙니다 — 화면 전체 결과면 1, 화면 안 한 구역이면 2(기본)나 3.',
            '그림은 장식입니다. 같은 뜻을 제목이 말하고, 색만으로 결과를 알리지 않습니다.',
            '화면이 결과로 바뀌면 부르는 쪽이 초점을 제목이나 주요 버튼으로 옮깁니다.',
            '아직 아무것도 없는 빈 목록은 EmptyState, 일을 끝낸 뒤의 결과는 Result 를 씁니다.',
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
