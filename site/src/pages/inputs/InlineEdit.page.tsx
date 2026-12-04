import { Button } from '@tenseigo/ui/actions/Button';
import { IconButton } from '@tenseigo/ui/actions/IconButton';
import { List, ListItem } from '@tenseigo/ui/data-display/List';
import { InlineEdit, type InlineEditReason } from '@tenseigo/ui/inputs/InlineEdit';
import contract from '@tenseigo/ui/inputs/InlineEdit.contract.json';
import { Menu } from '@tenseigo/ui/overlays/Menu';
import { Sheet } from '@tenseigo/ui/overlays/Sheet';
import { Ellipsis, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ContractPanel, Example, PageHeader, PropsTable, Section, Variant, VariantGrid, type PageMeta } from '../../kit';

export const meta: PageMeta = {
  title: 'InlineEdit',
  category: 'inputs',
  order: 21,
  description: '제자리 편집 — 평소에는 글자로 보이고, 누르거나 Enter 를 치면 같은 자리 같은 크기의 입력칸이 됩니다. Enter · 칸 밖으로 나가면 저장, Esc 는 취소입니다.',
  status: 'beta',
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function TitleDemo() {
  const [title, setTitle] = useState('봄 소풍 — 벚꽃 아래에서');
  return (
    <div className="w-full max-w-md text-title font-bold">
      <InlineEdit
        label="장면 제목"
        value={title}
        onValueChange={setTitle}
        onSave={async () => {
          await wait(800);
        }}
      />
    </div>
  );
}

interface Chat {
  id: string;
  title: string;
}
const CHATS: Chat[] = [
  { id: 'cafe', title: '카페에서 주문하기' },
  { id: 'way', title: '편의점에서 길 묻기' },
  { id: 'intro', title: '첫 만남 자기소개' },
];

function ChatRow({ chat, onRename, onEnded }: { chat: Chat; onRename: (title: string) => void; onEnded: (reason: InlineEditReason) => void }) {
  const [renaming, setRenaming] = useState(false);
  const more = useRef<HTMLButtonElement | null>(null);
  // Enter · Esc 로 끝냈으면 연 자리(더 보기)로 포커스를 돌려준다. 칸 밖으로 나갔으면 사용자가 옮긴 곳에 둔다
  const back = useRef(false);
  useEffect(() => {
    if (renaming || !back.current) return;
    back.current = false;
    more.current?.focus();
  }, [renaming]);
  if (renaming) {
    return (
      <li className="grid grid-cols-1 shadow-[inset_0_-1px_0_var(--color-border)] last:shadow-none">
        {/* 크기 잡기 — 목록 줄(ListItem)과 같은 글자 · 여백이 줄 높이를 정하고, 입력칸은 그 위 가운데에 겹친다 */}
        <span aria-hidden className="invisible min-h-(--list-min-height) truncate py-3 text-body [grid-area:1/1]">
          {chat.title}
        </span>
        <InlineEdit
          className="self-center px-1 [grid-area:1/1]"
          label="대화 이름"
          value={chat.title}
          onValueChange={onRename}
          maxLength={20}
          editing
          onEditingChange={(on, reason) => {
            if (on) return;
            back.current = reason !== 'blur';
            onEnded(reason);
            setRenaming(false);
          }}
          errorText="대화 이름이 비어 있어요. 이름을 입력해 주세요."
          onSave={(next) => wait(600).then(() => (next.trim() ? undefined : Promise.reject(new Error('empty'))))}
        />
      </li>
    );
  }
  return (
    <ListItem
      title={chat.title}
      trailingAction={
        <Menu
          label="더 보기"
          items={[{ value: 'rename', label: '이름 수정', icon: Pencil }]}
          onSelect={() => setRenaming(true)}
          trigger={(p) => (
            <IconButton
              {...p}
              ref={(el) => {
                p.ref.current = el;
                more.current = el;
              }}
              label={`${chat.title} 더 보기`}
              icon={Ellipsis}
              variant="ghost"
            />
          )}
        />
      }
    />
  );
}

function ChatList({ onEnded }: { onEnded: (reason: InlineEditReason) => void }) {
  const [chats, setChats] = useState(CHATS);
  return (
    <List className="w-full">
      {chats.map((c) => (
        <ChatRow key={c.id} chat={c} onEnded={onEnded} onRename={(title) => setChats((all) => all.map((x) => (x.id === c.id ? { ...x, title } : x)))} />
      ))}
    </List>
  );
}

function RenameDemo() {
  const [drawer, setDrawer] = useState(false);
  const [last, setLast] = useState('—');
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <ChatList onEnded={setLast} />
      <Button variant="secondary" onClick={() => setDrawer(true)}>
        서랍에서 열기
      </Button>
      <p aria-live="polite" data-smoke-last-reason={last} className="text-caption text-text-muted">
        마지막으로 끝난 이유: {last}
      </p>
      <Sheet open={drawer} side="left" title="대화 목록" onRequestClose={() => setDrawer(false)}>
        <ChatList onEnded={setLast} />
      </Sheet>
    </div>
  );
}

