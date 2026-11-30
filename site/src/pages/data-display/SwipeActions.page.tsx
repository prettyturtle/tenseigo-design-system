import { SwipeActions, SwipeGroup } from '@tenseigo/ui/data-display/SwipeActions';
import contract from '@tenseigo/ui/data-display/SwipeActions.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Archive, Pin, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'SwipeActions',
  category: 'data-display',
  order: 30,
  description: '목록 한 줄을 밀어 삭제·보관 같은 동작을 드러냅니다. 한 줄만 열리고, 같은 동작이 줄 끝 「더 보기」 메뉴에도 있어 밀지 않아도 됩니다.',
  status: 'beta',
};

const WORDS = [
  { id: 'w1', ja: 'おはよう', ko: '안녕(아침 인사)' },
  { id: 'w2', ja: 'いただきます', ko: '잘 먹겠습니다' },
  { id: 'w3', ja: 'またね', ko: '또 봐' },
];

function Row({ ja, ko }: { ja: string; ko: string }) {
  return (
    <div className="flex min-h-(--list-min-height) flex-col justify-center py-3 pl-4">
      <span className="jp text-body text-text">{ja}</span>
      <span className="text-caption text-text-muted">{ko}</span>
    </div>
  );
}

function Demo() {
  const [words, setWords] = useState(WORDS);
  return (
    <SwipeGroup>
      <ul className="w-full max-w-sm divide-y divide-border overflow-hidden rounded-lg shadow-[inset_0_0_0_1px_var(--color-border)]">
        {words.map((w) => (
          <SwipeActions
            key={w.id}
            as="li"
            label={w.ja}
            fullSwipe
            leading={[{ id: 'pin', label: '고정', icon: Pin, tone: 'accent', onAction: () => toast(`${w.ja} 고정`) }]}
            trailing={[
              { id: 'delete', label: '삭제', icon: Trash2, tone: 'danger', onAction: () => setWords((cur) => cur.filter((x) => x.id !== w.id)) },
              { id: 'archive', label: '보관', icon: Archive, onAction: () => toast(`${w.ja} 보관`) },
            ]}
          >
            <Row ja={w.ja} ko={w.ko} />
          </SwipeActions>
        ))}
      </ul>
    </SwipeGroup>
  );
}

export default function SwipeActionsPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { SwipeActions, SwipeGroup } from '@tenseigo/ui/data-display/SwipeActions';" />
      <Section title="예제">
        <Example
          description="줄을 왼쪽으로 밀면 삭제·보관, 오른쪽으로 밀면 고정이 드러납니다. 끝까지 밀면 바로 삭제됩니다. 마우스·키보드로는 줄 끝 … 단추를 눌러 보세요."
          code={{
            web: `<SwipeGroup>
  {words.map((w) => (
    <SwipeActions
      key={w.id}
      as="li"
      label={w.ja}
      fullSwipe
      leading={[{ id: 'pin', label: '고정', icon: Pin, tone: 'accent', onAction: () => pin(w) }]}
      trailing={[
        { id: 'delete', label: '삭제', icon: Trash2, tone: 'danger', onAction: () => remove(w) },
        { id: 'archive', label: '보관', icon: Archive, onAction: () => archive(w) },
      ]}
    >
      <WordRow word={w} />
    </SwipeActions>
  ))}
</SwipeGroup>`,
            swift: `List(words) { w in
  WordRow(word: w)
    .swipeActions(edge: .trailing, allowsFullSwipe: true) {
      Button("삭제", systemImage: "trash", role: .destructive) { remove(w) }
      Button("보관", systemImage: "archivebox") { archive(w) }
    }
    .swipeActions(edge: .leading) { Button("고정", systemImage: "pin") { pin(w) }.tint(TenseigoColor.accentStrong) }
    .contextMenu { Button("삭제", role: .destructive) { remove(w) }; Button("보관") { archive(w) }; Button("고정") { pin(w) } }
}`,
            kotlin: `LazyColumn {
  items(words, key = { it.id }) { w ->
    TSwipeActions(
      label = w.ja,
      fullSwipe = true,
      leading = listOf(SwipeAction("pin", "고정", Icons.Pin, tone = Accent) { pin(w) }),
      trailing = listOf(
        SwipeAction("delete", "삭제", Icons.Trash, tone = Danger) { remove(w) },
        SwipeAction("archive", "보관", Icons.Archive) { archive(w) },
      ),
    ) { WordRow(w) }
  }
}`,
          }}
        >
          <Demo />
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
