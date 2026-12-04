import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { SwipeActions, SwipeGroup } from '@tenseigo/ui/data-display/SwipeActions';
import contract from '@tenseigo/ui/data-display/SwipeActions.contract.json';
import { toast } from '@tenseigo/ui/feedback/Toast';
import { Archive, Pencil, Pin, Trash2 } from 'lucide-react';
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

const CONVOS = [
  { id: 'c1', title: '편의점에서 길 묻기' },
  { id: 'c2', title: '동아리 견학 약속' },
  { id: 'c3', title: '자기소개 연습' },
];

/** 대화 목록 서랍 — 지금 연 대화가 고른 줄. 고른 바탕 · 올림 · 누름이 「더 보기」 칸까지 한 줄 전체 */
function SelectedDemo() {
  const [convos, setConvos] = useState(CONVOS);
  const [current, setCurrent] = useState('c1');
  return (
    <SwipeGroup>
      <List header="대화" className="w-full max-w-sm">
        {convos.map((c) => (
          <SwipeActions
            key={c.id}
            as="li"
            label={c.title}
            selected={c.id === current}
            className="border-b border-border last:border-b-0"
            trailing={[
              { id: 'delete', label: '삭제', icon: Trash2, tone: 'danger', onAction: () => setConvos((cur) => cur.filter((x) => x.id !== c.id)) },
              { id: 'rename', label: '이름 수정', icon: Pencil, onAction: () => toast(`${c.title} 이름 수정`) },
            ]}
          >
            <ListItem as="div" title={c.title} onPress={() => setCurrent(c.id)} />
          </SwipeActions>
        ))}
      </List>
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
        <Example
          title="고른 줄"
          description="지금 연 대화처럼 고른 줄은 selected 로 표시합니다. 고른 바탕과 마우스를 올리거나 누른 바탕이 줄 끝 「더 보기」 칸까지 한 줄 전체에 깔리고, 안의 ListItem 은 지금 고른 줄로 읽힙니다. 줄을 누르면 그 대화를 고릅니다."
          code={{
            web: `<SwipeGroup>
  <List header="대화">
    {convos.map((c) => (
      <SwipeActions
        key={c.id}
        as="li"
        label={c.title}
        selected={c.id === current}
        className="border-b border-border last:border-b-0"
        trailing={[
          { id: 'delete', label: '삭제', icon: Trash2, tone: 'danger', onAction: () => remove(c) },
          { id: 'rename', label: '이름 수정', icon: Pencil, onAction: () => rename(c) },
        ]}
      >
        <ListItem as="div" title={c.title} onPress={() => open(c)} />
      </SwipeActions>
    ))}
  </List>
</SwipeGroup>`,
            swift: `List(convos) { c in
  TListItem(c.title) { open(c) }
    .listRowBackground(c.id == current ? TenseigoColor.accentSoft : TenseigoColor.surface)
    .accessibilityAddTraits(c.id == current ? .isSelected : [])
    .swipeActions(edge: .trailing) {
      Button("삭제", systemImage: "trash", role: .destructive) { remove(c) }
      Button("이름 수정", systemImage: "pencil") { rename(c) }
    }
    .contextMenu { Button("삭제", role: .destructive) { remove(c) }; Button("이름 수정") { rename(c) } }
}`,
            kotlin: `LazyColumn {
  items(convos, key = { it.id }) { c ->
    TSwipeActions(
      label = c.title,
      selected = c.id == current,
      trailing = listOf(
        SwipeAction("delete", "삭제", Icons.Trash, tone = Danger) { remove(c) },
        SwipeAction("rename", "이름 수정", Icons.Pencil) { rename(c) },
      ),
    ) { TListItem(title = c.title, onPress = { open(c) }) }
  }
}`,
          }}
        >
          <SelectedDemo />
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
