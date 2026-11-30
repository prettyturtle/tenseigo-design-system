import { Button } from '@tenseigo/ui/actions/Button';
import { ProgressDots, type DotResult } from '@tenseigo/ui/learning/ProgressDots';
import contract from '@tenseigo/ui/learning/ProgressDots.contract.json';
import { Check, ChevronLeft, Circle, CircleDashed, Triangle } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'ProgressDots',
  category: 'learning',
  order: 9,
  description: '장면 안의 문제 진행. 첫 시도 정답은 채운 점, 오답은 ✓ 점, 부분 정답은 정답 색 △ 점, 채점하지 않은 문제(건너뜀·분기)는 속이 빈 점, 지금 문제는 알약 모양으로 늘어나 차오릅니다. 전체 폭이 늘 같아 옆 요소가 밀리지 않습니다.',
  status: 'stable',
};

const TOTAL = 6;

function Stepper() {
  const [results, setResults] = useState<DotResult[]>(['correct', 'wrong']);
  const current = results.length;
  const answer = (r: DotResult) => setResults(current >= TOTAL ? [] : [...results, r]);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-center gap-3">
        <ProgressDots total={TOTAL} current={current} results={results} />
        <span className="text-caption text-text-muted tabular-nums">
          {Math.min(current + 1, TOTAL)} / {TOTAL}
        </span>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="secondary" size="sm" leadingIcon={ChevronLeft} disabled={current === 0} onClick={() => setResults(results.slice(0, -1))}>
          이전
        </Button>
        <Button variant="secondary" size="sm" leadingIcon={Circle} onClick={() => answer('correct')}>
          맞힘
        </Button>
        <Button variant="secondary" size="sm" leadingIcon={Triangle} onClick={() => answer('partial')}>
          부분 정답
        </Button>
        <Button variant="secondary" size="sm" leadingIcon={CircleDashed} onClick={() => answer('neutral')}>
          채점 안 함
        </Button>
        <Button variant="secondary" size="sm" leadingIcon={Check} onClick={() => answer('wrong')}>
          틀림
        </Button>
      </div>
    </div>
  );
}

export default function ProgressDotsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { ProgressDots } from '@tenseigo/ui/learning/ProgressDots';" />

      <Section title="예제">
        <Example
          description="맞힘 · 부분 정답 · 채점 안 함 · 틀림을 눌러 보세요. 알약이 다음 자리로 미끄러지고 뒤 점들이 비켜납니다. 오른쪽 '3 / 6' 글자는 움직이지 않습니다. 마지막 문제 뒤에 한 번 더 누르면 처음부터."
          code={{
            web: `<ProgressDots total={6} current={results.length} results={results} />`,
            swift: `TProgressDots(total: 6, current: results.count, results: results)`,
            kotlin: `TProgressDots(total = 6, current = results.size, results = results)`,
          }}
        >
          <Stepper />
        </Example>
      </Section>

      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="시작" note="current=0">
            <ProgressDots total={8} current={0} />
          </Variant>
          <Variant label="진행 중" note="맞힘 · 틀림 · 부분 정답 · 채점 안 함">
            <ProgressDots total={8} current={4} results={['correct', 'wrong', 'partial', 'neutral']} />
          </Variant>
          <Variant label="다 끝남" note="current=total">
            <ProgressDots total={8} current={8} results={['correct', 'correct', 'wrong', 'correct', 'correct', 'correct', 'wrong', 'correct']} />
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
