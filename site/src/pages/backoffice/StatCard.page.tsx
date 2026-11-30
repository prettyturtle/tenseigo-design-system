import { Button } from '@tenseigo/ui/actions/Button';
import { StatCard } from '@tenseigo/ui/backoffice/StatCard';
import { formatNumber } from '@tenseigo/ui/lib/format';
import { useState } from 'react';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'StatCard',
  category: 'backoffice',
  order: 4,
  description: '숫자 카드 — 이름, 큰 값, 지난 기간 대비 변화, 작은 추세선. 값을 불러오는 동안에도 카드 크기가 같습니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '지표 이름' },
  { name: 'value', type: 'number | string', required: true, description: '값. 숫자면 천 단위 쉼표' },
  { name: 'delta', type: 'number', description: '변화량 (4.2 → +4.2%). 0 이면 ±0' },
  { name: 'deltaUnit', type: "'%' | '%p' | ''", default: "'%'", description: '비율끼리의 차이는 %p' },
  { name: 'deltaLabel', type: 'string', description: '변화량 뒤 설명 (지난주 대비)' },
  { name: 'invert', type: 'boolean', default: 'false', description: '줄어드는 게 좋은 지표 (검수 대기, 실패율) — 색을 뒤집는다' },
  { name: 'hint', type: 'ReactNode', description: '변화량 대신 보일 보조 설명' },
  { name: 'trend', type: 'number[]', description: '추세선 값' },
  { name: 'loading', type: 'boolean', default: 'false', description: '자리를 지킨 채 값만 가린다' },
];

const compact = (n: number) => formatNumber(n, { locale: 'ko-KR', notation: 'compact', maximumFractionDigits: 1 });
const learners = [10120, 10480, 10390, 11020, 10960, 11640, 11510, 12480];

function LoadingDemo() {
  const [loading, setLoading] = useState(false);
  const [n, setN] = useState(12480);
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="grid w-full gap-3 sm:grid-cols-2">
        <StatCard label="활성 학습자 (7일)" value={n} delta={4.2} deltaLabel="지난주 대비" trend={learners} loading={loading} />
        <StatCard label="검수 대기" value={17} delta={-3} deltaUnit="" deltaLabel="어제보다" invert loading={loading} />
      </div>
      <div>
        <Button
          size="sm"
          variant="secondary"
          loading={loading}
          onClick={() => {
            setLoading(true);
            setTimeout(() => {
              setN((v) => v + 37);
              setLoading(false);
            }, 1200);
          }}
        >
          새로 고침
        </Button>
      </div>
    </div>
  );
}

export default function StatCardPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { StatCard } from '@tenseigo/ui/backoffice/StatCard';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          code={`<StatCard label="활성 학습자 (7일)" value={12480} delta={4.2} deltaLabel="지난주 대비" trend={[…]} />
<StatCard label="오늘 완료한 장면" value={3214} delta={1.8} trend={[…]} />
<StatCard label="평균 정답률" value="82.4%" delta={-0.6} deltaUnit="%p" trend={[…]} />
<StatCard label="검수 대기" value={17} hint="가장 오래된 것 3일 전" />`}
        >
          <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="활성 학습자 (7일)" value={12480} delta={4.2} deltaLabel="지난주 대비" trend={learners} />
            <StatCard label="오늘 완료한 장면" value={3214} delta={1.8} trend={[14, 12, 15, 10, 11, 7, 10, 6].map((v) => 20 - v)} />
            <StatCard label="평균 정답률" value="82.4%" delta={-0.6} deltaUnit="%p" trend={[84, 83.6, 84, 82.8, 83.1, 82.5, 82.9, 82.4]} />
            <StatCard label="검수 대기" value={17} hint="가장 오래된 것 3일 전" />
          </div>
        </Example>
        <Example
          align="stretch"
          title="불러오는 중 — 크기 고정"
          description="새로 고침을 누르면 값 자리에 옅은 막대가 겹치고, 카드 높이·너비는 그대로입니다."
          code={`<StatCard label="활성 학습자 (7일)" value={n} delta={4.2} loading={loading} />`}
        >
          <LoadingDemo />
        </Example>
      </Section>
      <Section title="변화량" description="오르면 초록, 내리면 빨강이 기본입니다. 검수 대기처럼 줄어야 좋은 지표는 invert 로 뒤집습니다. 화살표 아이콘과 부호가 함께 있어 색 없이도 읽힙니다.">
        <VariantGrid columns={4}>
          <Variant label="delta > 0" note="success">
            <StatCard className="w-full" label="신규 가입" value={482} delta={12.5} />
          </Variant>
          <Variant label="delta < 0" note="danger">
            <StatCard className="w-full" label="완료율" value="71%" delta={-2.1} deltaUnit="%p" />
          </Variant>
          <Variant label="invert" note="줄면 success">
            <StatCard className="w-full" label="실패한 음성" value={3} delta={-40} invert />
          </Variant>
          <Variant label="hint" note="변화량 대신">
            <StatCard className="w-full" label="검수 대기" value={17} hint="가장 오래된 것 3일 전" />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="만들어 쓰는 예" description="새 부품 없이 StatCard 의 value 에 formatNumber 로 만든 글자를 넘깁니다.">
        <Example
          align="stretch"
          title="큰 숫자 줄여 쓰기 — 1.2만"
          description="카드처럼 자리가 좁으면 notation: 'compact' 로 「1.2만 · 340만 · 1.1억」처럼 줄입니다. 언어를 주므로 일본어 화면은 「1.2万」이 됩니다. 정확한 값은 보조 설명이나 표에 두고, 표에서는 줄이지 않습니다."
          code={`const compact = (n: number) => formatNumber(n, { locale: 'ko-KR', notation: 'compact', maximumFractionDigits: 1 });

<StatCard label="누적 학습자" value={compact(12480)} hint={\`\${formatNumber(12480, { locale: 'ko-KR' })}명\`} />
<StatCard label="누적 재생" value={compact(3_402_118)} delta={8.2} />
<StatCard label="누적 음성 길이(초)" value={compact(112_500_000)} />`}
        >
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard label="누적 학습자" value={compact(12480)} hint={`${formatNumber(12480, { locale: 'ko-KR' })}명`} />
            <StatCard label="누적 재생" value={compact(3_402_118)} delta={8.2} />
            <StatCard label="누적 음성 길이(초)" value={compact(112_500_000)} hint={`일본어 화면: ${formatNumber(112_500_000, { locale: 'ja-JP', notation: 'compact', maximumFractionDigits: 1 })}`} />
          </div>
        </Example>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes items={['변화 방향을 「증가 · 감소」 글자로도 읽어 줍니다 (아이콘·색만이 아니라).', '추세선은 장식으로 숨깁니다 — 숫자가 이미 같은 내용을 말합니다.', '불러오는 중에는 aria-busy 가 켜집니다.']} />
      </Section>
    </>
  );
}
