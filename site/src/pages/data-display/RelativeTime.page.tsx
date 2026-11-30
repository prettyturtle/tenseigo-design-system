import { RelativeTime } from '@tenseigo/ui/data-display/RelativeTime';
import contract from '@tenseigo/ui/data-display/RelativeTime.contract.json';
import { useHydrated } from '@tenseigo/ui/lib/useHydrated';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';
import { A11yNotes } from '../backoffice/AdminKit.tsx';

export const meta: PageMeta = {
  title: 'RelativeTime',
  category: 'data-display',
  order: 29,
  description: '「방금 · 3분 전 · 어제 · 11월 3일」 같은 상대 시간. 서버 첫 그림은 시간대를 정해 둔 날짜이고, 화면이 뜬 뒤 상대 시간으로 바뀌어 하이드레이션이 어긋나지 않습니다.',
  status: 'beta',
};

// 문서용 예시 시각 — 서버 첫 그림에는 고정 시각을 쓰고, 화면이 뜬 뒤에만 지금 시각에서 뺀다
const FIXED = '2026-11-27T03:00:00Z';
const AGO = [
  { label: '방금', ms: 20_000 },
  { label: '분 전', ms: 12 * 60_000 },
  { label: '시간 전', ms: 3 * 3600_000 },
  { label: '어제', ms: 26 * 3600_000 },
  { label: '날짜', ms: 24 * 86400_000 },
  { label: '다른 해', ms: 400 * 86400_000 },
];

function Ago({ ms }: { ms: number }) {
  const hydrated = useHydrated();
  const base = hydrated ? Date.now() : Date.parse(FIXED);
  return <RelativeTime date={new Date(base - ms).toISOString()} serverNow={FIXED} className="text-caption text-text-subtle" />;
}

export default function RelativeTimePage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { RelativeTime } from '@tenseigo/ui/data-display/RelativeTime';" />
      <Section title="예제">
        <Example
          description="마우스를 올리면 정확한 날짜와 시각이 보입니다. 화면에 떠 있는 동안 1분마다 다시 셉니다."
          code={{
            web: `// 서버가 지금 시각을 주면 첫 그림부터 「12분 전」
<RelativeTime date={comment.createdAt} serverNow={serverNow} />

// 주지 않으면 첫 그림은 「2026년 11월 27일」, 화면이 뜬 뒤 「12분 전」
<RelativeTime date={comment.createdAt} />`,
            swift: `TRelativeTime(date: comment.createdAt)
// TimelineView(.everyMinute) 로 1분마다 다시 센다`,
            kotlin: `TRelativeTime(date = comment.createdAt)
// LaunchedEffect 로 1분마다 다시 센다`,
          }}
        >
          <p className="text-body">
            사쿠라가 답을 남겼어요 · <Ago ms={12 * 60_000} />
          </p>
        </Example>
      </Section>
      <Section title="글자" description="같은 날은 「n시간 전」, 달력으로 하루 전이면 「어제」, 그보다 앞은 날짜, 해가 다르면 해까지 씁니다. 날짜 경계는 timeZone(기본 Asia/Seoul)으로 정합니다.">
        <VariantGrid columns={3}>
          {AGO.map((a) => (
            <Variant key={a.label} label={a.label}>
              <Ago ms={a.ms} />
            </Variant>
          ))}
          <Variant label="serverNow 없음" note="서버 첫 그림 · 하이드레이션 전">
            <span className="text-caption text-text-subtle">2026년 11월 27일</span>
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성 · 하이드레이션">
        <A11yNotes
          items={[
            '<time dateTime> 으로 그려 기계가 읽을 수 있는 시각을 함께 둡니다. 정확한 날짜와 시각은 title 에 있습니다.',
            '서버 첫 그림은 기기 시각을 쓰지 않습니다 — serverNow 가 있으면 그것으로 상대 시간을, 없으면 시간대를 정해 둔 날짜를 그리고 화면이 뜬 뒤 바꿉니다. 그래서 하이드레이션 경고가 나지 않습니다.',
            '1분마다 글자가 바뀌어도 다시 읽어 주지 않습니다(aria-live 없음). 문구는 화면 언어 사전을 따릅니다. 계산은 lib/relativeTime 한 곳이라 AuditLog 와 글자가 같습니다.',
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
