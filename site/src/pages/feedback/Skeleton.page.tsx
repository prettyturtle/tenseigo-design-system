import { Button } from '@tenseigo/ui/actions/Button';
import { Skeleton } from '@tenseigo/ui/feedback/Skeleton';
import contract from '@tenseigo/ui/feedback/Skeleton.contract.json';
import { RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Skeleton',
  category: 'feedback',
  order: 6,
  description: '불러오는 동안 내용 자리를 같은 크기로 미리 잡아 두는 회색 모양. 내용이 들어와도 화면이 들썩이지 않습니다.',
  status: 'stable',
};

const PEOPLE = [
  { ja: '大地', ko: '다이치 · 배구부 선배' },
  { ja: '美咲', ko: '미사키 · 같은 반' },
  { ja: '健太', ko: '켄타 · 옆자리' },
];

function LoadDemo() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!loading) return;
    const t = setTimeout(() => setLoading(false), 1600);
    return () => clearTimeout(t);
  }, [loading]);
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ul aria-busy={loading} aria-label="인물 목록" className="divide-y divide-border rounded-lg bg-bg px-4 shadow-[inset_0_0_0_1px_var(--color-border)]">
        {PEOPLE.map((p) => (
          <li key={p.ja} className="flex items-center gap-3 py-3">
            {loading ? (
              <>
                <Skeleton shape="circle" width={40} />
                <div className="min-w-0 flex-1">
                  <Skeleton type="label" />
                  <Skeleton type="caption" className="w-3/5" />
                </div>
              </>
            ) : (
              <>
                <span className="jp grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-label text-accent-strong">{p.ja[0]}</span>
                <div className="min-w-0 flex-1">
                  <p className="jp text-label">{p.ja}</p>
                  <p className="text-caption text-text-muted">{p.ko}</p>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
      <Button variant="secondary" size="sm" leadingIcon={RotateCcw} className="self-center" disabled={loading} onClick={() => setLoading(true)}>
        다시 불러오기
      </Button>
    </div>
  );
}

export default function SkeletonPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Skeleton } from '@tenseigo/ui/feedback/Skeleton';" />

      <Section title="예제">
        <Example
          description="글 줄 모양은 흉내 낼 글자 토큰(type)의 줄 높이를 그대로 써서, 내용이 들어와도 목록 높이가 같습니다. 감싸는 영역에 aria-busy 를 겁니다."
          code={{
            web: `<ul aria-busy={loading}>
  <li>
    <Skeleton shape="circle" width={40} />
    <div><Skeleton type="label" /><Skeleton type="caption" className="w-3/5" /></div>
  </li>
</ul>`,
            swift: `// 불러오는 동안 감싸는 영역이 "불러오는 중" 을 알린다
VStack {
  HStack {
    TSkeleton(shape: .circle, width: 40)
    VStack(alignment: .leading) {
      TSkeleton(type: .label)
      TSkeleton(type: .caption)
        .containerRelativeFrame(.horizontal, count: 5, span: 3, spacing: 0)
    }
  }
}
.accessibilityElement(children: .ignore)
.accessibilityLabel("불러오는 중")`,
            kotlin: `// 불러오는 동안 감싸는 영역이 "불러오는 중" 을 알린다
Column(Modifier.clearAndSetSemantics { contentDescription = "불러오는 중" }) {
  Row {
    TSkeleton(shape = TSkeletonShape.Circle, width = 40.dp)
    Column {
      TSkeleton(type = TSkeletonType.Label)
      TSkeleton(type = TSkeletonType.Caption, modifier = Modifier.fillMaxWidth(0.6f))
    }
  }
}`,
          }}
        >
          <LoadDemo />
        </Example>
      </Section>

      <Section title="모양">
        <VariantGrid columns={3}>
          <Variant label="text · lines 3" note="마지막 줄 60%">
            <Skeleton lines={3} />
          </Variant>
          <Variant label="circle" note="width 40">
            <Skeleton shape="circle" width={40} />
            <Skeleton shape="circle" width={56} />
          </Variant>
          <Variant label="rect" note="height 96 · 부모 폭">
            <Skeleton shape="rect" height={96} />
          </Variant>
          <Variant label="rect · fill" note="부모가 정한 크기를 가득 (그림 자리)">
            <div className="aspect-square w-28">
              <Skeleton shape="rect" fill />
            </div>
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
