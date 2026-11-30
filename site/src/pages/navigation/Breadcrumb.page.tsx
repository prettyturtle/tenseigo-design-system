import { Button } from '@tenseigo/ui/actions/Button';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Breadcrumb } from '@tenseigo/ui/navigation/Breadcrumb';
import contract from '@tenseigo/ui/navigation/Breadcrumb.contract.json';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Breadcrumb',
  category: 'navigation',
  order: 5,
  description: '지금 위치까지의 길. 마지막은 지금 화면이라 누를 수 없고, 길면 가운데를 「…」 로 줄였다가 누르면 펼칩니다.',
  status: 'stable',
};

// 미리보기의 위 단계는 이동 대신 알림으로 보여 준다
const say = (items: { label: string }[]) => (i: number) => toast(`${items[i]!.label}(으)로 이동`, { id: 'crumb' });

const PATH = [{ label: '콘텐츠' }, { label: '1학년' }, { label: '1학기' }, { label: '3과 · 先輩に挨拶' }, { label: '장면 2' }];
const TWO = [{ label: '장면' }, { label: '새 장면' }];

function Demo() {
  const [depth, setDepth] = useState(PATH.length);
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Breadcrumb
        items={PATH.slice(0, depth)}
        onNavigate={(i) => {
          setDepth(i + 1);
          toast(`${PATH[i]!.label}(으)로 이동`, { id: 'crumb' });
        }}
      />
      {depth < PATH.length && (
        <Button size="sm" variant="ghost" onClick={() => setDepth(PATH.length)}>
          처음 상태로
        </Button>
      )}
    </div>
  );
}

export default function BreadcrumbPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Breadcrumb } from '@tenseigo/ui/navigation/Breadcrumb';" />

      <Section title="예제">
        <Example
          align="start"
          title="위 단계로 이동"
          description="위 단계를 누르면 onNavigate(index) 가 불립니다. 백오피스 · 메인 사이트용이고, 앱에서는 TopBar 의 뒤로가 이 역할을 합니다."
          code={{
            web: `<Breadcrumb
  items={[{ label: '콘텐츠', href: '/content' }, { label: '1학년' }, { label: '1학기' }, { label: '3과 · 先輩に挨拶' }, { label: '장면 2' }]}
  onNavigate={(index) => navigate(index)}
/>`,
            swift: `// 앱 화면은 NavigationStack 뒤로가기를 쓴다 — iPad·Mac 백오피스 화면용
TBreadcrumb(
  items: [
    TBreadcrumbItem(label: "콘텐츠", href: "/content"),
    TBreadcrumbItem(label: "1학년"),
    TBreadcrumbItem(label: "1학기"),
    TBreadcrumbItem(label: "3과 · 先輩に挨拶"),
    TBreadcrumbItem(label: "장면 2"),
  ],
  onNavigate: { index in navigate(index) }
)`,
            kotlin: `// 앱 화면에서는 쓰지 않는다 — 큰 화면 백오피스용
TBreadcrumb(
  items = listOf(
    TBreadcrumbItem(label = "콘텐츠", href = "/content"),
    TBreadcrumbItem(label = "1학년"),
    TBreadcrumbItem(label = "1학기"),
    TBreadcrumbItem(label = "3과 · 先輩に挨拶"),
    TBreadcrumbItem(label = "장면 2"),
  ),
  onNavigate = { index -> navigate(index) },
)`,
          }}
        >
          <Demo />
        </Example>
        <Example
          align="start"
          title="줄이기 — maxItems"
          description="처음 1개와 끝 maxItems-1 개만 보이고 가운데는 「…」. 누르면 펼쳐집니다."
          code={{
            web: `<Breadcrumb maxItems={3} items={path} />`,
            swift: `TBreadcrumb(items: path, maxItems: 3)`,
            kotlin: `TBreadcrumb(items = path, maxItems = 3)`,
          }}
        >
          <Breadcrumb maxItems={3} items={PATH} onNavigate={say(PATH)} />
        </Example>
      </Section>

      <Section title="변형과 상태">
        <VariantGrid columns={2}>
          <Variant label="두 단계" note="가장 짧은 길">
            <Breadcrumb items={TWO} onNavigate={say(TWO)} />
          </Variant>
          <Variant label="좁은 칸" note="넘치면 다음 줄로 감김 (자르지 않음)">
            <div className="w-48">
              <Breadcrumb items={PATH} onNavigate={say(PATH)} />
            </div>
          </Variant>
        </VariantGrid>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/navigation/Breadcrumb.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
