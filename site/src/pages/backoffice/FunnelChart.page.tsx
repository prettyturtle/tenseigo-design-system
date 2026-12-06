import { FunnelChart } from '@tenseigo/ui/backoffice/FunnelChart';
import { Card } from '@tenseigo/ui/data-display/Card';
import { Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes, AdminNote, WEB_ONLY, type PropRow } from './AdminKit.tsx';

export const meta: PageMeta = {
  title: 'FunnelChart',
  category: 'backoffice',
  order: 44,
  description: '깔때기 그래프 — 가입 → 첫 수업 → 결제처럼 단계마다 수와 막대, 단계 사이에 바로 앞 단계 대비 전환율을 보입니다. 같은 내용을 숨은 표로도 둡니다.',
  status: 'beta',
};

const props: PropRow[] = [
  { name: 'label', type: 'string', required: true, description: '읽어 주는 이름 — 아래 숨은 표의 제목도 된다' },
  { name: 'steps', type: '{ label, value }[]', required: true, description: '위에서 아래 차례의 단계' },
  { name: 'format', type: '(n) => string', default: '화면 언어로 자릿수 쉼표', description: '수 글자' },
  { name: 'formatRate', type: '(ratio) => string', default: '화면 언어로 소수 한 자리 %', description: '전환율 글자 (0~1 을 받는다)' },
  { name: 'tone', type: "'accent' | 'success' | 'warning' | 'danger' | 'neutral'", default: "'accent'", description: '막대 색' },
];

// 문서용 숫자 — 실제 화면은 통계 API 의 기간 합계를 넘깁니다
const signup = [
  { label: '가입', value: 12480 },
  { label: '첫 수업', value: 9032 },
  { label: '7일 연속 등교', value: 3410 },
  { label: '결제', value: 1187 },
];

export default function FunnelChartPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { FunnelChart } from '@tenseigo/ui/backoffice/FunnelChart';" />
      <AdminNote />
      <Section title="예제">
        <Example
          align="stretch"
          description="막대는 가장 큰 단계를 끝까지로 그립니다. 오른쪽 작은 글자는 첫 단계 대비, 단계 사이 ↓ 옆 글자는 바로 앞 단계 대비 전환율입니다. 가리키거나 ↑↓ 키로 고르면 말풍선이 뜹니다."
          code={`<FunnelChart
  label="11월 가입 깔때기"
  steps={[
    { label: '가입', value: 12480 },
    { label: '첫 수업', value: 9032 },
    { label: '7일 연속 등교', value: 3410 },
    { label: '결제', value: 1187 },
  ]}
/>`}
        >
          <FunnelChart className="w-full max-w-lg" label="11월 가입 깔때기" steps={signup} />
        </Example>
        <Example
          title="카드 맨 아래에 둘 때"
          align="stretch"
          description="마지막 단계의 말풍선도 카드 아래 끝에 잘리지 않습니다. 말풍선은 화면 맨 위 층에 뜹니다."
          code={`<Card title="11월 가입">
  <FunnelChart label="11월 가입 깔때기" steps={steps} />
</Card>`}
        >
          <Card title="11월 가입">
            <FunnelChart label="11월 가입 깔때기" steps={signup} />
          </Card>
        </Example>
      </Section>
      <Section title="변형">
        <VariantGrid columns={2}>
          <Variant label="tone=success" note="좋은 흐름을 강조할 때">
            <FunnelChart className="w-full" label="원어민 검수 흐름" tone="success" steps={[{ label: '검수 요청', value: 48 }, { label: '승인', value: 41 }, { label: '배포', value: 39 }]} />
          </Variant>
          <Variant label="0 이 섞인 단계" note="나눌 수가 0 이면 전환율 —">
            <FunnelChart className="w-full" label="새 기능 깔때기" steps={[{ label: '노출', value: 0 }, { label: '누름', value: 0 }]} />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="속성">
        <PropsTable props={props} />
      </Section>
      <Section title="접근성 · 키보드" description={WEB_ONLY}>
        <A11yNotes
          items={[
            '그래프는 그림(role=img) 하나로 읽고, 같은 내용을 숨은 표(단계 · 수 · 이전 단계 대비 · 첫 단계 대비)로 둡니다 — BarChart 와 같습니다.',
            '포커스한 뒤 ↑↓(←→ 도 같음) · Home · End 로 단계를 고르면 말풍선이 뜨고, Esc 로 닫습니다.',
            '색만으로 읽히지 않게 수와 전환율을 늘 글자로 보입니다. 막대 길이는 비율(%)이라 서버 그림과 같습니다.',
          ]}
        />
      </Section>
    </>
  );
}