function CloseDemo() {
  const [title, setTitle] = useState('봄 소풍 — 벚꽃 아래에서');
  const [editing, setEditing] = useState(false);
  const [last, setLast] = useState('—');
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <InlineEdit
        className="w-full"
        label="장면 제목"
        value={title}
        onValueChange={setTitle}
        editing={editing}
        onEditingChange={(on, reason) => {
          setEditing(on);
          if (!on) setLast(reason);
        }}
        errorText="제목이 비어 있어요. 제목을 입력해 주세요."
        onSave={(next) => wait(600).then(() => (next.trim() ? undefined : Promise.reject(new Error('empty'))))}
      />
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setEditing(true)}>
          수정
        </Button>
        {/* 누를 때 포커스를 칸에 둔다 — 칸 밖으로 나가 저장되는 것이 아니라 앱이 닫는 경우를 보이려고 */}
        <Button variant="secondary" onMouseDown={(e) => e.preventDefault()} onClick={() => setEditing(false)}>
          닫기
        </Button>
      </div>
      <p aria-live="polite" data-smoke-last-reason={last} className="text-caption text-text-muted">
        마지막으로 끝난 이유: {last}
      </p>
    </div>
  );
}

export default function InlineEditPage() {
  return (
    <>
      <PageHeader meta={meta} importLine="import { InlineEdit } from '@tenseigo/ui/inputs/InlineEdit';" />
      <Section title="예제">
        <Example
          description="장면 편집기의 제목. 글자 크기는 감싼 요소를 따르고, 읽기와 편집이 같은 크기라 바꿔도 화면이 들썩이지 않습니다. onSave 가 기다림(Promise)을 돌려주면 끝날 때까지 「저장 중」 을 보입니다."
          code={{
            web: `<InlineEdit
  label="장면 제목"
  value={title}
  onValueChange={setTitle}
  onSave={(next) => api.renameScene(id, next)}
/>`,
            swift: `TInlineEdit("장면 제목", text: $title) { next in
  try await api.renameScene(id, next)
}`,
            kotlin: `TInlineEdit(
  label = "장면 제목",
  value = title,
  onValueChange = { title = it },
  onSave = { next -> api.renameScene(id, next) },
)`,
          }}
        >
          <TitleDemo />
        </Example>
        <Example
          title="저장 실패"
          description="저장이 실패하면 원래 값으로 돌아가고 도움말 줄에 오류 문구가 보입니다. 오류 원문은 보이지 않습니다. 다시 편집을 시작하면 문구가 사라집니다."
          code={{
            web: `<InlineEdit label="메모" defaultValue="첫 등장" onSave={() => Promise.reject(new Error('offline'))} />`,
            swift: `TInlineEdit("메모", text: $memo) { _ in throw SaveError.offline }`,
            kotlin: `TInlineEdit(label = "메모", value = memo, onValueChange = { memo = it }, onSave = { throw IOException() })`,
          }}
        >
          <div className="w-full max-w-sm">
            <InlineEdit label="메모" defaultValue="첫 등장" onSave={() => wait(600).then(() => Promise.reject(new Error('offline')))} />
          </div>
        </Example>
        <Example
          title="밖에서 편집 열기"
          description="목록 줄의 「더 보기」 메뉴에서 「이름 수정」을 고르면 그 줄이 입력칸이 됩니다. editing 으로 열면 눌러 시작할 때처럼 글자 전체가 선택됩니다. onEditingChange 는 저장이 끝난 뒤 이유(save · cancel · blur)와 함께 오므로, 받은 자리에서 줄로 되돌리고 Enter · Esc 였으면 「더 보기」로 포커스를 돌려줍니다. 저장이 실패하면 편집을 닫지 않고 오류 문구를 보입니다(이름을 비우고 Enter). 서랍 안에서 Esc 를 누르면 편집만 끝나고 서랍은 닫히지 않습니다(저장 중의 Esc 는 예외 — 서랍이 닫힐 수 있습니다)."
          code={{
            web: `function ChatRow({ chat, onRename }) {
  const [renaming, setRenaming] = useState(false);
  const more = useRef<HTMLButtonElement | null>(null);
  const back = useRef(false);
  useEffect(() => {
    if (!renaming && back.current) more.current?.focus();
    back.current = false;
  }, [renaming]);

  if (renaming)
    return (
      <li className="grid grid-cols-1 shadow-[inset_0_-1px_0_var(--color-border)] last:shadow-none">
        {/* 목록 줄과 같은 글자 · 여백으로 줄 높이를 잡고 입력칸을 겹친다 */}
        <span aria-hidden className="invisible min-h-(--list-min-height) truncate py-3 text-body [grid-area:1/1]">
          {chat.title}
        </span>
        <InlineEdit
          className="self-center px-1 [grid-area:1/1]"
          label="대화 이름"
          value={chat.title}
          onValueChange={onRename}
          editing
          onEditingChange={(on, reason) => {
            if (on) return;
            back.current = reason !== 'blur'; // Enter · Esc 면 「더 보기」로
            setRenaming(false);
          }}
          onSave={(next) => api.renameChat(chat.id, next)}
        />
      </li>
    );
  return (
    <ListItem
      title={chat.title}
      trailingAction={
        <Menu
          label="더 보기"
          items={[{ value: 'rename', label: '이름 수정', icon: Pencil }]}
          onSelect={() => setRenaming(true)}
          trigger={(p) => (
            <IconButton {...p} ref={(el) => { p.ref.current = el; more.current = el; }}
              label={\`\${chat.title} 더 보기\`} icon={Ellipsis} variant="ghost" />
          )}
        />
      }
    />
  );
}`,
            swift: `@State private var renaming = false
@State private var back = false
@FocusState private var moreFocused: Bool

Group {
  if renaming {
    // 끝날 때 부품이 renaming 을 false 로 쓴다 (제어 중 저장이 실패하면 쓰지 않고 편집 유지)
    TInlineEdit("대화 이름", text: $chat.title, isEditing: $renaming) { next in
      try await api.renameChat(chat.id, next)
    } onEditingChange: { editing, reason in
      if !editing { back = reason != .blur } // Enter · Esc 면 「더 보기」로
    }
  } else {
    TListItem(chat.title, trailingAction: {
      TMenu(label: "더 보기", items: [.item(value: "rename", label: "이름 수정", icon: TIcon.pencil)],
        onSelect: { _ in renaming = true },
        trigger: { toggle in TIconButton(TIcon.ellipsis, label: "\\(chat.title) 더 보기") { toggle() } })
        .focused($moreFocused)
    })
  }
}
.onChange(of: renaming) { _, now in
  // 줄이 다시 그려진 뒤에 포커스를 옮긴다
  if !now && back { back = false; moreFocused = true }
}`,
            kotlin: `var renaming by remember { mutableStateOf(false) }
var back by remember { mutableStateOf(false) }
val more = remember { FocusRequester() }

if (renaming) {
  TInlineEdit(
    label = "대화 이름",
    value = chat.title,
    onValueChange = onRename,
    editing = true,
    onEditingChange = { editing, reason ->
      if (!editing) {
        back = reason != InlineEditReason.Blur // Enter · Esc 면 「더 보기」로
        renaming = false
      }
    },
    onSave = { next -> api.renameChat(chat.id, next) },
  )
} else {
  TListItem(title = chat.title, trailingAction = {
    TMenu(
      label = "더 보기",
      items = listOf(TMenuEntry.Item(value = "rename", label = "이름 수정", icon = TIcons.Pencil)),
      onSelect = { renaming = true },
      trigger = { toggle -> TIconButton(TIcons.Ellipsis, label = "\${chat.title} 더 보기", onPress = toggle, modifier = Modifier.focusRequester(more)) },
    )
  })
  LaunchedEffect(Unit) { if (back) { back = false; more.requestFocus() } }
}`,
          }}
        >
          <RenameDemo />
        </Example>
        <Example
          title="앱이 편집을 닫을 때"
          description="editing 을 false 로 바꾸면 저장하지 않고 닫고, onEditingChange 는 오지 않습니다(앱이 한 일이므로). 포커스가 입력칸에 있었으면 읽기 글자로 돌아옵니다. 저장 중에 닫으면 저장이 끝날 때까지 기다렸다가 읽기로 돌아가고, 이때도 알림은 없습니다. 실패했으면 원래 값과 오류 문구가 보입니다. reason 은 끝난 방법이지 성공 여부가 아닙니다."
          code={{
            web: `const [editing, setEditing] = useState(false);

<InlineEdit
  label="장면 제목"
  value={title}
  onValueChange={setTitle}
  editing={editing}
  onEditingChange={(on) => setEditing(on)}
  onSave={(next) => api.renameScene(id, next)}
/>
<Button onClick={() => setEditing(true)}>수정</Button>
<Button onClick={() => setEditing(false)}>닫기</Button>`,
            swift: `@State private var editing = false

TInlineEdit("장면 제목", text: $title, isEditing: $editing) { next in
  try await api.renameScene(id, next)
}
TButton("수정", variant: .secondary) { editing = true }
TButton("닫기", variant: .secondary) { editing = false }`,
            kotlin: `var editing by remember { mutableStateOf(false) }

TInlineEdit(
  label = "장면 제목",
  value = title,
  onValueChange = { title = it },
  editing = editing,
  onEditingChange = { on, _ -> editing = on },
  onSave = { next -> api.renameScene(id, next) },
)
TButton(text = "수정", variant = TButtonVariant.Secondary, onPress = { editing = true })
TButton(text = "닫기", variant = TButtonVariant.Secondary, onPress = { editing = false })`,
          }}
        >
          <CloseDemo />
        </Example>
      </Section>
      <Section title="상태">
        <VariantGrid columns={3}>
          <Variant label="default">
            <InlineEdit className="w-full" label="이름" defaultValue="하루" />
          </Variant>
          <Variant label="empty">
            <InlineEdit className="w-full" label="메모" />
          </Variant>
          <Variant label="editing">
            <InlineEdit className="w-full" label="이름" defaultValue="하루" defaultEditing focusVisual />
          </Variant>
          <Variant label="showLabel">
            <InlineEdit className="w-full" label="닉네임" showLabel defaultValue="さくら" />
          </Variant>
          <Variant label="disabled">
            <InlineEdit className="w-full" label="이름" defaultValue="하루" disabled />
          </Variant>
        </VariantGrid>
      </Section>
      <Section title="접근성">
        <ul className="list-disc space-y-1 pl-5 text-label text-text-muted">
          <li>읽기 모드는 버튼이고 「라벨 수정」 으로 읽히며, 지금 값은 설명으로 이어 읽힙니다.</li>
          <li>Enter · Space 로 편집을 시작하면 글자 전체가 선택됩니다. Enter 로 저장, Esc 로 취소하면 포커스가 버튼으로 돌아옵니다.</li>
          <li>밖에서 연 편집(editing)도 입력칸에 포커스를 주고 글자 전체를 선택합니다. 부품을 거두는 앱은 Enter · Esc 로 끝났을 때(save · cancel) 연 자리로 포커스를 돌려줍니다.</li>
          <li>Esc 는 입력칸에서 멈춥니다. 감싼 서랍 · 창은 함께 닫히지 않습니다. 저장 중에는 Esc 를 받지 않으므로 감싼 창이 닫힐 수 있습니다.</li>
          <li>입력기 변환 중 Enter 는 저장이 아닙니다. 저장 중에는 입력칸을 고칠 수 없고 「저장 중」 이 읽힙니다.</li>
          <li>실패 문구는 도움말 줄(aria-live)로 알립니다. 아래가 밀리지 않게 하려면 reserveHelp 로 자리를 잡아 둡니다.</li>
        </ul>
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
