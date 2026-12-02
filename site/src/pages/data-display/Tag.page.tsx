import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { RelativeTime } from '@tenseigo/ui/data-display/RelativeTime';
import { Tag, type TagTone } from '@tenseigo/ui/data-display/Tag';
import contract from '@tenseigo/ui/data-display/Tag.contract.json';
import { ChevronDown, ChevronsUp, ChevronUp, Leaf, Minus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'Tag',
  category: 'data-display',
  order: 6,
  description: '분류 이름표 (문형, 계절 이벤트, 배구부). 고르는 것은 Chip, 상태 숫자는 Badge 를 씁니다. 모든 색 조합이 글자 대비 4.5 이상입니다.',
  status: 'stable',
};

const TONES: TagTone[] = ['neutral', 'accent', 'success', 'warning', 'danger', 'wrong'];
const START = ['배구부', '선배', '인사', '3과', '경어'];

function Removable() {
  const [tags, setTags] = useState(START);
  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex min-h-8 flex-wrap justify-center gap-2">
        {tags.map((t) => (
          <Tag key={t} onRemove={() => setTags((x) => x.filter((y) => y !== t))}>
            {t}
          </Tag>
        ))}
        {tags.length === 0 && (
          <button type="button" className="h-8 text-[13px] font-semibold text-accent-strong underline underline-offset-4" onClick={() => setTags(START)}>
            모두 지웠어요 · 다시 채우기
          </button>
        )}
      </div>
    </div>
  );
}

// 우선순위 · 마감일 — 오늘은 서버가 아는 날짜로 정해 둔다 (렌더 중 new Date() 를 쓰지 않는다)
const TODAY = '2026-11-27';
const SERVER_NOW = '2026-11-27T10:00:00+09:00';
const PRIORITY = {
  urgent: { label: '긴급', tone: 'danger', icon: ChevronsUp, variant: 'soft' },
  high: { label: '높음', tone: 'warning', icon: ChevronUp, variant: 'soft' },
  normal: { label: '보통', tone: 'neutral', icon: Minus, variant: 'soft' },
  low: { label: '낮음', tone: 'neutral', icon: ChevronDown, variant: 'outline' },
} as const satisfies Record<string, { label: string; tone: TagTone; icon: typeof Minus; variant: 'soft' | 'outline' }>;
const TASKS: { title: string; due: string; priority: keyof typeof PRIORITY }[] = [
  { title: '문화제 장면 대사 검수', due: '2026-11-25', priority: 'urgent' },
  { title: '겨울방학 공지 올리기', due: '2026-11-27', priority: 'high' },
  { title: '중1 2학기 음성 다시 생성', due: '2026-12-03', priority: 'normal' },
  { title: '용어집 정리', due: '2026-12-15', priority: 'low' },
];

export default function TagPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { Tag } from '@tenseigo/ui/data-display/Tag';" />

      <Section title="예제">
        <Example
          code={{
            web: `<Tag tone="accent" icon={Sparkles}>계절 이벤트</Tag>
<Tag>문형</Tag>
<Tag tone="success">배포됨</Tag>
<Tag variant="outline" icon={Leaf}>가을</Tag>`,
            swift: `TTag("계절 이벤트", tone: .accent, icon: TIcon.sparkles)
TTag("문형")
TTag("배포됨", tone: .success)
TTag("가을", variant: .outline, icon: TIcon.leaf)`,
            kotlin: `TTag(text = "계절 이벤트", tone = TTagTone.Accent, icon = TIcons.Sparkles)
TTag(text = "문형")
TTag(text = "배포됨", tone = TTagTone.Success)
TTag(text = "가을", variant = TTagVariant.Outline, icon = TIcons.Leaf)`,
          }}
        >
          <Tag tone="accent" icon={Sparkles}>
            계절 이벤트
          </Tag>
          <Tag>문형</Tag>
          <Tag tone="success">배포됨</Tag>
          <Tag variant="outline" icon={Leaf}>
            가을
          </Tag>
        </Example>
        <Example
          title="지울 수 있는 태그"
          description="× 를 누르면 부모가 목록에서 뺍니다. × 는 작아 보여도 누르는 영역은 44입니다."
          code={{
            web: `{tags.map((t) => <Tag key={t} onRemove={() => remove(t)}>{t}</Tag>)}`,
            swift: `ForEach(tags, id: \\.self) { t in
  TTag(t, onRemove: { remove(t) })
}`,
            kotlin: `tags.forEach { t ->
  key(t) { TTag(text = t, onRemove = { remove(t) }) }
}`,
          }}
        >
          <Removable />
        </Example>
      </Section>

      <Section title="변형과 상태" description="정답 빨강(correct)은 도장 전용이라 태그 색에 없습니다. 오답(wrong)은 차분한 회청색입니다.">
        <VariantGrid columns={3}>
          {TONES.map((t) => (
            <Variant key={t} label={t} note="soft · outline · sm">
              <Tag tone={t}>{t}</Tag>
              <Tag tone={t} variant="outline">
                {t}
              </Tag>
              <Tag tone={t} size="sm">
                {t}
              </Tag>
            </Variant>
          ))}
        </VariantGrid>
      </Section>

      <Section title="만들어 쓰는 예" description="새 부품 없이 Tag 와 RelativeTime 을 ListItem 에 조합합니다.">
        <Example
          align="stretch"
          title="우선순위 · 마감일"
          description="우선순위는 색과 함께 아이콘 모양(⇈ ↑ – ↓)과 글자가 있어 색 없이도 구분됩니다. 마감은 지난 것 · 오늘인 것만 상태 색 태그로 알리고, 나머지는 날짜만 둡니다. 「지났는지」는 서버가 아는 오늘(serverNow)로 정해 서버 그림과 브라우저 첫 그림이 같습니다."
          code={{
            web: `const PRIORITY = {
  urgent: { label: '긴급', tone: 'danger', icon: ChevronsUp },
  high: { label: '높음', tone: 'warning', icon: ChevronUp },
  normal: { label: '보통', tone: 'neutral', icon: Minus },
  low: { label: '낮음', tone: 'neutral', icon: ChevronDown, variant: 'outline' },
};

<ListItem
  title="문화제 장면 대사 검수"
  description={<>마감 <RelativeTime date={task.due} serverNow={serverNow} /></>}
  trailing={<>
    {task.due < today && <Tag size="sm" tone="danger">마감 지남</Tag>}
    {task.due === today && <Tag size="sm" tone="warning">오늘 마감</Tag>}
    <Tag size="sm" tone={p.tone} icon={p.icon} variant={p.variant}>{p.label}</Tag>
  </>}
/>`,
            swift: `// snippet: partial
TListItem(
  "문화제 장면 대사 검수",
  description: { HStack(spacing: 4) { Text("마감"); TRelativeTime(date: task.due) } },
  trailing: {
    if task.due < today { TTag("마감 지남", tone: .danger, size: .sm) }
    else if task.due == today { TTag("오늘 마감", tone: .warning, size: .sm) }
    TTag(p.label, tone: p.tone, variant: p.variant, size: .sm, icon: p.icon)
  }
)`,
            kotlin: `TListItem(
  title = "문화제 장면 대사 검수",
  description = { Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) { Text("마감"); TRelativeTime(date = task.due) } },
  trailing = {
    when {
      task.due < today -> TTag(text = "마감 지남", tone = TTagTone.Danger, size = TTagSize.Sm)
      task.due == today -> TTag(text = "오늘 마감", tone = TTagTone.Warning, size = TTagSize.Sm)
    }
    TTag(text = p.label, tone = p.tone, variant = p.variant, size = TTagSize.Sm, icon = p.icon)
  },
)`,
          }}
        >
          <List variant="plain" header="내 할 일" className="w-full max-w-lg">
            {TASKS.map((task) => {
              const p = PRIORITY[task.priority];
              return (
                <ListItem
                  key={task.title}
                  title={task.title}
                  description={
                    <>
                      마감 <RelativeTime date={`${task.due}T18:00:00+09:00`} serverNow={SERVER_NOW} />
                    </>
                  }
                  trailing={
                    <span className="flex items-center gap-1.5">
                      {task.due < TODAY && (
                        <Tag size="sm" tone="danger">
                          마감 지남
                        </Tag>
                      )}
                      {task.due === TODAY && (
                        <Tag size="sm" tone="warning">
                          오늘 마감
                        </Tag>
                      )}
                      <Tag size="sm" tone={p.tone} icon={p.icon} variant={p.variant}>
                        {p.label}
                      </Tag>
                    </span>
                  }
                />
              );
            })}
          </List>
        </Example>
      </Section>

      <Section title="속성">
        <PropsTable props={contract.props} />
      </Section>

      <Section title="플랫폼 계약" description="웹 구현이 아니라 이 계약이 기준입니다 (web/ui/src/data-display/Tag.contract.json).">
        <ContractPanel contract={contract} />
      </Section>
    </>
  );
}
